import json
from typing import Any
from prisma import Client, Json
from app.resumes.schemas import ResumeSchema
from .schemas import JobApplication

class JobApplicationsRepository:
    def __init__(self, prisma: Client):
        self.prisma = prisma

    async def get_applications_by_user_id(self, user_id: int):
        applications = await self.prisma.jobapplication.find_many(
            where={"user_id": user_id},
            include={"resume": True}
        )
        return [self._prisma_to_pydantic(app) for app in applications]
    
    async def create_job_application(self, user_id: int, job_data: JobApplication, resume_id: int) -> JobApplication:
        data_to_save = self._pydantic_to_prisma(job_data)
        data_to_save['user_id'] = user_id
        data_to_save['resume_id'] = resume_id

        job_application = await self.prisma.jobapplication.create(
            data=data_to_save
        )
        return self._prisma_to_pydantic(job_application)

    def _pydantic_to_prisma(self, job_application_data: JobApplication) -> dict:
        data_dict = job_application_data.model_dump(mode="json", exclude={'id', 'user_id', 'resume_id', 'created_at', 'updated_at'})

        def wrap_json(value: Any) -> Any:
            if value is None:
                return Json([])
            return Json(value)

        return {
            "company_name": data_dict.get("company_name"),
            "job_title": data_dict.get("job_title"),
            "experience_level": data_dict.get("experience_level"),
            "employment_type": data_dict.get("employment_type"),
            "description": data_dict.get("description"),
            
            "location": data_dict.get("location"), 
            "required_skills": wrap_json(data_dict.get("required_skills")), 
            "preferred_skills": wrap_json(data_dict.get("preferred_skills")),
        }

    def _prisma_to_pydantic(self, job_application_record: dict) -> JobApplication:
        resume_obj = None
        if hasattr(job_application_record, 'resume') and job_application_record.resume is not None:
            resume_obj = ResumeSchema(
                id=job_application_record.resume.id,
                name=job_application_record.resume.name,
                email=job_application_record.resume.email,
                phone=job_application_record.resume.phone,
                location=job_application_record.resume.location,
                summary=job_application_record.resume.summary,
                github=job_application_record.resume.github,
                skills=job_application_record.resume.skills or [],
                experience=job_application_record.resume.experience or [],
                education=job_application_record.resume.education or [],
                courses=job_application_record.resume.courses or [],
                projects=job_application_record.resume.projects or [],
                created_at=job_application_record.resume.created_at,
                updated_at=job_application_record.resume.updated_at
            )
        
        req_skills = job_application_record.required_skills
        pref_skills = job_application_record.preferred_skills

        if isinstance(req_skills, Json):
            try: req_skills = json.loads(req_skills.json())
            except: req_skills = []

        if isinstance(pref_skills, Json):
            try: pref_skills = json.loads(pref_skills.json())
            except: pref_skills = []

        return JobApplication(
                    id=job_application_record.id,
                    resume_id=job_application_record.resume_id,
                    user_id=job_application_record.user_id,
                    company_name=job_application_record.company_name,
                    job_title=job_application_record.job_title,
                    required_skills=job_application_record.required_skills,
                    preferred_skills=job_application_record.preferred_skills,
                    experience_level=job_application_record.experience_level,
                    location=job_application_record.location, 
                    employment_type=job_application_record.employment_type,
                    description=job_application_record.description,
                    created_at=job_application_record.created_at,
                    updated_at=job_application_record.updated_at,
                    resume=resume_obj
                )