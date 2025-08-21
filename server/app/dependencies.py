from fastapi import Depends
from prisma import Client
from typing import Annotated

from app.db_config import prisma as prisma_client
from app.users.repository import UsersRepository
from app.users.service import UsersService
from app.auth.service import AuthService

def get_prisma_client():
    return prisma_client

def get_users_repository(prisma: Client = Depends(get_prisma_client)):
    return UsersRepository(prisma)

def get_users_service(user_repository: UsersRepository = Depends(get_users_repository)):
    return UsersService(user_repository)

def get_auth_service():
    return AuthService()

users_repository_dependency = Annotated[UsersRepository, Depends(get_users_repository)]
users_service_dependency = Annotated[UsersService, Depends(get_users_service)]
auth_service_dependency = Annotated[AuthService, Depends(get_auth_service)]