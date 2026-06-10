from pydantic import BaseModel
from typing import Optional, Dict, Any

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