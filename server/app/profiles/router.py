from fastapi import APIRouter, HTTPException, status
from app.auth.security import get_current_user_dependency
from .schemas import ProfileUpdateSchema
from .service import ProfilesService
from app.dependencies import profiles_service_dependency

router = APIRouter(
    prefix="/profile",
    tags=["profile"]
)

@router.get("/me")
async def get_my_profile(current_user: get_current_user_dependency, profile_service: profiles_service_dependency):
    profile = await profile_service.get_profile_by_user_id(current_user.id) 
    return profile

@router.put("/me")
async def update_my_profile(profile_data: ProfileUpdateSchema, current_user: get_current_user_dependency, profile_service: profiles_service_dependency):
    updated_profile = await profile_service.update_profile(current_user.id, profile_data)
    return updated_profile
