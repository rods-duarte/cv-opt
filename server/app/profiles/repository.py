from typing import Any, Dict

from app.profiles.schemas import ProfileSchema
from prisma import Client, Json


class ProfilesRepository:
    def __init__(self, prisma: Client):
        self.prisma = prisma
    
    async def get_profile_by_id(self, profile_id: int):
        profile = await self.prisma.userprofile.find_unique(where={"id": profile_id})
        return self._prisma_to_pydantic(profile) if profile else None
    
    async def get_profile_by_user_id(self, user_id: int):
        profile = await self.prisma.userprofile.find_unique(where={"user_id": user_id})
        return self._prisma_to_pydantic(profile) if profile else None
    
    async def create_or_update_profile(self, user_id: int, data: ProfileSchema):
        data_to_save = self._pydantic_to_prisma(data)

        create_data = data_to_save.copy()
        create_data["user_id"] = user_id

        profile_record = await self.prisma.userprofile.upsert(
            where={"user_id": user_id},
            data={
            "create": create_data,
            "update": data_to_save
            }
        )

        return self._prisma_to_pydantic(profile_record)

    def _pydantic_to_prisma(self, profile_data: ProfileSchema) -> Dict[str, Any]:
        db_data = profile_data.model_dump(exclude_unset=True)
        
        json_fields = ["skills", "experience", "education", "projects", "courses"]

        for field in json_fields:
            if field in db_data and db_data[field] is not None:
                db_data[field] = Json(db_data[field])
        
        return db_data
    
    def _prisma_to_pydantic(self, profile_record) -> ProfileSchema:
        return ProfileSchema(
            name=profile_record.name,
            email=profile_record.email,
            phone=profile_record.phone,
            summary=profile_record.summary,
            github=profile_record.github,
            location=profile_record.location,
            skills=profile_record.skills or [],
            experience=profile_record.experience or [],
            education=profile_record.education or [],
            projects=profile_record.projects or [],
            courses=profile_record.courses or []
        )