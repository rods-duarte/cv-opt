from typing import Optional
from fastapi import APIRouter, Body, status, HTTPException
from app.auth.security import get_current_user_dependency
from app.dependencies import (
    gemini_api_key_dependency,
    job_applications_service_dependency,
    profiles_service_dependency,
)
from app.job_applications.schemas import (
    CreateJobApplicationRequest,
    ReoptimizeJobApplicationRequest,
    UpdateJobApplication,
)

router = APIRouter(
    prefix="/job-applications",
    tags=["job-applications"]
)

@router.get("/")
async def get_job_applications(current_user: get_current_user_dependency, job_application_service: job_applications_service_dependency):
    try:
        applications = await job_application_service.get_applications_by_user_id(current_user.id)
        return applications
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))
    
@router.get("/{application_id}")
async def get_job_application(current_user: get_current_user_dependency, job_application_service: job_applications_service_dependency, application_id: int):
    try:
        application = await job_application_service.get_application_by_id_and_user(application_id, current_user.id)
        if application is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job application not found.")
        return application
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))

@router.post("/")
async def create_job_application(
    current_user: get_current_user_dependency,
    job_application_service: job_applications_service_dependency,
    profile_service: profiles_service_dependency,
    gemini_api_key: gemini_api_key_dependency,
    payload: CreateJobApplicationRequest,
):
    user_profile = await profile_service.get_profile_by_user_id(current_user.id)
    if user_profile is None:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Profile not found. Please create a profile before applying for a job.")
        
    response_data = await job_application_service.create_new_application(
        current_user,
        payload.job_description,
        user_profile,
        api_key=gemini_api_key,
    )
    
    return response_data

@router.patch("/{application_id}")
async def update_job_application(current_user: get_current_user_dependency, job_application_service: job_applications_service_dependency, application_id: int, application_data: UpdateJobApplication):
    try:
        updated_application = await job_application_service.update_application(application_id, current_user.id, application_data)
        if updated_application is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job application not found.")
        return updated_application
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))

@router.post("/{application_id}/reoptimize")
async def reoptimize_job_application(
    current_user: get_current_user_dependency,
    job_application_service: job_applications_service_dependency,
    profile_service: profiles_service_dependency,
    gemini_api_key: gemini_api_key_dependency,
    application_id: int,
    payload: Optional[ReoptimizeJobApplicationRequest] = Body(default=None),
):
    user_profile = await profile_service.get_profile_by_user_id(current_user.id)
    if user_profile is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Profile not found. Please create a profile before re-optimizing.",
        )

    updated = await job_application_service.reoptimize_application(
        current_user=current_user,
        application_id=application_id,
        profile_data=user_profile,
        instructions=payload.instructions if payload else None,
        language=payload.language if payload else None,
        api_key=gemini_api_key,
    )
    if updated is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job application not found.")
    return updated

@router.delete("/{application_id}")
async def delete_job_application(
    current_user: get_current_user_dependency,
    job_application_service: job_applications_service_dependency,
    application_id: int,
):
    try:
        deleted = await job_application_service.delete_application(application_id, current_user.id)
        if not deleted:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job application not found.")
        return {"message": "Job application deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))