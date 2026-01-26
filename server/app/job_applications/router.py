from typing import Annotated
from fastapi import APIRouter, status, HTTPException, Form, UploadFile, File, Depends
from app.auth.security import get_current_user_dependency
from app.dependencies import job_applications_service_dependency
import traceback

router = APIRouter(
    prefix="/job-applications",
    tags=["job-applications"]
)

@router.post("/")
async def create_job_application(current_user: get_current_user_dependency, job_application_service: job_applications_service_dependency, job_description: Annotated[str, Form()], cv_file: UploadFile = File(...)):
    try:
        if cv_file.content_type != "application/pdf":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid file type. Only PDF files are accepted."
            )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Error processing the uploaded file."
        )

    try:
        response_data = await job_application_service.create_new_application(current_user, job_description, cv_file)
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error creating job application: {e}",
        )
    
    return response_data
