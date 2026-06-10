from app.profiles.repository import ProfilesRepository
from app.profiles.schemas import ProfileUpdateSchema


class ProfilesService:
    def __init__(self, profiles_repository: ProfilesRepository):
        self.profiles_repository = profiles_repository

    async def get_profile_by_user_id(self, user_id: int):
        return await self.profiles_repository.get_profile_by_user_id(user_id)
    
    async def update_profile(self, user_id: int, data: ProfileUpdateSchema):
        return await self.profiles_repository.create_or_update_profile(user_id, data)
