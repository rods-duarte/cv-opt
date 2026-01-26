import os
import json
from google import genai
from google.genai import types
from fastapi import HTTPException, status, UploadFile
from app.auth.security import AuthenticatedUser
from app.resumes.service import ResumesService
from app.resumes.repository import ResumesRepository
from app.job_applications.repository import JobApplicationsRepository
import asyncio
import logging

from app.job_applications.model import JobApplication

client = genai.Client()

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')

MODEL = "gemini-2.5-flash"

class JobApplicationsService:
    def __init__(self, job_applications_repository: JobApplicationsRepository, resumes_repository: ResumesRepository, resumes_service: ResumesService):
        self.resumes_repository = resumes_repository
        self.job_applications_repository = job_applications_repository
        self.resumes_service = resumes_service
        self.client = client
        self.model = MODEL

    async def extract_job_data_with_ai(self, job_description: str) -> dict:
        prompt = f"""
        Analise o texto da vaga a seguir e retorne um JSON estritamente no formato solicitado.
        Extraia as seguintes chaves: 'company_name', 'job_title', 'required_skills', 'preferred_skills', 'experience_level', 'location', 'employment_type', 'description'.

        REGRAS DE FORMATAÇÃO:
        1.  'required_skills': Lista de habilidades técnicas ou comportamentais explicitamente obrigatórias.
        2.  'preferred_skills': Lista de habilidades "desejáveis", "diferenciais" ou "nice to have".
        3.  'experience_level': Deve ser um dos seguintes: "Estágio", "Júnior", "Pleno", "Sênior", "Especialista" ou "Não especificado".
        4.  'location': Deve ser um objeto com as chaves 'type' (use "Remote", "Hybrid" ou "Onsite"), 'city' (string) e 'state' (string, sigla com 2 letras). Se não for especificado, use 'type': 'Não especificado'.
        5.  'employment_type': Deve ser um dos seguintes: "Período Integral", "Meio Período", "Contrato", "PJ" ou "Não especificado".
        6.  'description': Resuma a descrição da vaga em até 300 caracteres. Se não for especificado, use uma string vazia.
        7.  Se qualquer campo (exceto 'location.type') não for encontrado no texto, seu valor deve ser `null`.

        Texto da vaga: {job_description}
        """

        config = types.GenerateContentConfig(
            response_mime_type="application/json",
            response_schema={
                "type": "object",
                "properties": {
                    "company_name": {"type": "string"},
                    "job_title": {"type": "string"},
                    "required_skills": {
                        "type": "array",
                        "items": {"type": "string"}
                    },
                    "preferred_skills": {
                        "type": "array",
                        "items": {"type": "string"}
                    },
                    "experience_level": {"type": "string", "nullable": True},
                    "location": {"type": "string", "nullable": True},
                    "employment_type": {"type": "string", "nullable": True},
                    "description": {"type": "string", "nullable": True}
                },
                "required": ["company_name", "job_title", "required_skills"]
            }
        )

        try:
            response = await asyncio.to_thread(client.models.generate_content,
                model=MODEL,
                contents=prompt,
                config=config
            )
            data = json.loads(response.text)
            return data
        except json.JSONDecodeError as json_err:
            print("JSON decoding error:", json_err)
            print("Raw text from AI:", response.text)
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Bad response format from AI service."
            )
        except Exception as e:
            print(f"Error during AI processing: {e}")
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail=f"AI service is currently unavailable. Please try again later.\n Error: {e}"
            )

    async def create_new_application(self, current_user: AuthenticatedUser, job_description: str, resume_file: UploadFile):
        resume_text = self.resumes_service.extract_text_from_pdf(resume_file.file)
        resume_data = await self.resumes_service.extract_resume_data_with_ai(resume_text)
        job_data_dict = await self.extract_job_data_with_ai(job_description)
        optimize_resume = await self.resumes_service.improve_resume_with_ai(resume_data, job_data_dict)

        print("Optimized Resume Data:", optimize_resume)

        new_resume = await self.resumes_repository.create_resume(user_id=current_user.id, resume_data=optimize_resume)

        if (not new_resume):
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to save the optimized resume."
            )
        
        logging.info(f"New resume created with ID: {new_resume.id} for user ID: {current_user.id}")
        
        job_application_object = JobApplication.model_validate(job_data_dict)

        logging.info(f"Creating job application for user ID: {current_user.id} with job title: {job_application_object.job_title}")
        logging.info(f"Job Application Data: {job_application_object.model_dump(mode='json')}")
        
        new_application = await self.job_applications_repository.create_job_application(
            user_id=current_user.id,
            job_data=job_application_object,
            resume_id=new_resume.id
        )

        if (not new_application):
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to save the job application."
            )
        
        return {
            "message": "Job application created successfully",
            "original_job_application": job_data_dict,
            "job_application": new_application.model_dump(mode="json"),
            "original_resume": resume_data.model_dump(mode="json"),
            "optimized_resume": new_resume.model_dump(mode="json")
        }

