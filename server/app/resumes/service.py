import os
import io
import json
import PyPDF2
import asyncio
from google import genai
from google.genai import types
from fastapi import HTTPException, status
from .model import Resume
from docxtpl import DocxTemplate

template_path = os.path.join(os.path.dirname(__file__), 'templates', 'resume_template.docx')
client = genai.Client()
generate_resume_config = types.GenerateContentConfig(
        response_mime_type="application/json",
        response_schema={
            "type": "object",
            "properties": {
                "name": {"type": "string"},
                "email": {"type": "string"},
                "phone": {"type": "string"},
                "location": {"type": "string"},
                "github": {"type": "string"},
                "skills": {
                    "type": "array",
                    "items": {"type": "object", "properties": {
                        "category": {"type": "string"},
                        "list": {"type": "array", "items": {"type": "string"}}
                    }}
                },
                "experience": {
                    "type": "array",
                    "items": {"type": "object", "properties": {
                        "title": {"type": "string"},
                        "company": {"type": "string"},
                        "location": {"type": "string"},
                        "period": {"type": "string"},
                        "description": {"type": "string"}
                    }}
                },
                "projects": {
                    "type": "array",
                    "items": {"type": "object", "properties": {
                        "name": {"type": "string"},
                        "description": {"type": "string"},
                        "technologies": {"type": "string"},
                        "front_url": {"type": "string"},
                        "back_url": {"type": "string"}
                    }}
                },
                "courses": {
                    "type": "array",
                    "items": {"type": "object", "properties": {
                        "name": {"type": "string"},
                        "institution": {"type": "string"},
                        "period": {"type": "string"},
                        "description": {"type": "string"}
                    }}
                },
                "education": {
                    "type": "array",
                    "items": {"type": "object", "properties": {
                        "degree": {"type": "string"},
                        "institution": {"type": "string"},
                        "period": {"type": "string"},
                        "description": {"type": "string"}
                    }}
                }
            },
            "required": ["name", "email", "phone", "skills", "experience", "location", "projects", "courses", "education"]
        }
    )
MODEL = "gemini-2.5-flash"

class ResumesService:
    def __init__(self, resumes_repository):
        self.resumes_repository = resumes_repository
        self.client = client
        self.model = MODEL
        self.generate_resume_config = generate_resume_config
        self.template_path = template_path
    
    async def extract_resume_data_with_ai(self, resume_text: str) -> Resume:
        prompt = f"""
        Analise o texto do currículo a seguir e retorne um JSON com as seguintes chaves: 
        'name', 'email', 'phone', 'skills', 'experience', 'location', 'projects', 'courses', 'education'. 
        Use o seguinte formato: {{
            'name': '...', 
            'email': '...', 
            'phone': '...', 
            'summary': '...',
            'github': '...',
            'skills': [{{
                'category': 'skill category',
                'list': ['skill1', 'skill2', ...]
            }} ...], 
            'experience': [{{
                'title': 'job title',
                'company': 'company name',
                'location': 'city, state',
                'period': 'start date - end date',
                'description': 'job description'
            }}, ...], 
            'location': '...', 
            'projects': [{{
                'name': 'project name',
                'description': 'project description',
                'technologies': 'tech1, tech2, ...',
                'front_url': 'front-end url',
                'back_url': 'back-end url'
            }}, ...], 
            'courses': [{{
                'name': 'course name',
                'institution': 'institution name',
                'period': 'start date - end date',
                'description': 'course description'
            }}, ...], 
            'education': [{{
                'degree': 'degree name',
                'institution': 'institution name',
                'period': 'start date - end date',
                'description': 'education description'
            }}, ...]}}. 
            Texto do currículo: {resume_text}"""

        try:
            response = await asyncio.to_thread(self.client.models.generate_content,
                model=self.model,
                contents=prompt,
                config=self.generate_resume_config
            ) 
            data = json.loads(response.text)
            return Resume.model_validate(data)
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

    def extract_text_from_pdf(self, file_bytes) -> str:
        pdf_reader = PyPDF2.PdfReader(file_bytes)
        text = ""
        for page in pdf_reader.pages:
            text += page.extract_text() or ""
        return text

    async def improve_resume_with_ai(self, resume_data: Resume, job_data: dict) -> Resume:
        prompt = f"Melhore o seguinte currículo para se alinhar melhor com a descrição do trabalho fornecida. Mantenha todas as informações originais, mas reformule e destaque as habilidades e experiências relevantes, utilize palavras chaves para maximizar as chances desse curriculo ser visto. Currículo: {resume_data.model_dump_json()}. Descrição do trabalho: {json.dumps(job_data)}. Retorne o currículo melhorado no mesmo formato JSON."

        try:
            response = await asyncio.to_thread(self.client.models.generate_content,
                model=self.model,
                contents=prompt,
                config=self.generate_resume_config
            )
            data = json.loads(response.text)
            return Resume.model_validate(data)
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

    def generate_resume_file(self, resume_data: Resume):
        doc = DocxTemplate(self.template_path)
        context = resume_data.model_dump()
        doc.render(context)

        file_stream = io.BytesIO()
        doc.save(file_stream)

        return file_stream.getvalue()