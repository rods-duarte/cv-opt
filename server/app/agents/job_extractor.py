import logging
import time
from typing import Any, Dict, List, Literal, Optional, Tuple
from pydantic import BaseModel, ConfigDict, Field, ValidationInfo, field_validator
from pydantic_ai import Agent
from pydantic_ai.usage import UsageLimits

from fastapi import HTTPException, status
from app.exceptions import AIGenerationError
from .constants import EXTRACTOR_MODEL, build_google_model, is_invalid_api_key_error

logger = logging.getLogger(__name__)


class ExtractedJob(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    company_name: Optional[str] = Field(
        default=None,
        description="Hiring company name if explicitly mentioned, otherwise null.",
    )
    company_context: Optional[str] = Field(
        default=None,
        description=(
            "1-2 concise sentences summarizing the company's industry/domain, stage/size, "
            "and explicit cultural values or working style if mentioned in the posting; otherwise null."
        ),
    )
    job_title: Optional[str] = Field(
        default=None,
        description="Job title / role name as stated in the posting.",
    )
    education_requirements: Optional[str] = Field(
        default=None,
        description="Explicitly stated education or degree requirements, if any.",
    )
    required_skills: List[str] = Field(
        default_factory=list,
        description="Mandatory hard or soft skills as short atomic tags (1-4 words).",
    )
    preferred_skills: List[str] = Field(
        default_factory=list,
        description="Optional / nice-to-have hard or soft skills as short atomic tags (1-4 words).",
    )
    responsibilities: List[str] = Field(
        default_factory=list,
        description="Up to 6 concise key responsibilities of the role.",
    )
    ats_keywords: List[str] = Field(
        default_factory=list,
        description="Important domain, methodology, architecture, or ATS keywords beyond hard skills.",
    )
    experience_level: Literal[
        "Estagio",
        "Junior",
        "Pleno",
        "Senior",
        "Especialista",
        "Lideranca",
        "Não especificado",
    ] = Field(
        default="Não especificado",
        description="Seniority level inferred only from explicit cues in the posting.",
    )
    work_model: Literal["Remoto", "Híbrido", "Presencial", "Não especificado"] = Field(
        default="Não especificado",
        description="Work modality (remote, hybrid, or on-site).",
    )
    location: Optional[str] = Field(
        default=None,
        description="City/state/country if mentioned, otherwise null.",
    )
    employment_type: Literal[
        "CLT", "PJ", "Estágio", "Freelancer", "Não especificado"
    ] = Field(
        default="Não especificado",
        description="Contract type if stated.",
    )
    language: Literal["pt-BR", "en-US", "es"] = Field(
        default="pt-BR",
        description="Primary language of the job posting.",
    )
    description: str = Field(
        default="",
        description="Clean 2-sentence summary of the role for dashboard preview (max 300 chars).",
    )
    company_context: Optional[str] = Field(
        default=None,
        description="Optional context about the company. 1-3 sentences covering the sector/domain, company type, and culture as specified in the job posting. (e.g: regulated fintech, early-stage startup, consultancy, B2B SaaS product)",
    )

    @field_validator("company_name", "job_title", "location", mode="after")
    @classmethod
    def handle_empty_strings(cls, value: Optional[str], info: ValidationInfo) -> str:
        """Fallback for None, whitespace-only strings, or stringified nulls."""
        if (
            not value
            or not value.strip()
            or value.lower() in ["null", "none", "não informado", "not specified"]
        ):
            defaults = {
                "company_name": "Empresa não especificada",
                "job_title": "Título não especificado",
                "location": "Local não informado",
            }
            return defaults.get(info.field_name or "", "Não informado")
        return value

    @field_validator(
        "required_skills",
        "preferred_skills",
        "responsibilities",
        "ats_keywords",
        mode="before",
    )
    @classmethod
    def sanitize_string_list(cls, value: Any) -> List[str]:
        """Converts comma/newline separated strings into clean deduplicated lists."""
        raw_list: List[str] = []

        if isinstance(value, str):
            separator = "\n" if "\n" in value else ","
            raw_list = [item.strip(" -•\t") for item in value.split(separator) if item.strip(" -•\t")]
        elif isinstance(value, list):
            raw_list = [str(item).strip() for item in value if item and str(item).strip()]

        return list(dict.fromkeys(raw_list))

    @field_validator("description", mode="after")
    @classmethod
    def truncate_description(cls, value: str) -> str:
        if not value:
            return ""
        return value[:297] + "..." if len(value) > 300 else value

    @field_validator("required_skills", "preferred_skills")
    @classmethod
    def validate_skill_list(cls, value: List[str], info: ValidationInfo) -> List[str]:
        education_markers = (
            "cursando",
            "ensino superior",
            "graduação",
            "graduacao",
            "bacharelado",
            "licenciatura",
            "tecnólogo",
            "tecnologo",
            "pós-graduação",
            "pos-graduacao",
            "mestrado",
            "doutorado",
            "higher education",
            "bachelor",
            "master's degree",
            "enrolled in",
        )
        sanitized_skills: List[str] = []
        for skill in value:
            lowered = skill.lower()
            if any(marker in lowered for marker in education_markers):
                raise ValueError(
                    f"Invalid skill '{skill}' in field '{info.field_name}': "
                    "Education or degree requirements do not belong in skills. "
                    "Move them to 'education_requirements'."
                )
            if len(skill.split()) > 5 or len(skill) > 50:
                raise ValueError(
                    f"Invalid skill '{skill}' in field '{info.field_name}': "
                    "Skills must be atomic tags (1-4 words, max 50 chars). "
                    "Break compound sentences into individual skill tags."
                )
            sanitized_skills.append(skill)
        return sanitized_skills


job_extractor_agent = Agent(
    output_type=ExtractedJob,
    retries=2,
    model_settings={"temperature": 0.0, "thinking": False, "timeout": 60.0},
    system_prompt=(
        "You are a precise HR job posting parser. Extract structured data strictly from the raw job description.\n\n"
        "RULES:\n"
        "1. ZERO HALLUCINATION: Never invent facts. Return null when company, company_context, location, or education is missing.\n"
        "2. COMPANY CONTEXT: If the posting mentions the company's industry, product/domain, size/stage (e.g., startup, fintech, consultancy, enterprise), "
        "or explicit cultural values/working style, summarize it in 1-2 neutral sentences in 'company_context'; otherwise return null.\n"
        "3. ATOMIC SKILLS ONLY: Separate mandatory ('required_skills') from optional ('preferred_skills'). "
        "Include ONLY short hard or soft skill tags (1-4 words, e.g., 'Python', 'SQL', 'Excel', 'Teamwork'). "
        "Break compound bullets into individual skills. NEVER include full sentences, responsibilities, years of experience, "
        "or education requirements (put degrees/courses in 'education_requirements').\n"
        "4. ATS KEYWORDS & RESPONSIBILITIES: Capture up to 6 concise responsibilities and key ATS/domain/methodology/architecture terms "
        "using the exact phrasing from the posting.\n"
        "5. SENIORITY: Map students/internships to 'Estagio'; leadership/management to 'Lideranca'; staff/principal to 'Especialista'; "
        "architecture/mentoring to 'Senior'; otherwise use explicit level or 'Não especificado'.\n"
        "6. LANGUAGE: Detect the primary language of the job posting ('pt-BR', 'en-US', or 'es').\n"
        "7. CONCISE SUMMARY: Write 'description' as a clean 2-sentence summary in the posting's language."
    ),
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


async def extract_job_data(
    job_description: str, api_key: Optional[str] = None
) -> Tuple[ExtractedJob, Dict[str, Any]]:
    sanitized = " ".join(job_description.split())[:8000]
    prompt = f"Texto da vaga:\n{sanitized}"
    started_at = time.perf_counter()
    logger.info("[job_extractor] starting with model=%s chars=%d", EXTRACTOR_MODEL, len(sanitized))
    try:
        model = build_google_model(EXTRACTOR_MODEL, api_key=api_key)
        result = await job_extractor_agent.run(
            prompt,
            model=model,
            usage_limits=UsageLimits(request_limit=4),
        )
        usage = _extract_usage_dict(result)
        logger.info(
            "[job_extractor] done in %.2fs requests=%s tokens=%s",
            time.perf_counter() - started_at,
            usage.get("requests"),
            usage.get("total_tokens"),
        )
        return result.output, {
            "model_used": EXTRACTOR_MODEL,
            "usage": usage,
        }
    except Exception as e:
        logger.exception(
            "[job_extractor] failed after %.2fs with model=%s",
            time.perf_counter() - started_at,
            EXTRACTOR_MODEL,
        )
        if is_invalid_api_key_error(e):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Chave da API Gemini inválida ou sem permissão. Verifique sua chave em Configurações.",
            )
        raise AIGenerationError(
            f"AI service is currently unavailable. Please try again later. Error: {e}"
        )
