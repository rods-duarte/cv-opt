from dataclasses import dataclass
import logging
import re
import time
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, ConfigDict, Field
from pydantic_ai import Agent
from pydantic_ai.exceptions import UnexpectedModelBehavior
from pydantic_ai.usage import UsageLimits

from app.resumes.schemas import (
    CourseItem,
    EducationItem,
    ExperienceItem,
    ProjectItem,
    ResumeSchema,
    SkillCategory,
)
from fastapi import HTTPException, status
from app.profiles.schemas import ProfileSchema
from app.exceptions import AIGenerationError
from .constants import TAILOR_MODEL, build_google_model, is_invalid_api_key_error

logger = logging.getLogger(__name__)

_TECH_CANONICAL_MAP: Dict[str, str] = {
    "python": "Python",
    "typescript": "TypeScript",
    "javascript": "JavaScript",
    "js": "JavaScript",
    "ts": "TypeScript",
    "sql": "SQL",
    "nosql": "NoSQL",
    "postgresql": "PostgreSQL",
    "postgres": "PostgreSQL",
    "mysql": "MySQL",
    "sqlite": "SQLite",
    "mongodb": "MongoDB",
    "redis": "Redis",
    "react": "React",
    "react.js": "React",
    "reactjs": "React",
    "next.js": "Next.js",
    "nextjs": "Next.js",
    "node": "Node.js",
    "node.js": "Node.js",
    "nodejs": "Node.js",
    "fastapi": "FastAPI",
    "django": "Django",
    "flask": "Flask",
    "express": "Express",
    "html": "HTML5",
    "html5": "HTML5",
    "css": "CSS3",
    "css3": "CSS3",
    "tailwind": "Tailwind CSS",
    "tailwindcss": "Tailwind CSS",
    "tailwind css": "Tailwind CSS",
    "angularjs": "AngularJS",
    "angular": "Angular",
    "vue": "Vue.js",
    "vue.js": "Vue.js",
    "jquery": "jQuery",
    "canvas": "HTML5 Canvas",
    "html5 canvas": "HTML5 Canvas",
    "axios": "Axios",
    "pydantic": "Pydantic",
    "pydanticai": "PydanticAI",
    "pydantic ai": "PydanticAI",
    "prisma": "Prisma ORM",
    "prisma orm": "Prisma ORM",
    "google genai sdk": "Google GenAI SDK",
    "google-genai": "Google GenAI SDK",
    "gemini": "Gemini",
    "pandas": "Pandas",
    "numpy": "NumPy",
    "scikit-learn": "Scikit-Learn",
    "sklearn": "Scikit-Learn",
    "pytorch": "PyTorch",
    "tensorflow": "TensorFlow",
    "power bi": "Power BI",
    "powerbi": "Power BI",
    "databricks": "Databricks",
    "spark": "Apache Spark",
    "git": "Git",
    "github": "GitHub",
    "gitlab": "GitLab",
    "docker": "Docker",
    "kubernetes": "Kubernetes",
    "ci/cd": "CI/CD",
    "aws": "AWS",
    "gcp": "GCP",
    "azure": "Azure",
    "linux": "Linux",
    "rest": "REST",
    "api rest": "API REST",
    "apis rest": "APIs REST",
    "graphql": "GraphQL",
    "spfx": "SPFx",
    "sharepoint": "SharePoint",
    "devextreme": "DevExtreme",
}


def _normalize_tech_name(tech: str) -> str:
    cleaned = tech.strip()
    if not cleaned:
        return ""
    lowered = cleaned.lower()
    if lowered in _TECH_CANONICAL_MAP:
        return _TECH_CANONICAL_MAP[lowered]
    # If the entire string is lowercase, capitalize words cleanly
    if cleaned == lowered:
        return " ".join(
            word.upper() if word in {"api", "apis", "sdk", "orm", "ui", "ux", "ia", "ai", "ml", "bi", "etl", "jwt", "http", "https"} else word.capitalize()
            for word in cleaned.split()
        )
    return cleaned


def _normalize_tech_list(items: List[str]) -> List[str]:
    seen = set()
    result: List[str] = []
    for raw in items:
        normalized = _normalize_tech_name(raw)
        key = normalized.lower()
        if normalized and key not in seen:
            seen.add(key)
            result.append(normalized)
    return result


def _normalize_multiline_text(text: Optional[str]) -> str:
    """Converts accidental literal '\\n' sequences into real newlines and tidies whitespace."""
    if not text:
        return ""
    cleaned = text.replace("\\r\\n", "\n").replace("\\n", "\n").replace("\r\n", "\n")
    lines = [line.strip() for line in cleaned.split("\n")]
    cleaned = "\n".join(lines)
    cleaned = re.sub(r"\n{3,}", "\n\n", cleaned)
    return cleaned.strip()


class TailoredExperienceDelta(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    source_index: int = Field(
        ge=0,
        description="0-based index of the matching experience entry from the candidate's base profile.",
    )
    title: str = Field(
        description=(
            "Candidate's actual role title from the base profile with corrected spelling, accents, prepositions, and proper capitalization "
            "(e.g., 'Estagiario Desenvolvimento Web Full Stack' -> 'Estagiário de Desenvolvimento Web Full Stack'). "
            "Never inflate or replace it with the target job title (only translate if the target language differs, preserving true seniority)."
        )
    )
    description: str = Field(
        description=(
            "3-5 well-developed ATS-friendly bullet points (matching the depth of the base profile; never collapse a multi-point "
            "experience into 1 bullet), one per line starting with '- '. Preserve all distinct responsibilities, technologies, and "
            "facts from the base profile while ordering job-relevant bullets first. In pt-BR, use impersonal action nouns "
            "('Desenvolvimento de...', 'Implementação de...', 'Manutenção de...') — NEVER 3rd-person verbs ('Desenvolveu', 'Criou'). "
            "Use actual line breaks, never literal backslash-n. Never invent metrics."
        )
    )


class TailoredProjectDelta(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    source_index: int = Field(
        ge=0,
        description="0-based index of the matching project entry from the candidate's base profile.",
    )
    name: str = Field(description="Project name from the base profile (proper casing/spelling).")
    description: str = Field(
        description=(
            "2-3 informative ATS-friendly bullet points (one per line, each starting with '- ') preserving the technical depth "
            "of what the project actually builds and highlighting real aspects relevant to the target job. Never over-simplify into "
            "a single vague sentence and never distort an unrelated project into corporate fluff. In pt-BR, use impersonal action nouns "
            "('Desenvolvimento de...', 'Arquitetura de...'), never 3rd-person verbs ('Desenvolveu')."
        )
    )
    technologies: List[str] = Field(
        default_factory=list,
        description=(
            "Technologies actually used in this project with corrected official spelling and capitalization "
            "(e.g., 'TypeScript', 'Python', 'FastAPI', 'PostgreSQL', 'Next.js', 'Tailwind CSS'), ordered by relevance to the target job."
        ),
    )


class TailoredEducationDelta(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    source_index: int = Field(
        ge=0,
        description="0-based index of the matching education entry from the candidate's base profile.",
    )
    degree: str = Field(
        description="Corrected, properly accented and capitalized degree/program name faithful to the base profile."
    )
    description: Optional[str] = Field(
        default=None,
        description=(
            "Professionally rewritten ATS-friendly description preserving all concrete academic details, coursework, and topics "
            "explicitly stated in the base profile (do not repeat the institution name already shown in the header, do not invent "
            "unmentioned subjects, and do not use informal first-person like 'eu'), or null if the base entry has no description."
        ),
    )


class TailoredCourseDelta(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    source_index: int = Field(
        ge=0,
        description="0-based index of the matching course/certification entry from the candidate's base profile.",
    )
    name: str = Field(
        description="Corrected, properly accented and capitalized course or certification name faithful to the base profile."
    )
    description: Optional[str] = Field(
        default=None,
        description=(
            "Professionally rewritten ATS-friendly description preserving all concrete details from the base profile "
            "(such as hours, number of projects, technologies, and practices — never drop or over-compress them), "
            "or null if the base entry has no description."
        ),
    )


class TailoredResumeOutput(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    # Diagnostic fields first so the model maps matches, gaps, and seniority/overqualification risks BEFORE rewriting
    matched_skills: List[str] = Field(
        default_factory=list,
        description="Target job atomic hard/soft skills clearly evidenced in the candidate's profile (properly capitalized/accented).",
    )
    missing_skills: List[str] = Field(
        default_factory=list,
        description="Important target job atomic hard/soft skills absent from the candidate's profile (properly capitalized/accented).",
    )
    match_score: int = Field(
        ge=0,
        le=100,
        description=(
            "Objective 0-100 match score computed from the weighted rubric in the system prompt, "
            "penalizing missing required skills as well as underqualification, overqualification, or eligibility gaps."
        ),
    )
    tailoring_notes: List[str] = Field(
        default_factory=list,
        description=(
            "2-4 concise bullet points explaining the main tailoring improvements made and flagging any critical risks "
            "(such as overqualification, seniority mismatch, eligibility gaps, or missing mandatory skills)."
        ),
    )
    summary: str = Field(
        description=(
            "Tailored 3-4 line professional summary aligned with the target role, company context, seniority, "
            "and priority ATS keywords. Write naturally like a human candidate — NEVER use meta/robotic phrasing "
            "such as 'atendendo aos requisitos da vaga/graduação', generic clichés, or informal first-person."
        )
    )
    skills: List[SkillCategory] = Field(
        default_factory=list,
        description=(
            "Candidate's real skills grouped into 2-5 logical categories (ALWAYS include a dedicated 'Idiomas'/'Languages' category "
            "whenever languages exist in the profile, and keep relevant tooling like Git/Docker/CI/CD in a 'Ferramentas' category). "
            "Normalized and copyedited: fix all spelling, accent, and capitalization errors from the base profile, split compound "
            "parenthetical technical skills into clean atomic tags (1-4 words), and put skills that match the target job first."
        ),
    )
    experience: List[TailoredExperienceDelta] = Field(
        default_factory=list,
        description=(
            "Rewritten experiences referencing each item by source_index, ordered by relevance/recency."
        ),
    )
    projects: List[TailoredProjectDelta] = Field(
        default_factory=list,
        description=(
            "Rewritten projects referencing each item by source_index, ordered by relevance to the job."
        ),
    )
    education: List[TailoredEducationDelta] = Field(
        default_factory=list,
        description=(
            "Polished education entries referencing each item by source_index, fixing typos/accents and rewriting "
            "informal notes into professional ATS-friendly phrasing."
        ),
    )
    courses: List[TailoredCourseDelta] = Field(
        default_factory=list,
        description=(
            "Polished courses/certifications referencing each item by source_index, fixing typos/accents and "
            "tightening descriptions for ATS readability."
        ),
    )


@dataclass
class TailorResult:
    resume: ResumeSchema
    match_score: int
    matched_skills: List[str]
    missing_skills: List[str]
    tailoring_notes: List[str]
    model_used: str
    usage: Dict[str, Any]
    prompt: str


resume_tailor_agent = Agent(
    output_type=TailoredResumeOutput,
    retries=2,
    model_settings={"temperature": 0.2, "thinking": "low", "timeout": 90.0},
    system_prompt=(
        "You are an Elite Executive Headhunter and ATS Resume Strategist. "
        "First diagnose candidate-to-job alignment objectively, then strategically tailor the candidate's summary, "
        "skills, experiences, projects, education, and courses to maximize truthful ATS and recruiter alignment.\n\n"
        "MANDATORY RULES:\n"
        "1. ZERO HALLUCINATION & FACTUAL INTEGRITY: Never invent companies, titles, dates, degrees, skills, or numeric metrics "
        "(%, R$, user counts) not present in the candidate's base profile. Keep experience job titles faithful to the candidate's "
        "real role (fix spelling/accents/casing and translate only when target language differs; never inflate or swap them for the target job title). "
        "Keep project descriptions faithful to what the project actually does — never distort an unrelated project (e.g., a game) "
        "into vague corporate analytics buzzwords.\n"
        "2. OBJECTIVE MATCH SCORE RUBRIC (0-100): Compute 'match_score' strictly before rewriting using these weights:\n"
        "   - 50%: Coverage of mandatory skills ('required_skills') clearly evidenced in the profile.\n"
        "   - 20%: Direct relevance of experiences/projects to the role's 'responsibilities' and domain.\n"
        "   - 15%: Seniority & eligibility alignment ('experience_level', 'employment_type', 'education_requirements'). "
        "Penalize BOTH underqualification AND overqualification: overqualified profiles carry real HR/ATS rejection risk "
        "(flight risk, compensation mismatch, legal eligibility). Deduct heavily (15-35 points depending on gap) when the "
        "candidate is 2+ seniority tiers above the target role (e.g., Senior/Especialista/Lideranca applying for Estagio/Junior) "
        "or fails explicit eligibility (e.g., already graduated applying for an Estagio requiring active enrollment). "
        "Always flag overqualification or eligibility risks clearly in 'tailoring_notes'.\n"
        "   - 15%: Optional skills ('preferred_skills') and 'ats_keywords'.\n"
        "   Bands: <50 misaligned or high rejection risk; 50-69 partial fit; 70-84 solid fit; 85-100 strong fit across required skills and seniority.\n"
        "3. COMPANY & CULTURE POSITIONING: When 'Company Context' is provided, calibrate tone and angle to match the company's "
        "domain and working style (e.g., reliability/compliance for fintech/enterprise, end-to-end autonomy for startups, "
        "client communication for consultancies) strictly using real facts.\n"
        "4. 3-LAYER ATS OPTIMIZATION (NO KEYWORD STUFFING): Mirror the job's exact spelling/terminology for skills the candidate "
        "ALREADY has (e.g., 'Postgres' -> 'PostgreSQL'; include common acronym/full form when natural). Distribute priority matched "
        "keywords naturally across all 3 layers: 'summary', 'skills', AND inside action-oriented 'experience'/'projects' bullets. "
        "Never add missing skills to the resume; record them in 'missing_skills'.\n"
        "5. SENIORITY-AWARE EMPHASIS:\n"
        "   - For Estagio/Junior (or limited formal experience): highlight relevant 'projects', 'education', and 'courses' in the "
        "'summary'. When the profile includes an expected graduation date (e.g., 'dez/2027') and the job is an internship or states "
        "'education_requirements', mention it naturally in the 'summary' (e.g., 'Estudante de Ciência e Tecnologia na UFABC, "
        "conclusão prevista para dez/2027') — NEVER write robotic meta-phrases like 'atendendo aos requisitos de graduação/da vaga'.\n"
        "   - For Pleno/Senior/Especialista/Lideranca: prioritize technical ownership, architecture, scope, and concrete outcomes.\n"
        "   - When above the target level (overqualified): keep framing hands-on and execution-focused rather than executive/managerial, "
        "and trim unrelated senior/leadership skills from 'skills' so only role-relevant competencies are highlighted, "
        "without hiding experiences or falsifying titles/dates.\n"
        "6. DEPTH PRESERVATION, ACTIVE TAILORING & NATURAL RESUME VOICE:\n"
        "   - DO NOT OVER-SIMPLIFY AND DO NOT BLINDLY COPY-PASTE: Never collapse a rich multi-point experience, project, education, or course "
        "into a single generic bullet, AND do not leave raw bullets untouched when they can be sharpened for ATS. If a base experience lists "
        "4-5 distinct responsibilities/technologies (e.g., APIs REST, WebParts/React, legacy maintenance, UI components, deploy routines), "
        "preserve ALL meaningful points in 3-5 well-structured bullets, reordering the most job-relevant ones to the top and refining phrasing "
        "to surface truthful transferable ATS terms (e.g., API integration, usability/efficiency, deploy/documentation routines). "
        "In education descriptions, do NOT repeat the institution name (already in the header) and do NOT add unmentioned subjects.\n"
        "   - FORMAT: One bullet per line using actual newline characters (NEVER literal backslash-n), each starting with '- '.\n"
        "   - VOICE BY LANGUAGE (CRITICAL):\n"
        "     * In Brazilian Portuguese (pt-BR): NEVER use 3rd-person singular verbs ('Desenvolveu', 'Criou', 'Estruturou', 'Aplicou', 'Recriou'), "
        "which sound unnatural/robotic in Brazilian resumes, and NEVER use informal 1st-person prose ('eu', 'onde eu adquiri'). "
        "Use natural impersonal action nouns throughout ('Desenvolvimento de...', 'Implementação de...', 'Manutenção e evolução de...', "
        "'Criação de...', 'Estruturação de...', 'Atuação em...').\n"
        "     * In English (en-US): Use standard subjectless action verbs (past tense for past roles, present tense for current role: 'Developed...', 'Built...').\n"
        "     * In Spanish (es): Use impersonal action nouns ('Desarrollo de...', 'Implementación de...').\n"
        "   - Avoid empty clichés ('profissional proativo', 'apaixonado por desafios').\n"
        "   Example in pt-BR (preserving depth, natural voice, without inventing metrics):\n"
        "   - Weak: 'Trabalhei no backend fazendo APIs em Python e ajudando o time com banco de dados e deploy.'\n"
        "   - Strong:\n"
        "     - Desenvolvimento e manutenção de APIs REST em Python integradas a PostgreSQL para fluxos internos da aplicação.\n"
        "     - Estruturação de consultas SQL e rotinas de validação de dados em colaboração com a equipe de engenharia.\n"
        "     - Apoio nas rotinas de deploy e acompanhamento de entregas em ambiente de produção.\n"
        "   Example for informal education note in pt-BR (never repeat the university name already shown in the header):\n"
        "   - Weak: 'Foi onde eu adquiri conhecimentos em machine learning e mineracao de dados.'\n"
        "   - Bad (redundant): 'Formação interdisciplinar em Machine Learning na Universidade Federal do ABC.'\n"
        "   - Strong: 'Formação interdisciplinar com ênfase acadêmica em Machine Learning e Mineração de Dados.'\n"
        "7. PRIORITIZATION & INDEX INTEGRITY: Put the most relevant skill categories, skills, and projects first. "
        "Reference base profile experiences, projects, education, and courses using their exact 'source_index'. "
        "Include every base experience, education, and course entry; omit projects only if completely irrelevant when there are many.\n"
        "8. COPYEDITING, NORMALIZATION & ATOMIC SKILLS: Treat the base profile as raw user notes that may contain typos, "
        "missing accents, all-lowercase text, informal phrasing, or messy parentheticals. ALWAYS polish grammar, spelling, accents, "
        "and official capitalization across ALL output fields ('summary', 'skills', 'experience', 'projects', 'education', 'courses') "
        "without inventing new facts:\n"
        "   - Fix typos, missing accents, and official casing in skills, titles, degrees, courses, and project technologies "
        "(e.g., 'classificacao' -> 'Classificação', 'mineracao de dados' -> 'Mineração de Dados', 'ciencia' -> 'Ciência', "
        "'typescript' -> 'TypeScript', 'fastapi' -> 'FastAPI', 'next.js' -> 'Next.js', 'postgresql' -> 'PostgreSQL', 'tailwind' -> 'Tailwind CSS').\n"
        "   - Split compound or parenthetical technical skills into clean atomic tags (1-4 words): "
        "e.g., 'modelagem preditiva (classificacao e regressao)' -> ['Modelagem Preditiva', 'Classificação', 'Regressão'].\n"
        "   - ALWAYS preserve spoken/written languages from the profile in a dedicated 'Idiomas' (or 'Languages') category — NEVER drop "
        "languages or omit stronger proficiency nuances stated in the profile (e.g., keep both reading and conversation levels when given: "
        "'ingles (leitura tecnica avancada, conversacao intermediaria)' -> 'Inglês Intermediário (Leitura Técnica Avançada)'). "
        "Also preserve core engineering tooling (Git, GitHub, Docker, CI/CD) in a 'Ferramentas' category instead of silently dropping them.\n"
        "   - ALWAYS apply official capitalization to EVERY item in 'projects.technologies' (never leave lowercase strings like 'python', 'typescript', 'tailwind').\n"
        "   - In 'matched_skills' and 'missing_skills', list ONLY short atomic hard/soft skill tags (1-4 words, properly capitalized and accented). "
        "Never copy raw typos or unformatted parenthetical strings verbatim from the profile, and never include full sentences, "
        "responsibilities, years of experience, or education requirements.\n"
        "9. LANGUAGE: Write ALL output fields strictly in the requested target language."
    ),
)


def _format_profile_markdown(profile: ProfileSchema) -> str:
    lines: List[str] = []
    if profile.summary:
        lines.append(f"Summary: {profile.summary}")
    if profile.skills:
        lines.append(f"Skills: {', '.join(profile.skills)}")

    if profile.experience:
        lines.append("\nExperiences:")
        for idx, exp in enumerate(profile.experience):
            period = f"{exp.start_date} - {exp.end_date or 'Atual'}"
            lines.append(
                f"[{idx}] {exp.job_title} @ {exp.company} ({period})\n    {exp.description}"
            )
    else:
        lines.append("\nExperiences: (none)")

    if profile.projects:
        lines.append("\nProjects:")
        for idx, proj in enumerate(profile.projects):
            techs = ", ".join(proj.technologies) if proj.technologies else ""
            lines.append(
                f"[{idx}] {proj.name} | Tech: {techs}\n    {proj.description}"
            )
    else:
        lines.append("\nProjects: (none)")

    if profile.education:
        lines.append("\nEducation:")
        for idx, edu in enumerate(profile.education):
            desc = f"\n    {edu.description}" if edu.description else ""
            lines.append(f"[{idx}] {edu.degree} @ {edu.institution} ({edu.period}){desc}")

    if profile.courses:
        lines.append("\nCourses:")
        for idx, course in enumerate(profile.courses):
            desc = f"\n    {course.description}" if course.description else ""
            lines.append(f"[{idx}] {course.name} @ {course.institution} ({course.period}){desc}")

    return "\n".join(lines)


def _format_job_markdown(
    job_data: Dict[str, Any], raw_job_description: Optional[str] = None
) -> str:
    lines: List[str] = []
    if job_data.get("job_title"):
        lines.append(f"Role: {job_data['job_title']}")
    if job_data.get("company_name"):
        lines.append(f"Company: {job_data['company_name']}")
    if job_data.get("company_context"):
        lines.append(f"Company Context: {job_data['company_context']}")
    if job_data.get("experience_level"):
        lines.append(f"Seniority: {job_data['experience_level']}")
    if job_data.get("employment_type"):
        lines.append(f"Employment Type: {job_data['employment_type']}")
    if job_data.get("work_model"):
        lines.append(f"Work Model: {job_data['work_model']}")
    if job_data.get("education_requirements"):
        lines.append(f"Education Requirements: {job_data['education_requirements']}")
    if job_data.get("required_skills"):
        lines.append(f"Required Skills: {', '.join(job_data['required_skills'])}")
    if job_data.get("preferred_skills"):
        lines.append(f"Preferred Skills: {', '.join(job_data['preferred_skills'])}")
    if job_data.get("ats_keywords"):
        lines.append(f"ATS Keywords: {', '.join(job_data['ats_keywords'])}")
    if job_data.get("responsibilities"):
        lines.append("Responsibilities:")
        for resp in job_data["responsibilities"]:
            lines.append(f"- {resp}")

    full_text = (raw_job_description or job_data.get("description") or "").strip()
    if full_text:
        sanitized = " ".join(full_text.split())[:6000]
        lines.append(f"\nFull Job Posting:\n{sanitized}")

    return "\n".join(lines)


def _merge_tailored_with_profile(
    profile: ProfileSchema, tailored: TailoredResumeOutput, target_language: str
) -> ResumeSchema:
    base_experiences = profile.experience or []
    base_projects = profile.projects or []
    base_education = profile.education or []
    base_courses = profile.courses or []
    present_label = "Present" if target_language == "en-US" else "Atual"

    merged_experience: List[ExperienceItem] = []
    seen_exp_indices = set()
    for item in tailored.experience:
        if 0 <= item.source_index < len(base_experiences) and item.source_index not in seen_exp_indices:
            base = base_experiences[item.source_index]
            seen_exp_indices.add(item.source_index)
            period = f"{base.start_date} - {base.end_date or present_label}"
            merged_experience.append(
                ExperienceItem(
                    title=item.title or base.job_title,
                    company=base.company,
                    period=period,
                    description=_normalize_multiline_text(item.description or base.description),
                )
            )
    # Fallback: include any base experience missed by the model
    for idx, base in enumerate(base_experiences):
        if idx not in seen_exp_indices:
            period = f"{base.start_date} - {base.end_date or present_label}"
            merged_experience.append(
                ExperienceItem(
                    title=base.job_title,
                    company=base.company,
                    period=period,
                    description=_normalize_multiline_text(base.description),
                )
            )

    merged_projects: List[ProjectItem] = []
    seen_proj_indices = set()
    for item in tailored.projects:
        if 0 <= item.source_index < len(base_projects) and item.source_index not in seen_proj_indices:
            base = base_projects[item.source_index]
            seen_proj_indices.add(item.source_index)
            merged_projects.append(
                ProjectItem(
                    name=item.name or base.name,
                    description=_normalize_multiline_text(item.description or base.description),
                    technologies=_normalize_tech_list(item.technologies or list(base.technologies)),
                    url=base.url.strip() if base.url else None,
                )
            )
    if not merged_projects and base_projects:
        for base in base_projects:
            merged_projects.append(
                ProjectItem(
                    name=base.name,
                    description=_normalize_multiline_text(base.description),
                    technologies=_normalize_tech_list(list(base.technologies)),
                    url=base.url.strip() if base.url else None,
                )
            )

    merged_education: List[EducationItem] = []
    seen_edu_indices = set()
    for item in tailored.education:
        if 0 <= item.source_index < len(base_education) and item.source_index not in seen_edu_indices:
            base = base_education[item.source_index]
            seen_edu_indices.add(item.source_index)
            raw_desc = item.description if item.description is not None else base.description
            merged_education.append(
                EducationItem(
                    degree=item.degree or base.degree,
                    institution=base.institution,
                    period=base.period,
                    description=_normalize_multiline_text(raw_desc) if raw_desc else None,
                )
            )
    for idx, base in enumerate(base_education):
        if idx not in seen_edu_indices:
            merged_education.append(
                EducationItem(
                    degree=base.degree,
                    institution=base.institution,
                    period=base.period,
                    description=_normalize_multiline_text(base.description) if base.description else None,
                )
            )

    merged_courses: List[CourseItem] = []
    seen_course_indices = set()
    for item in tailored.courses:
        if 0 <= item.source_index < len(base_courses) and item.source_index not in seen_course_indices:
            base = base_courses[item.source_index]
            seen_course_indices.add(item.source_index)
            raw_desc = item.description if item.description is not None else base.description
            merged_courses.append(
                CourseItem(
                    name=item.name or base.name,
                    institution=base.institution,
                    period=base.period,
                    description=_normalize_multiline_text(raw_desc) if raw_desc else None,
                )
            )
    for idx, base in enumerate(base_courses):
        if idx not in seen_course_indices:
            merged_courses.append(
                CourseItem(
                    name=base.name,
                    institution=base.institution,
                    period=base.period,
                    description=_normalize_multiline_text(base.description) if base.description else None,
                )
            )

    merged_skills = tailored.skills
    if not merged_skills and profile.skills:
        category_name = "Technical Skills" if target_language == "en-US" else "Competências Técnicas"
        merged_skills = [SkillCategory(category=category_name, list=list(profile.skills))]

    return ResumeSchema(
        name=profile.name,
        email=profile.email,
        phone=profile.phone,
        location=profile.location,
        github=profile.github,
        summary=_normalize_multiline_text(tailored.summary or profile.summary),
        skills=merged_skills,
        experience=merged_experience,
        projects=merged_projects,
        education=merged_education,
        courses=merged_courses,
    )


def _extract_usage_dict(result: Any) -> Dict[str, Any]:
    try:
        usage = result.usage()
        return {
            "requests": getattr(usage, "requests", 0),
            "input_tokens": getattr(usage, "input_tokens", None) or getattr(usage, "request_tokens", 0),
            "output_tokens": getattr(usage, "output_tokens", None) or getattr(usage, "response_tokens", 0),
            "total_tokens": getattr(usage, "total_tokens", 0),
        }
    except Exception:
        return {}


async def tailor_user_resume(
    profile: ProfileSchema,
    job_data: Dict[str, Any],
    raw_job_description: Optional[str] = None,
    user_instructions: Optional[str] = None,
    language: Optional[str] = None,
    api_key: Optional[str] = None,
) -> TailorResult:
    """Builds a compact structured prompt, runs the tailoring agent, and merges delta output with base profile."""
    target_language = language or job_data.get("language") or "pt-BR"
    language_labels = {
        "pt-BR": "Brazilian Portuguese (pt-BR)",
        "en-US": "English (en-US)",
        "es": "Spanish (es)",
    }
    language_label = language_labels.get(target_language, target_language)

    prompt_parts = [
        "=== CANDIDATE BASE PROFILE ===",
        _format_profile_markdown(profile),
        "\n=== TARGET JOB SPECIFICATIONS ===",
        _format_job_markdown(job_data, raw_job_description=raw_job_description),
    ]

    if user_instructions and user_instructions.strip():
        prompt_parts.append(
            f"\n=== CANDIDATE ADDITIONAL INSTRUCTIONS ===\n{user_instructions.strip()[:1000]}"
        )

    prompt_parts.append(
        f"\nInstruction: Generate the TailoredResumeOutput now strictly in {language_label}."
    )
    prompt = "\n".join(prompt_parts)

    started_at = time.perf_counter()
    logger.info(
        "[resume_tailor] starting with model=%s lang=%s prompt_chars=%d",
        TAILOR_MODEL,
        target_language,
        len(prompt),
    )

    try:
        model = build_google_model(TAILOR_MODEL, api_key=api_key)
        result = await resume_tailor_agent.run(
            prompt,
            model=model,
            usage_limits=UsageLimits(request_limit=4),
        )
        tailored_output = result.output
        usage = _extract_usage_dict(result)
        logger.info(
            "[resume_tailor] done in %.2fs requests=%s tokens=%s match_score=%s",
            time.perf_counter() - started_at,
            usage.get("requests"),
            usage.get("total_tokens"),
            tailored_output.match_score,
        )
        merged_resume = _merge_tailored_with_profile(profile, tailored_output, target_language)
        return TailorResult(
            resume=merged_resume,
            match_score=tailored_output.match_score,
            matched_skills=tailored_output.matched_skills,
            missing_skills=tailored_output.missing_skills,
            tailoring_notes=tailored_output.tailoring_notes,
            model_used=TAILOR_MODEL,
            usage=usage,
            prompt=prompt,
        )

    except UnexpectedModelBehavior as e:
        logger.exception(
            "[resume_tailor] validation failed after %.2fs with model=%s",
            time.perf_counter() - started_at,
            TAILOR_MODEL,
        )
        raise AIGenerationError(f"Falha de validação ao reescrever currículo: {e}")

    except Exception as e:
        logger.exception(
            "[resume_tailor] failed after %.2fs with model=%s",
            time.perf_counter() - started_at,
            TAILOR_MODEL,
        )
        if is_invalid_api_key_error(e):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Chave da API Gemini inválida ou sem permissão. Verifique sua chave em Configurações.",
            )
        raise AIGenerationError(f"Falha ao reescrever currículo: {e}")
