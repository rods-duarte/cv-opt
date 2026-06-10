import json
from prisma import Client
from .schemas import JobApplication

class JobApplicationsRepository:
    def __init__(self, prisma: Client):
        self.prisma = prisma
    
    async def create_job_application(self, user_id: int, job_data: JobApplication, resume_id: int) -> JobApplication:
        data_to_save = self._pydantic_to_prisma(job_data)
        data_to_save['user_id'] = user_id
        data_to_save['resume_id'] = resume_id

        job_application = await self.prisma.jobapplication.create(
            data=data_to_save
        )
        return self._prisma_to_pydantic(job_application)

    def _pydantic_to_prisma(self, job_application_data: JobApplication) -> dict:
        data_dict = job_application_data.model_dump(mode="json", exclude={'id', 'user_id', 'resume_id'})

        def safe_json_dump(value):
            if value is None:
                return None
            return json.dumps(value)

        return {
            "company_name": data_dict.get("company_name"),
            "job_title": data_dict.get("job_title"),
            "experience_level": data_dict.get("experience_level"),
            "employment_type": data_dict.get("employment_type"),
            "description": data_dict.get("description"),
            
            "location": safe_json_dump(data_dict.get("location")), 
            "required_skills": safe_json_dump(data_dict.get("required_skills")), 
            "preferred_skills": safe_json_dump(data_dict.get("preferred_skills")),
        }

    def _prisma_to_pydantic(self, job_application_record: dict) -> JobApplication:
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
                )