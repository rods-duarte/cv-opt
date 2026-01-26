from fastapi import APIRouter

router = APIRouter(
    prefix="/resumes",
    tags=["resumes"]
)

@router.post("/download")
async def download_resume(resume_id: int):
    return {"message": "Resume download endpoint"}