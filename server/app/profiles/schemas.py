from pydantic import BaseModel, EmailStr
from typing import List, Optional

class ExperienceItemSchema(BaseModel):
    job_title: str
    company: str
    start_date: str
    end_date: Optional[str] = None
    description: str

class EducationItemSchema(BaseModel):
    institution: str
    degree: str
    period: str
    description: Optional[str] = None

class ProjectsItemSchema(BaseModel):
    name: str
    description: str
    technologies: List[str] 
    url: Optional[str] = None

class CoursesItemSchema(BaseModel):
    name: str
    institution: str
    period: str
    description: Optional[str] = None

class ProfileUpdateSchema(BaseModel):
    name: str
    email: EmailStr
    phone: Optional[str] = None
    location: Optional[str] = None
    summary: Optional[str] = None
    github: Optional[str] = None
    
    skills: List[str]
    
    experience: Optional[List[ExperienceItemSchema]] = []
    education: Optional[List[EducationItemSchema]] = []
    courses: Optional[List[CoursesItemSchema]] = []
    projects: Optional[List[ProjectsItemSchema]] = []