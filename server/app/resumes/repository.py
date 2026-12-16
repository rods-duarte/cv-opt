import json
from typing import Any, Dict, Optional
from prisma import Client, Json
from .schemas import ResumeSchema

class ResumesRepository:
    def __init__(self, prisma: Client):
        self.prisma = prisma

    async def create_resume(self, user_id: int, resume_data: ResumeSchema) -> ResumeSchema:
        data_to_save = self._pydantic_to_prisma(resume_data)

        data_to_save['user_id'] = user_id

        if 'user' in data_to_save:
            del data_to_save['user']

        resume_record = await self.prisma.resume.create(
            data=data_to_save
        )
        
        return self._prisma_to_pydantic(resume_record)

    async def get_resume_by_id(self, resume_id: int) -> Optional[ResumeSchema]:
        resume_record = await self.prisma.resume.find_unique(
            where={"id": resume_id}
        )

        if not resume_record:
            return None
        
        return self._prisma_to_pydantic(resume_record)

    async def get_resume_with_job_context(
        self, resume_id: int
    ) -> Optional[tuple[ResumeSchema, Optional[str], Optional[str]]]:
        resume_record = await self.prisma.resume.find_unique(
            where={"id": resume_id},
            include={"job_applications": True},
        )

        if not resume_record:
            return None

        company_name: Optional[str] = None
        job_title: Optional[str] = None
        apps = getattr(resume_record, "job_applications", None) or []
        if apps:
            company_name = getattr(apps[0], "company_name", None)
            job_title = getattr(apps[0], "job_title", None)

        return self._prisma_to_pydantic(resume_record), company_name, job_title

    async def update_resume(self, resume_id: int, resume_data: ResumeSchema) -> Optional[ResumeSchema]:
        existing = await self.prisma.resume.find_unique(where={"id": resume_id})
        if not existing:
            return None

        data_to_save = self._pydantic_to_prisma(resume_data)
        updated_record = await self.prisma.resume.update(
            where={"id": resume_id},
            data=data_to_save
        )
        return self._prisma_to_pydantic(updated_record)
    
    def _pydantic_to_prisma(self, resume_data: ResumeSchema) -> Dict[str, Any]:
        json_str = resume_data.model_dump_json(exclude={'id', 'created_at', 'updated_at', 'user_id'})
        db_data = json.loads(json_str)

        loc = db_data.get('location')
        if isinstance(loc, dict):
            loc = loc.get('label') or json.dumps(loc)
        if loc is None:
            loc = ""

        def wrap_json(value: Any) -> Any:
            if value is None:
                return Json([])
            return Json(value)

        return {
            "name": db_data.get('name') or "",
            "email": db_data.get('email') or "",
            "phone": db_data.get('phone'),
            "summary": db_data.get('summary'),
            "github": db_data.get('github'),
            "location": loc,
            
            "skills": wrap_json(db_data.get('skills')),
            "experience": wrap_json(db_data.get('experience')),
            "projects": wrap_json(db_data.get('projects')),
            "courses": wrap_json(db_data.get('courses')),
            "education": wrap_json(db_data.get('education')),
        }
    
    def _prisma_to_pydantic(self, resume_record: Any) -> ResumeSchema:
        return ResumeSchema(
            id=resume_record.id,
            user_id=getattr(resume_record, 'user_id', 0),
            name=resume_record.name,
            email=resume_record.email,
            phone=resume_record.phone,
            summary=resume_record.summary,
            github=resume_record.github,
            location=resume_record.location,
            
            skills=resume_record.skills or [],
            experience=resume_record.experience or [],
            projects=resume_record.projects or [],
            courses=resume_record.courses or [],
            education=resume_record.education or [],
            
            created_at=resume_record.created_at,
            updated_at=resume_record.updated_at
        )