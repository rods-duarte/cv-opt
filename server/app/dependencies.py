import os
from fastapi import Depends, Header, HTTPException, status
from prisma import Client
from typing import Annotated

from app.db_config import prisma as prisma_client
from app.users.repository import UsersRepository
from app.users.service import UsersService
from app.auth.service import AuthService
from app.auth.security import AuthenticatedUser, get_current_user
from app.resumes.repository import ResumesRepository
from app.job_applications.repository import JobApplicationsRepository
from app.job_applications.service import JobApplicationsService
from app.resumes.service import ResumesService
from app.profiles.repository import ProfilesRepository
from app.profiles.service import ProfilesService


def get_prisma_client():
    return prisma_client


def get_users_repository(prisma: Client = Depends(get_prisma_client)):
    return UsersRepository(prisma)


def get_job_applications_repository(prisma: Client = Depends(get_prisma_client)):
    return JobApplicationsRepository(prisma)


def get_resumes_repository(prisma: Client = Depends(get_prisma_client)):
    return ResumesRepository(prisma)


def get_users_service(user_repository: UsersRepository = Depends(get_users_repository)):
    return UsersService(user_repository)


def get_resumes_service(resumes_repository: ResumesRepository = Depends(get_resumes_repository)):
    return ResumesService(resumes_repository)


def get_profiles_repository(prisma: Client = Depends(get_prisma_client)):
    return ProfilesRepository(prisma)


def get_profiles_service(profiles_repository: ProfilesRepository = Depends(get_profiles_repository)):
    return ProfilesService(profiles_repository)


def get_job_applications_service(
    resumes_repository: ResumesRepository = Depends(get_resumes_repository),
    job_applications_repository: JobApplicationsRepository = Depends(get_job_applications_repository),
    resumes_service: ResumesService = Depends(get_resumes_service),
):
    return JobApplicationsService(
        job_applications_repository=job_applications_repository,
        resumes_repository=resumes_repository,
        resumes_service=resumes_service,
    )


def get_server_gemini_api_key() -> str | None:
    key = os.getenv("GOOGLE_API_KEY") or os.getenv("GEMINI_API_KEY")
    return key.strip() if key and key.strip() else None


def is_owner_email(email: str) -> bool:
    owner_emails = {
        e.strip().lower()
        for e in os.getenv("OWNER_EMAILS", "").split(",")
        if e.strip()
    }
    return email.strip().lower() in owner_emails


def get_gemini_api_key(
    current_user: AuthenticatedUser = Depends(get_current_user),
    x_gemini_api_key: str | None = Header(default=None, alias="X-Gemini-Api-Key"),
) -> str:
    if x_gemini_api_key and x_gemini_api_key.strip():
        return x_gemini_api_key.strip()

    if is_owner_email(current_user.email):
        server_key = get_server_gemini_api_key()
        if server_key:
            return server_key

    # Return 400 (never 401) so the frontend axios interceptor does not treat this as an expired auth session
    raise HTTPException(
        status_code=status.HTTP_400_BAD_REQUEST,
        detail="Chave da API Gemini não configurada. Adicione sua chave em Configurações para continuar.",
    )


def get_auth_service():
    return AuthService()


# user
users_repository_dependency = Annotated[UsersRepository, Depends(get_users_repository)]
users_service_dependency = Annotated[UsersService, Depends(get_users_service)]
auth_service_dependency = Annotated[AuthService, Depends(get_auth_service)]
# resume
resumes_repository_dependency = Annotated[ResumesRepository, Depends(get_resumes_repository)]
resumes_service_dependency = Annotated[ResumesService, Depends(get_resumes_service)]
# job application
job_applications_repository_dependency = Annotated[JobApplicationsRepository, Depends(get_job_applications_repository)]
job_applications_service_dependency = Annotated[JobApplicationsService, Depends(get_job_applications_service)]
# profile
profiles_repository_dependency = Annotated[ProfilesRepository, Depends(get_profiles_repository)]
profiles_service_dependency = Annotated[ProfilesService, Depends(get_profiles_service)]
# ai
gemini_api_key_dependency = Annotated[str, Depends(get_gemini_api_key)]