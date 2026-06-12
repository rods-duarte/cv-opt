from pydantic import BaseModel, EmailStr, HttpUrl
from datetime import datetime
from typing import Any, Dict, List, Optional, Union


class SkillCategory(BaseModel):
    category: str
    list: List[str]


class ExperienceItem(BaseModel):
    title: str
    company: str
    location: Optional[str] = None
    period: Optional[str] = None
    description: Optional[str] = None


class ProjectItem(BaseModel):
    name: str
    description: Optional[str] = None
    technologies: Optional[str] = None
    front_url: Optional[Union[HttpUrl, str]] = None
    back_url: Optional[Union[HttpUrl, str]] = None


class CourseItem(BaseModel):
    name: str
    institution: Optional[str] = None
    period: Optional[str] = None
    description: Optional[str] = None


class EducationItem(BaseModel):
    degree: str
    institution: Optional[str] = None
    period: Optional[str] = None
    description: Optional[str] = None


class ResumeSchema(BaseModel):
    id: Optional[int] = None
    name: str
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    summary: Optional[str] = None
    github: Optional[Union[HttpUrl, str]] = None
    location: Optional[str] = None

    skills: List[SkillCategory] = []
    experience: List[ExperienceItem] = []
    projects: List[ProjectItem] = []
    courses: List[CourseItem] = []
    education: List[EducationItem] = []

    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
