from datetime import datetime
from typing import Any, Dict, List, Optional, Union
from pydantic import BaseModel, ConfigDict, EmailStr, Field, HttpUrl, ValidationInfo, field_validator, model_validator


class SkillCategory(BaseModel):
    category: str = "Competências Gerais"  # <-- DATA (pt-br)
    list: List[str] = Field(default_factory=list)


class ExperienceItem(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    title: Optional[str] = None
    company: Optional[str] = None
    location: Optional[str] = None
    period: Optional[str] = None
    description: Optional[str] = None

    @field_validator("title", "company", mode="after")
    @classmethod
    def fill_empty_fields(cls, value: Optional[str], info: ValidationInfo) -> str:
        if not value or not value.strip():
            fallbacks = {
                "title": "Cargo não informado",       # <-- DATA (pt-br)
                "company": "Empresa não informada",   # <-- DATA (pt-br)
            }
            return fallbacks.get(info.field_name, "Não informado")  # <-- DATA (pt-br)
        return value


class ProjectItem(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    name: Optional[str] = None
    description: Optional[str] = None
    technologies: List[str] = Field(default_factory=list)
    url: Optional[Union[HttpUrl, str]] = None
    front_url: Optional[Union[HttpUrl, str]] = None
    back_url: Optional[Union[HttpUrl, str]] = None

    @field_validator("technologies", mode="before")
    @classmethod
    def normalize_technologies(cls, value: Any) -> List[str]:
        if not value:
            return []
        if isinstance(value, str):
            separator = "\n" if "\n" in value else ","
            raw_list = [item.strip() for item in value.split(separator) if item.strip()]
            return list(dict.fromkeys(raw_list))
        if isinstance(value, list):
            raw_list = [str(item).strip() for item in value if item and str(item).strip()]
            return list(dict.fromkeys(raw_list))
        return []

    @model_validator(mode="after")
    def fallback_project_url(self) -> "ProjectItem":
        if not self.url:
            self.url = self.front_url or self.back_url
        return self


class CourseItem(BaseModel):
    name: Optional[str] = None
    institution: Optional[str] = None
    period: Optional[str] = None
    description: Optional[str] = None


class EducationItem(BaseModel):
    degree: Optional[str] = None
    institution: Optional[str] = None
    period: Optional[str] = None
    description: Optional[str] = None


class ResumeSchema(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    id: Optional[int] = None
    user_id: Optional[int] = None
    name: str
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    summary: Optional[str] = None
    github: Optional[Union[HttpUrl, str]] = None
    location: Optional[str] = None

    skills: List[SkillCategory] = Field(default_factory=list)
    experience: List[ExperienceItem] = Field(default_factory=list)
    projects: List[ProjectItem] = Field(default_factory=list)
    courses: List[CourseItem] = Field(default_factory=list)
    education: List[EducationItem] = Field(default_factory=list)

    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    @field_validator("email", mode="before")
    @classmethod
    def empty_email_to_none(cls, value: Any) -> Any:
        if isinstance(value, str) and not value.strip():
            return None
        return value

    @field_validator("skills", mode="before")
    @classmethod
    def normalize_flat_skills(cls, value: Any) -> List[Any]:
        if not value or not isinstance(value, list):
            return []
        if isinstance(value[0], (dict, SkillCategory)):
            return value
        if isinstance(value[0], str):
            clean = [str(item).strip() for item in value if item and str(item).strip()]
            return [{"category": "Competências Técnicas", "list": clean}] if clean else []
        return []