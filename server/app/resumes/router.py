from typing import Literal
from fastapi import APIRouter, HTTPException, Query, status
from fastapi.responses import HTMLResponse, Response

from app.auth.security import get_current_user_dependency
from app.dependencies import resumes_service_dependency

router = APIRouter(
    prefix="/resumes",
    tags=["resumes"],
)


@router.get("/{resume_id}/download")
async def download_resume(
    resume_id: int,
    current_user: get_current_user_dependency,
    resumes_service: resumes_service_dependency,
    format: Literal["docx", "html"] = Query(default="docx"),
):
    result = await resumes_service.get_resume_with_job_context(resume_id)
    if not result:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Resume not found.",
        )

    resume, company_name, job_title = result

    if resume.user_id is not None and resume.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to access this resume.",
        )

    base_filename = resumes_service.build_resume_filename(
        name=resume.name,
        company_name=company_name,
        job_title=job_title,
    )

    if format == "html":
        html_content = resumes_service.generate_resume_html(
            resume, document_title=base_filename
        )
        return HTMLResponse(content=html_content)

    docx_bytes = resumes_service.generate_resume_docx(resume)
    filename = f"{base_filename}.docx"
    return Response(
        content=docx_bytes,
        media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )
