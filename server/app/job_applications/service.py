import logging
from typing import Optional
from app.auth.security import AuthenticatedUser
from app.resumes.service import ResumesService
from app.resumes.repository import ResumesRepository
from app.agents.job_extractor import extract_job_data
from app.job_applications.repository import JobApplicationsRepository
from app.profiles.schemas import ProfileSchema
from app.exceptions import DatabaseOperationError
from app.job_applications.schemas import AIInsights, JobApplication, UpdateJobApplication

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')


class JobApplicationsService:
    def __init__(self, job_applications_repository: JobApplicationsRepository, resumes_repository: ResumesRepository, resumes_service: ResumesService):
        self.resumes_repository = resumes_repository
        self.job_applications_repository = job_applications_repository
        self.resumes_service = resumes_service

    async def get_applications_by_user_id(self, user_id: int):
        applications = await self.job_applications_repository.get_applications_by_user_id(user_id)
        return applications
    
    async def get_application_by_id_and_user(self, application_id: int, user_id: int):
        application = await self.job_applications_repository.get_application_by_id_and_user(application_id, user_id)
        return application

    async def update_application(self, application_id: int, user_id: int, job_application_data: UpdateJobApplication):
        existing_application = await self.job_applications_repository.get_application_by_id_and_user(application_id, user_id)
        if not existing_application:
            return None

        if job_application_data.resume is not None and existing_application.resume_id is not None:
            await self.resumes_repository.update_resume(existing_application.resume_id, job_application_data.resume)

        updated_application = await self.job_applications_repository.update_application(application_id, user_id, job_application_data)
        return updated_application

    async def delete_application(self, application_id: int, user_id: int) -> bool:
        return await self.job_applications_repository.delete_application(application_id, user_id)

    async def extract_job_data_with_ai(
        self, job_description: str, api_key: Optional[str] = None
    ):
        return await extract_job_data(job_description, api_key=api_key)

    async def create_new_application(
        self,
        current_user: AuthenticatedUser,
        job_description: str,
        profile_data: ProfileSchema,
        api_key: Optional[str] = None,
    ):
        logging.info("Starting job application creation process for user: %s", current_user.id)
        extracted_job, extractor_meta = await self.extract_job_data_with_ai(
            job_description, api_key=api_key
        )
        job_data_dict = extracted_job.model_dump()

        tailor_result = await self.resumes_service.improve_resume_with_ai(
            profile_data=profile_data,
            job_data=job_data_dict,
            raw_job_description=job_description,
            language=extracted_job.language,
            api_key=api_key,
        )
        optimize_resume = tailor_result.resume

        if not optimize_resume.name:
            optimize_resume.name = profile_data.name
        if not optimize_resume.email:
            optimize_resume.email = profile_data.email

        new_resume = await self.resumes_repository.create_resume(user_id=current_user.id, resume_data=optimize_resume)

        if not new_resume or new_resume.id is None:
            raise DatabaseOperationError("Failed to save the optimized resume to the database.")

        logging.info("New resume created with ID: %s for user ID: %s", new_resume.id, current_user.id)

        job_application_object = JobApplication.model_validate(job_data_dict)

        new_application = await self.job_applications_repository.create_job_application(
            user_id=current_user.id,
            job_data=job_application_object,
            resume_id=new_resume.id
        )

        if not new_application or new_application.id is None:
            raise DatabaseOperationError("Failed to save the job application to the database.")

        insights_payload = {
            "match_score": tailor_result.match_score,
            "matched_skills": tailor_result.matched_skills,
            "missing_skills": tailor_result.missing_skills,
            "tailoring_notes": tailor_result.tailoring_notes,
            "usage": {
                "extractor": extractor_meta.get("usage", {}),
                "tailor": tailor_result.usage,
            },
        }
        await self.job_applications_repository.log_ia_interaction(
            user_id=current_user.id,
            application_id=new_application.id,
            resume_id=new_resume.id,
            prompt=tailor_result.prompt,
            response_payload=insights_payload,
            model_used=tailor_result.model_used,
        )

        new_application.ai_insights = AIInsights(
            match_score=tailor_result.match_score,
            matched_skills=tailor_result.matched_skills,
            missing_skills=tailor_result.missing_skills,
            tailoring_notes=tailor_result.tailoring_notes,
            usage=insights_payload["usage"],
            model_used=tailor_result.model_used,
        )

        return {
            "message": "Job application created successfully",
            "original_job_application": job_data_dict,
            "job_application": new_application.model_dump(mode="json"),
            "profile": profile_data.model_dump(mode="json"),
            "optimized_resume": new_resume.model_dump(mode="json"),
            "ai_insights": new_application.ai_insights.model_dump(mode="json"),
        }

    async def reoptimize_application(
        self,
        current_user: AuthenticatedUser,
        application_id: int,
        profile_data: ProfileSchema,
        instructions: Optional[str] = None,
        language: Optional[str] = None,
        api_key: Optional[str] = None,
    ):
        existing = await self.job_applications_repository.get_application_by_id_and_user(
            application_id, current_user.id
        )
        if not existing or existing.resume_id is None:
            return None

        job_data = {
            "company_name": existing.company_name,
            "job_title": existing.job_title,
            "required_skills": existing.required_skills or [],
            "preferred_skills": existing.preferred_skills or [],
            "experience_level": existing.experience_level,
            "employment_type": existing.employment_type,
            "location": existing.location,
            "description": existing.description or "",
        }

        tailor_result = await self.resumes_service.improve_resume_with_ai(
            profile_data=profile_data,
            job_data=job_data,
            raw_job_description=existing.description,
            user_instructions=instructions,
            language=language,
            api_key=api_key,
        )

        updated_resume = await self.resumes_repository.update_resume(
            existing.resume_id, tailor_result.resume
        )
        if not updated_resume:
            raise DatabaseOperationError("Failed to update the optimized resume.")

        insights_payload = {
            "match_score": tailor_result.match_score,
            "matched_skills": tailor_result.matched_skills,
            "missing_skills": tailor_result.missing_skills,
            "tailoring_notes": tailor_result.tailoring_notes,
            "usage": {"tailor": tailor_result.usage},
        }
        await self.job_applications_repository.log_ia_interaction(
            user_id=current_user.id,
            application_id=application_id,
            resume_id=existing.resume_id,
            prompt=tailor_result.prompt,
            response_payload=insights_payload,
            model_used=tailor_result.model_used,
        )

        return await self.job_applications_repository.get_application_by_id_and_user(
            application_id, current_user.id
        )

