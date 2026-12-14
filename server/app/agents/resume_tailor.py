from dataclasses import dataclass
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
from app.profiles.schemas import ProfileSchema
from app.exceptions import AIGenerationError
from .constants import TAILOR_MODEL


class TailoredExperienceDelta(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    source_index: int = Field(
        ge=0,
        description="0-based index of the matching experience entry from the candidate's base profile.",
    )
    title: str = Field(
        description=(
            "Candidate's actual role title from the base profile. Never inflate or replace it with the target job title "
            "(only translate if the target language differs, preserving true seniority)."
        )
    )
    description: str = Field(
        description=(
            "2-4 concise ATS-friendly bullet points separated by '\\n', each starting with '- ' and a strong action verb "
            "(past tense for past roles, present tense for current role), highlighting relevant stack, scope, and outcomes "
            "strictly grounded in facts from the base profile. Never invent metrics."
        )
    )


class TailoredProjectDelta(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    source_index: int = Field(
        ge=0,
        description="0-based index of the matching project entry from the candidate's base profile.",
    )
    name: str = Field(description="Project name from the base profile.")
    description: str = Field(
        description="Rewritten project description emphasizing aspects most relevant to the target job."
    )
    technologies: List[str] = Field(
        default_factory=list,
        description="Technologies actually used in this project, ordered by relevance to the target job.",
    )


class TailoredResumeOutput(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    # Diagnostic fields first so the model maps matches, gaps, and seniority/overqualification risks BEFORE rewriting
    matched_skills: List[str] = Field(
        default_factory=list,
        description="Target job atomic hard/soft skills clearly evidenced in the candidate's profile.",
    )
    missing_skills: List[str] = Field(
        default_factory=list,
        description="Important target job atomic hard/soft skills absent from the candidate's profile.",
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
            "and priority ATS keywords. Avoid generic clichés."
        )
    )
    skills: List[SkillCategory] = Field(
        default_factory=list,
        description=(
            "Candidate's real skills grouped into 2-5 logical categories as short atomic tags, "
            "putting skills that match the target job first."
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
    TAILOR_MODEL,
    output_type=TailoredResumeOutput,
    retries=2,
    model_settings={"temperature": 0.2},
    system_prompt=(
        "You are an Elite Executive Headhunter and ATS Resume Strategist. "
        "First diagnose candidate-to-job alignment objectively, then strategically tailor the candidate's summary, "
        "skills grouping, experience descriptions, and project descriptions to maximize truthful ATS and recruiter alignment.\n\n"
        "MANDATORY RULES:\n"
        "1. ZERO HALLUCINATION & TITLE INTEGRITY: Never invent companies, titles, dates, degrees, skills, or numeric metrics "
        "(%, R$, user counts) not present in the candidate's base profile. Keep experience job titles faithful to the candidate's "
        "real role (only translate when target language differs; never inflate or swap them for the target job title).\n"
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
        "'summary' (especially when aligned with 'education_requirements').\n"
        "   - For Pleno/Senior/Especialista/Lideranca: prioritize technical ownership, architecture, scope, and concrete outcomes.\n"
        "   - When above the target level (overqualified): keep framing hands-on and execution-focused rather than executive/managerial, "
        "and trim unrelated senior/leadership skills from 'skills' so only role-relevant competencies are highlighted, "
        "without hiding experiences or falsifying titles/dates.\n"
        "6. SCANNABLE BULLETS & ANTI-CLICHE WRITING: Format each experience description as 2-4 concise bullet points separated by '\\n', "
        "each starting with '- ' and a strong action verb (past tense for past roles, present tense for current role), max ~2 lines per bullet "
        "(Action verb + technology/scope + grounded purpose/outcome). Avoid empty clichés ('profissional proativo', 'apaixonado por desafios').\n"
        "   Example (without inventing metrics):\n"
        "   - Weak: 'Trabalhei no backend fazendo APIs em Python e ajudando o time com banco de dados.'\n"
        "   - Strong: '- Desenvolveu e manteve APIs REST em Python com integração a PostgreSQL para fluxos internos da aplicação.\\n"
        "- Estruturou consultas SQL e rotinas de validação de dados em colaboração com a equipe de engenharia.'\n"
        "7. PRIORITIZATION & INDEX INTEGRITY: Put the most relevant skill categories, skills, and projects first. "
        "Reference base profile experiences and projects using their exact 'source_index'. Include every base experience; "
        "omit projects only if completely irrelevant when there are many.\n"
        "8. ATOMIC SKILLS: In 'skills', 'matched_skills', and 'missing_skills', list ONLY short atomic hard or soft "
        "skill tags (1-4 words, e.g., 'Python', 'SQL', 'Excel', 'Teamwork'). Never include full sentences, "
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
        for edu in profile.education:
            lines.append(f"- {edu.degree} @ {edu.institution} ({edu.period})")

    if profile.courses:
        lines.append("\nCourses:")
        for course in profile.courses:
            lines.append(f"- {course.name} @ {course.institution} ({course.period})")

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
                    description=item.description or base.description,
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
                    description=base.description,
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
                    description=item.description or base.description,
                    technologies=item.technologies or list(base.technologies),
                    url=base.url,
                )
            )
    if not merged_projects and base_projects:
        for base in base_projects:
            merged_projects.append(
                ProjectItem(
                    name=base.name,
                    description=base.description,
                    technologies=list(base.technologies),
                    url=base.url,
                )
            )

    merged_education = [
        EducationItem(
            degree=edu.degree,
            institution=edu.institution,
            period=edu.period,
            description=edu.description,
        )
        for edu in (profile.education or [])
    ]

    merged_courses = [
        CourseItem(
            name=course.name,
            institution=course.institution,
            period=course.period,
            description=course.description,
        )
        for course in (profile.courses or [])
    ]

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
        summary=tailored.summary or profile.summary,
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

    try:
        result = await resume_tailor_agent.run(
            prompt,
            usage_limits=UsageLimits(request_limit=4),
        )
        tailored_output = result.output
        merged_resume = _merge_tailored_with_profile(profile, tailored_output, target_language)
        return TailorResult(
            resume=merged_resume,
            match_score=tailored_output.match_score,
            matched_skills=tailored_output.matched_skills,
            missing_skills=tailored_output.missing_skills,
            tailoring_notes=tailored_output.tailoring_notes,
            model_used=TAILOR_MODEL,
            usage=_extract_usage_dict(result),
            prompt=prompt,
        )

    except UnexpectedModelBehavior as e:
        raise AIGenerationError(f"Falha de validação ao reescrever currículo: {e}")

    except Exception as e:
        raise AIGenerationError(f"Falha ao reescrever currículo: {e}")
