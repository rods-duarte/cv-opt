from enum import Enum
from pydantic import BaseModel, Field
from typing import Any, Dict, Optional
from datetime import datetime

from app.resumes.schemas import ResumeSchema


class ApplicationStatus(str, Enum):
    DRAFT = "draft"
    SENT = "sent"
    ONGOING = "ongoing"
    COMPLETED = "completed"
    FAILED = "failed"


class AIInsights(BaseModel):
    match_score: Optional[int] = None
    matched_skills: list[str] = Field(default_factory=list)
    missing_skills: list[str] = Field(default_factory=list)
    tailoring_notes: list[str] = Field(default_factory=list)
    usage: Optional[Dict[str, Any]] = None
    model_used: Optional[str] = None


class JobApplication(BaseModel):
    id: Optional[int] = None
    resume_id: Optional[int] = None
    user_id: Optional[int] = None
    company_name: str | None
    job_title: str | None
    required_skills: list[str] | None
    preferred_skills: list[str] | None
    location: Optional[str] = None
    experience_level: Optional[str] = None
    employment_type: Optional[str] = None
    description: Optional[str] = None
    status: Optional[ApplicationStatus] = None
    resume: Optional[ResumeSchema] = None
    ai_insights: Optional[AIInsights] = None

    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None


class CreateJobApplicationRequest(BaseModel):
    job_description: str
    client_id: str
    client_secret: str


class ReoptimizeJobApplicationRequest(BaseModel):
    instructions: Optional[str] = None
    language: Optional[str] = None


class UpdateJobApplication(BaseModel):
    company_name: Optional[str] = None
    job_title: Optional[str] = None
    required_skills: Optional[list[str]] = None
    preferred_skills: Optional[list[str]] = None
    location: Optional[str] = None
    experience_level: Optional[str] = None
    employment_type: Optional[str] = None
    description: Optional[str] = None
    status: Optional[ApplicationStatus] = None
    resume: Optional[ResumeSchema] = None