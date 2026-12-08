import re
from typing import Literal
from fastapi import APIRouter, HTTPException, Query, status
from fastapi.responses import HTMLResponse, Response

from app.auth.security import get_current_user_dependency
from app.dependencies import resumes_service_dependency

router = APIRouter(
    prefix="/resumes",
    tags=["resumes"],
)


def _slugify_filename(name: str) -> str:
    cleaned = re.sub(r"[^a-zA-Z0-9_-]+", "_", (name or "curriculo").strip())
    return cleaned.strip("_").lower() or "curriculo"


@router.get("/{resume_id}/download")
async def download_resume(
    resume_id: int,
    current_user: get_current_user_dependency,
    resumes_service: resumes_service_dependency,
    format: Literal["docx", "html"] = Query(default="docx"),
):
    resume = await resumes_service.get_resume_by_id(resume_id)
    if not resume:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Resume not found.",
        )

    if resume.user_id is not None and resume.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to access this resume.",
        )

    if format == "html":
        html_content = resumes_service.generate_resume_html(resume)
        return HTMLResponse(content=html_content)

    docx_bytes = resumes_service.generate_resume_docx(resume)
    filename = f"curriculo_{_slugify_filename(resume.name)}.docx"
    return Response(
        content=docx_bytes,
        media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )
