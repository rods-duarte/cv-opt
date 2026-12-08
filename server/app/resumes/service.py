import os
import io
import json
from typing import Any, Dict, Optional
import PyPDF2
from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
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

    async def extract_resume_data_with_ai(self, resume_text: str) -> ResumeSchema:
        sanitized_text = " ".join(resume_text.split())

        prompt = f"""
        Analise o texto do currículo abaixo e extraia estritamente as informações solicitadas no schema JSON.
        Se uma informação não estiver presente, retorne null. Não invente dados.

        Texto do currículo:
        {sanitized_text}
        """

        try:
            response = await self.client.aio.models.generate_content(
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
    ) -> TailorResult:
        return await tailor_user_resume(
            profile=profile_data,
            job_data=job_data,
            raw_job_description=raw_job_description,
            user_instructions=user_instructions,
            language=language,
        )

    def generate_resume_html(self, resume_data: ResumeSchema) -> str:
        template = self._jinja_env.get_template("resume_print.html")
        return template.render(resume=resume_data.model_dump(mode="json"))

    def generate_resume_docx(self, resume_data: ResumeSchema) -> bytes:
        if os.path.exists(self.template_path):
            doc = DocxTemplate(self.template_path)
            doc.render(resume_data.model_dump(mode="json"))
            file_stream = io.BytesIO()
            doc.save(file_stream)
            return file_stream.getvalue()

        doc = Document()

        for section in doc.sections:
            section.top_margin = Inches(0.6)
            section.bottom_margin = Inches(0.6)
            section.left_margin = Inches(0.65)
            section.right_margin = Inches(0.65)

        normal_style = doc.styles["Normal"]
        normal_style.font.name = "Calibri"
        normal_style.font.size = Pt(10.5)
        normal_style.font.color.rgb = RGBColor(0x1F, 0x29, 0x37)

        # Header
        name_p = doc.add_paragraph()
        name_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        name_p.paragraph_format.space_after = Pt(2)
        name_run = name_p.add_run(resume_data.name or "")
        name_run.bold = True
        name_run.font.size = Pt(18)
        name_run.font.color.rgb = RGBColor(0x09, 0x09, 0x0B)

        contact_items = [
            item
            for item in [
                resume_data.location,
                str(resume_data.email) if resume_data.email else None,
                resume_data.phone,
                str(resume_data.github) if resume_data.github else None,
            ]
            if item
        ]
        if contact_items:
            contact_p = doc.add_paragraph(" | ".join(contact_items))
            contact_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            contact_p.paragraph_format.space_after = Pt(8)
            for run in contact_p.runs:
                run.font.size = Pt(9.5)
                run.font.color.rgb = RGBColor(0x4B, 0x55, 0x63)

        def add_section_heading(title: str) -> None:
            p = doc.add_paragraph()
            p.paragraph_format.space_before = Pt(8)
            p.paragraph_format.space_after = Pt(4)
            run = p.add_run(title.upper())
            run.bold = True
            run.font.size = Pt(10.5)
            run.font.color.rgb = RGBColor(0x09, 0x09, 0x0B)
            _add_bottom_border(p)

        # Summary
        if resume_data.summary:
            add_section_heading("Resumo Profissional")
            p = doc.add_paragraph(resume_data.summary)
            p.paragraph_format.space_after = Pt(4)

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

        # Experience
        if resume_data.experience:
            add_section_heading("Experiência Profissional")
            for exp in resume_data.experience:
                header = doc.add_paragraph()
                header.paragraph_format.space_before = Pt(3)
                header.paragraph_format.space_after = Pt(1)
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

        # Projects
        if resume_data.projects:
            add_section_heading("Projetos")
            for proj in resume_data.projects:
                header = doc.add_paragraph()
                header.paragraph_format.space_before = Pt(3)
                header.paragraph_format.space_after = Pt(1)
                name_run = header.add_run(proj.name or "")
                name_run.bold = True
                if proj.url:
                    url_run = header.add_run(f"  ({proj.url})")
                    url_run.font.size = Pt(9.5)
                    url_run.font.color.rgb = RGBColor(0x52, 0x52, 0x5B)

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

        # Education
        if resume_data.education:
            add_section_heading("Formação Acadêmica")
            for edu in resume_data.education:
                header = doc.add_paragraph()
                header.paragraph_format.space_before = Pt(3)
                header.paragraph_format.space_after = Pt(1)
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

        # Courses
        if resume_data.courses:
            add_section_heading("Cursos e Certificações")
            for course in resume_data.courses:
                header = doc.add_paragraph()
                header.paragraph_format.space_before = Pt(3)
                header.paragraph_format.space_after = Pt(1)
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
