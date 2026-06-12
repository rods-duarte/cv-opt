from typing import Annotated
from fastapi import APIRouter, status, HTTPException, Form
from app.auth.security import get_current_user_dependency
from app.dependencies import job_applications_service_dependency, profiles_service_dependency
import traceback

router = APIRouter(
    prefix="/job-applications",
    tags=["job-applications"]
)

@router.post("/")
async def create_job_application(current_user: get_current_user_dependency, job_application_service: job_applications_service_dependency, profile_service: profiles_service_dependency, job_description: dict): 
    user_profile = await profile_service.get_profile_by_user_id(current_user.id)
    if user_profile is None:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Profile not found. Please create a profile before applying for a job.")
        
    response_data = await job_application_service.create_new_application(current_user, job_description, user_profile)
    
    return response_data
