import os
import io
import json
import re
import unicodedata
from typing import Any, Dict, Optional
import PyPDF2
from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.opc.constants import RELATIONSHIP_TYPE
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor
from google import genai
from google.genai import types
from jinja2 import Environment, FileSystemLoader, select_autoescape
from docxtpl import DocxTemplate

from .schemas import ResumeSchema
from app.exceptions import AIGenerationError
from app.profiles.schemas import ProfileSchema
from app.agents.resume_tailor import TailorResult, tailor_user_resume

TEMPLATES_DIR = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "..", "..", "templates")
)
template_path = os.path.join(TEMPLATES_DIR, "resume_template.docx")

MODEL = "gemini-2.5-flash"

generate_resume_config = types.GenerateContentConfig(
    response_mime_type="application/json",
    response_schema=ResumeSchema,
    temperature=0.0,
)


def _ensure_url_scheme(url: str) -> str:
    cleaned = url.strip()
    if cleaned.startswith(("http://", "https://")):
        return cleaned
    return f"https://{cleaned}"


def _add_hyperlink(paragraph, url: str, text: str, font_size: float = 9.0, color_hex: str = "52525B") -> None:
    part = paragraph.part
    r_id = part.relate_to(_ensure_url_scheme(url), RELATIONSHIP_TYPE.HYPERLINK, is_external=True)

    hyperlink = OxmlElement("w:hyperlink")
    hyperlink.set(qn("r:id"), r_id)

    new_run = OxmlElement("w:r")
    r_pr = OxmlElement("w:rPr")

    r_color = OxmlElement("w:color")
    r_color.set(qn("w:val"), color_hex)
    r_pr.append(r_color)

    r_size = OxmlElement("w:sz")
    r_size.set(qn("w:val"), str(int(font_size * 2)))
    r_pr.append(r_size)

    r_size_cs = OxmlElement("w:szCs")
    r_size_cs.set(qn("w:val"), str(int(font_size * 2)))
    r_pr.append(r_size_cs)

    new_run.append(r_pr)
    t = OxmlElement("w:t")
    t.text = text
    new_run.append(t)

    hyperlink.append(new_run)
    paragraph._p.append(hyperlink)


def _add_bottom_border(paragraph) -> None:
    p_pr = paragraph._p.get_or_add_pPr()
    p_bdr = OxmlElement("w:pBdr")
    bottom = OxmlElement("w:bottom")
    bottom.set(qn("w:val"), "single")
    bottom.set(qn("w:sz"), "6")
    bottom.set(qn("w:space"), "2")
    bottom.set(qn("w:color"), "BFBFBF")
    p_bdr.append(bottom)
    p_pr.append(p_bdr)


class ResumesService:
    def __init__(self, resumes_repository):
        self.resumes_repository = resumes_repository
        self._client = None
        self.model = MODEL
        self.generate_resume_config = generate_resume_config
        self.template_path = template_path
        self._jinja_env = Environment(
            loader=FileSystemLoader(TEMPLATES_DIR),
            autoescape=select_autoescape(["html", "xml"]),
        )

    @property
    def client(self):
        if self._client is None:
            self._client = genai.Client()
        return self._client

    async def get_resume_by_id(self, resume_id: int) -> Optional[ResumeSchema]:
        return await self.resumes_repository.get_resume_by_id(resume_id)

    async def get_resume_with_job_context(
        self, resume_id: int
    ) -> Optional[tuple[ResumeSchema, Optional[str], Optional[str]]]:
        return await self.resumes_repository.get_resume_with_job_context(resume_id)

    @staticmethod
    def _slugify_segment(text: Optional[str], max_len: int = 40) -> str:
        if not text:
            return ""
        normalized = unicodedata.normalize("NFKD", text.strip())
        ascii_text = normalized.encode("ascii", "ignore").decode("ascii")
        cleaned = re.sub(r"[^a-zA-Z0-9]+", "_", ascii_text).strip("_")
        if len(cleaned) <= max_len:
            return cleaned
        truncated = cleaned[:max_len]
        if "_" in truncated:
            truncated = truncated.rsplit("_", 1)[0]
        return truncated.strip("_")

    @classmethod
    def build_resume_filename(
        cls,
        name: Optional[str],
        company_name: Optional[str] = None,
        job_title: Optional[str] = None,
    ) -> str:
        ignored_placeholders = {
            "empresa nao especificada",
            "titulo nao especificado",
            "nao informado",
            "not specified",
        }

        def valid_segment(value: Optional[str], max_len: int) -> str:
            if not value:
                return ""
            plain = (
                unicodedata.normalize("NFKD", value.strip())
                .encode("ascii", "ignore")
                .decode("ascii")
                .lower()
            )
            if plain in ignored_placeholders:
                return ""
            return cls._slugify_segment(value, max_len=max_len)

        parts = ["CV"]
        name_seg = valid_segment(name, max_len=40)
        company_seg = valid_segment(company_name, max_len=30)
        role_seg = valid_segment(job_title, max_len=40)

        if name_seg:
            parts.append(name_seg)
        if company_seg:
            parts.append(company_seg)
        if role_seg:
            parts.append(role_seg)

        if len(parts) == 1:
            return "Curriculo"
        return "_-_".join([parts[0] + "_" + parts[1], *parts[2:]]) if len(parts) > 2 else "_".join(parts)

    async def extract_resume_data_with_ai(
        self, resume_text: str, api_key: Optional[str] = None
    ) -> ResumeSchema:
        sanitized_text = " ".join(resume_text.split())

        prompt = f"""
        Analise o texto do currículo abaixo e extraia estritamente as informações solicitadas no schema JSON.
        Se uma informação não estiver presente, retorne null. Não invente dados.

        Texto do currículo:
        {sanitized_text}
        """

        try:
            client = genai.Client(api_key=api_key) if api_key else self.client
            response = await client.aio.models.generate_content(
                model=self.model,
                contents=prompt,
                config=self.generate_resume_config,
            )
            data = json.loads(response.text)
            return ResumeSchema.model_validate(data)
        except json.JSONDecodeError as json_err:
            print("JSON decoding error:", json_err)
            raise AIGenerationError("Bad response format from AI service.")
        except Exception as e:
            print(f"Error during AI processing: {e}")
            raise AIGenerationError(
                f"AI service is currently unavailable. Please try again later.\n Error: {e}"
            )

    def extract_text_from_pdf(self, file_bytes) -> str:
        pdf_reader = PyPDF2.PdfReader(file_bytes)
        text = ""
        for page in pdf_reader.pages:
            text += page.extract_text() or ""
        return text

    async def improve_resume_with_ai(
        self,
        profile_data: ProfileSchema,
        job_data: Dict[str, Any],
        raw_job_description: Optional[str] = None,
        user_instructions: Optional[str] = None,
        language: Optional[str] = None,
        api_key: Optional[str] = None,
    ) -> TailorResult:
        return await tailor_user_resume(
            profile=profile_data,
            job_data=job_data,
            raw_job_description=raw_job_description,
            user_instructions=user_instructions,
            language=language,
            api_key=api_key,
        )

    def generate_resume_html(
        self, resume_data: ResumeSchema, document_title: Optional[str] = None
    ) -> str:
        template = self._jinja_env.get_template("resume_print.html")
        return template.render(
            resume=resume_data.model_dump(mode="json"),
            document_title=document_title,
        )

    def generate_resume_docx(self, resume_data: ResumeSchema) -> bytes:
        if os.path.exists(self.template_path):
            doc = DocxTemplate(self.template_path)
            doc.render(resume_data.model_dump(mode="json"))
            file_stream = io.BytesIO()
            doc.save(file_stream)
            return file_stream.getvalue()

        doc = Document()

        for section in doc.sections:
            section.top_margin = Inches(0.45)
            section.bottom_margin = Inches(0.45)
            section.left_margin = Inches(0.55)
            section.right_margin = Inches(0.55)

        normal_style = doc.styles["Normal"]
        normal_style.font.name = "Calibri"
        normal_style.font.size = Pt(9.8)
        normal_style.font.color.rgb = RGBColor(0x1F, 0x29, 0x37)

        # Header
        name_p = doc.add_paragraph()
        name_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        name_p.paragraph_format.space_after = Pt(2)
        name_run = name_p.add_run(resume_data.name or "")
        name_run.bold = True
        name_run.font.size = Pt(18)
        name_run.font.color.rgb = RGBColor(0x09, 0x09, 0x0B)

        contact_text_items = [
            item
            for item in [
                resume_data.location,
                str(resume_data.email) if resume_data.email else None,
                resume_data.phone,
            ]
            if item
        ]
        github_url = str(resume_data.github).strip() if resume_data.github else None
        if contact_text_items or github_url:
            contact_p = doc.add_paragraph()
            contact_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            contact_p.paragraph_format.space_after = Pt(8)
            if contact_text_items:
                run = contact_p.add_run(" | ".join(contact_text_items))
                run.font.size = Pt(9.5)
                run.font.color.rgb = RGBColor(0x4B, 0x55, 0x63)
            if github_url:
                if contact_text_items:
                    sep = contact_p.add_run(" | ")
                    sep.font.size = Pt(9.5)
                    sep.font.color.rgb = RGBColor(0x4B, 0x55, 0x63)
                _add_hyperlink(contact_p, github_url, github_url, font_size=9.5, color_hex="18181B")

        def add_section_heading(title: str) -> None:
            p = doc.add_paragraph()
            p.paragraph_format.space_before = Pt(6)
            p.paragraph_format.space_after = Pt(3)
            p.paragraph_format.keep_with_next = True
            run = p.add_run(title.upper())
            run.bold = True
            run.font.size = Pt(10)
            run.font.color.rgb = RGBColor(0x09, 0x09, 0x0B)
            _add_bottom_border(p)

        # Summary
        if resume_data.summary:
            add_section_heading("Resumo Profissional")
            p = doc.add_paragraph(resume_data.summary)
            p.paragraph_format.space_after = Pt(4)

        # Experience
        if resume_data.experience:
            add_section_heading("Experiência Profissional")
            for exp in resume_data.experience:
                header = doc.add_paragraph()
                header.paragraph_format.space_before = Pt(3)
                header.paragraph_format.space_after = Pt(1)
                header.paragraph_format.keep_with_next = True
                title_run = header.add_run(exp.title or "")
                title_run.bold = True
                if exp.company:
                    header.add_run(f" — {exp.company}")
                if exp.period:
                    period_run = header.add_run(f"  ({exp.period})")
                    period_run.font.size = Pt(9.5)
                    period_run.font.color.rgb = RGBColor(0x52, 0x52, 0x5B)

                if exp.description:
                    desc = doc.add_paragraph(exp.description)
                    desc.paragraph_format.space_after = Pt(4)

        # Education
        if resume_data.education:
            add_section_heading("Formação Acadêmica")
            for edu in resume_data.education:
                header = doc.add_paragraph()
                header.paragraph_format.space_before = Pt(3)
                header.paragraph_format.space_after = Pt(1)
                header.paragraph_format.keep_with_next = True
                deg_run = header.add_run(edu.degree or "")
                deg_run.bold = True
                if edu.institution:
                    header.add_run(f" — {edu.institution}")
                if edu.period:
                    period_run = header.add_run(f"  ({edu.period})")
                    period_run.font.size = Pt(9.5)
                    period_run.font.color.rgb = RGBColor(0x52, 0x52, 0x5B)
                if edu.description:
                    desc = doc.add_paragraph(edu.description)
                    desc.paragraph_format.space_after = Pt(4)

        # Projects
        if resume_data.projects:
            add_section_heading("Projetos")
            for proj in resume_data.projects:
                header = doc.add_paragraph()
                header.paragraph_format.space_before = Pt(3)
                header.paragraph_format.space_after = Pt(1)
                header.paragraph_format.keep_with_next = True
                name_run = header.add_run(proj.name or "")
                name_run.bold = True
                if proj.url:
                    clean_url = proj.url.strip()
                    sep = header.add_run("  (")
                    sep.font.size = Pt(9.0)
                    sep.font.color.rgb = RGBColor(0x52, 0x52, 0x5B)
                    _add_hyperlink(header, clean_url, clean_url, font_size=9.0, color_hex="52525B")
                    close_paren = header.add_run(")")
                    close_paren.font.size = Pt(9.0)
                    close_paren.font.color.rgb = RGBColor(0x52, 0x52, 0x5B)

                if proj.technologies:
                    tech_p = doc.add_paragraph()
                    tech_p.paragraph_format.space_after = Pt(1)
                    tech_run = tech_p.add_run(
                        f"Tecnologias: {', '.join(proj.technologies)}"
                    )
                    tech_run.italic = True
                    tech_run.font.size = Pt(9.5)
                    tech_run.font.color.rgb = RGBColor(0x4B, 0x55, 0x63)

                if proj.description:
                    desc = doc.add_paragraph(proj.description)
                    desc.paragraph_format.space_after = Pt(4)

        # Skills
        non_empty_skills = [g for g in (resume_data.skills or []) if g.list]
        if non_empty_skills:
            add_section_heading("Competências")
            for group in non_empty_skills:
                p = doc.add_paragraph()
                p.paragraph_format.space_after = Pt(2)
                cat_run = p.add_run(f"{group.category}: ")
                cat_run.bold = True
                p.add_run(", ".join(group.list))

        # Courses
        if resume_data.courses:
            add_section_heading("Cursos e Certificações")
            for course in resume_data.courses:
                header = doc.add_paragraph()
                header.paragraph_format.space_before = Pt(3)
                header.paragraph_format.space_after = Pt(1)
                header.paragraph_format.keep_with_next = True
                cname_run = header.add_run(course.name or "")
                cname_run.bold = True
                if course.institution:
                    header.add_run(f" — {course.institution}")
                if course.period:
                    period_run = header.add_run(f"  ({course.period})")
                    period_run.font.size = Pt(9.5)
                    period_run.font.color.rgb = RGBColor(0x52, 0x52, 0x5B)
                if course.description:
                    desc = doc.add_paragraph(course.description)
                    desc.paragraph_format.space_after = Pt(4)

        file_stream = io.BytesIO()
        doc.save(file_stream)
        return file_stream.getvalue()

    def generate_resume_file(self, resume_data: ResumeSchema) -> bytes:
        return self.generate_resume_docx(resume_data)
