import json
from typing import Any, Dict, Optional
from prisma import Client, Json
from app.resumes.schemas import ResumeSchema
from .schemas import AIInsights, ApplicationStatus, JobApplication, UpdateJobApplication

class JobApplicationsRepository:
    def __init__(self, prisma: Client):
        self.prisma = prisma

    async def get_applications_by_user_id(self, user_id: int):
        applications = await self.prisma.jobapplication.find_many(
            where={"user_id": user_id},
            include={"resume": True},
            order={"created_at": "desc"},
        )
        return [self._prisma_to_pydantic(app) for app in applications]
    
    async def get_application_by_id_and_user(self, application_id: int, user_id: int):
        application = await self.prisma.jobapplication.find_first(
            where={"id": application_id, "user_id": user_id},
            include={"resume": True}
        )
        if not application:
            return None

        insights = await self.get_latest_ai_insights(application_id)
        return self._prisma_to_pydantic(application, ai_insights=insights)

    async def get_latest_ai_insights(self, application_id: int) -> Optional[AIInsights]:
        try:
            interaction = await self.prisma.iainteraction.find_first(
                where={"application_id": application_id},
                order={"created_at": "desc"},
            )
            if not interaction or not interaction.response:
                return None
            payload = json.loads(interaction.response)
            if isinstance(payload, dict) and "match_score" in payload:
                return AIInsights(
                    match_score=payload.get("match_score"),
                    matched_skills=payload.get("matched_skills") or [],
                    missing_skills=payload.get("missing_skills") or [],
                    tailoring_notes=payload.get("tailoring_notes") or [],
                    usage=payload.get("usage"),
                    model_used=interaction.model_used,
                )
        except Exception:
            return None
        return None

    async def log_ia_interaction(
        self,
        user_id: int,
        application_id: int,
        resume_id: Optional[int],
        prompt: str,
        response_payload: Dict[str, Any],
        model_used: str,
    ) -> None:
        try:
            await self.prisma.iainteraction.create(
                data={
                    "user_id": user_id,
                    "application_id": application_id,
                    "resumeId": resume_id,
                    "prompt": prompt,
                    "response": json.dumps(response_payload, ensure_ascii=False),
                    "model_used": (model_used or "")[:50],
                }
            )
        except Exception:
            pass

    async def delete_application(self, application_id: int, user_id: int) -> bool:
        existing = await self.prisma.jobapplication.find_first(
            where={"id": application_id, "user_id": user_id}
        )
        if not existing:
            return False

        tracking_links = await self.prisma.trackinglink.find_many(
            where={"application_id": application_id}
        )
        link_ids = [link.id for link in tracking_links]
        if link_ids:
            await self.prisma.trackingclick.delete_many(
                where={"tracking_link_id": {"in": link_ids}}
            )
            await self.prisma.trackinglink.delete_many(
                where={"application_id": application_id}
            )

        await self.prisma.iainteraction.delete_many(
            where={"application_id": application_id}
        )

        await self.prisma.jobapplication.delete(where={"id": application_id})

        if existing.resume_id is not None:
            remaining_refs = await self.prisma.jobapplication.count(
                where={"resume_id": existing.resume_id}
            )
            if remaining_refs == 0:
                await self.prisma.iainteraction.delete_many(
                    where={"resumeId": existing.resume_id}
                )
                await self.prisma.resume.delete(where={"id": existing.resume_id})

        return True

    async def update_application(self, application_id: int, user_id: int, job_application_data: UpdateJobApplication):
        existing_application = await self.prisma.jobapplication.find_first(
            where={"id": application_id, "user_id": user_id},
            include={"resume": True}
        )
        if not existing_application:
            return None

        data_to_update = self._update_pydantic_to_prisma(job_application_data)
        insights = await self.get_latest_ai_insights(application_id)

        if not data_to_update:
            return self._prisma_to_pydantic(existing_application, ai_insights=insights)

        updated_application = await self.prisma.jobapplication.update(
            where={"id": application_id},
            data=data_to_update,
            include={"resume": True}
        )
        return self._prisma_to_pydantic(updated_application, ai_insights=insights)

    async def create_job_application(self, user_id: int, job_data: JobApplication, resume_id: int) -> JobApplication:
        data_to_save = self._pydantic_to_prisma(job_data)
        data_to_save['user_id'] = user_id
        data_to_save['resume_id'] = resume_id

        job_application = await self.prisma.jobapplication.create(
            data=data_to_save,
            include={"resume": True}
        )
        return self._prisma_to_pydantic(job_application)

    def _update_pydantic_to_prisma(self, job_application_data: UpdateJobApplication) -> dict:
        data_dict = job_application_data.model_dump(mode="json", exclude_unset=True, exclude={"resume"})
        update_data: dict[str, Any] = {}

        for field in (
            "company_name",
            "job_title",
            "experience_level",
            "employment_type",
            "description",
            "location",
            "status",
        ):
            if field in data_dict:
                update_data[field] = data_dict[field]

        for json_field in ("required_skills", "preferred_skills"):
            if json_field in data_dict:
                val = data_dict[json_field]
                update_data[json_field] = Json(val if val is not None else [])

        return update_data

    def _pydantic_to_prisma(self, job_application_data: JobApplication) -> dict:
        data_dict = job_application_data.model_dump(mode="json", exclude={'id', 'user_id', 'resume_id', 'created_at', 'updated_at', 'resume'})

        def wrap_json(value: Any) -> Any:
            if value is None:
                return Json([])
            return Json(value)

        prisma_data: dict[str, Any] = {
            "company_name": data_dict.get("company_name") or "Empresa não informada",
            "job_title": data_dict.get("job_title") or "Titulo não informado",
            "experience_level": data_dict.get("experience_level"),
            "employment_type": data_dict.get("employment_type"),
            "description": data_dict.get("description"),
            "location": data_dict.get("location"),
            "required_skills": wrap_json(data_dict.get("required_skills")),
            "preferred_skills": wrap_json(data_dict.get("preferred_skills")),
            "status": data_dict.get("status") or ApplicationStatus.DRAFT.value,
        }
        return prisma_data

    def _prisma_to_pydantic(
        self, job_application_record: Any, ai_insights: Optional[AIInsights] = None
    ) -> JobApplication:
        resume_obj = None
        if hasattr(job_application_record, 'resume') and job_application_record.resume is not None:
            resume_obj = ResumeSchema(
                id=job_application_record.resume.id,
                user_id=getattr(job_application_record.resume, 'user_id', None),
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
            try:
                req_skills = json.loads(req_skills.json())
            except Exception:
                req_skills = []

        if isinstance(pref_skills, Json):
            try:
                pref_skills = json.loads(pref_skills.json())
            except Exception:
                pref_skills = []

        raw_status = job_application_record.status
        try:
            parsed_status = ApplicationStatus(raw_status) if raw_status else ApplicationStatus.DRAFT
        except ValueError:
            parsed_status = ApplicationStatus.DRAFT

        return JobApplication(
            id=job_application_record.id,
            resume_id=job_application_record.resume_id,
            user_id=job_application_record.user_id,
            company_name=job_application_record.company_name,
            job_title=job_application_record.job_title,
            required_skills=req_skills or [],
            preferred_skills=pref_skills or [],
            experience_level=job_application_record.experience_level,
            location=job_application_record.location,
            employment_type=job_application_record.employment_type,
            description=job_application_record.description,
            status=parsed_status,
            created_at=job_application_record.created_at,
            updated_at=job_application_record.updated_at,
            resume=resume_obj,
            ai_insights=ai_insights,
        )