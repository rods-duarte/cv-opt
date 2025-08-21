
from app.users.repository import UsersRepository
from app.utils import hash_string

class UsersService:
    def __init__(self, user_repository: UsersRepository):
        self.user_repository = user_repository

    async def get_or_create_user(self, email: str, provider: str, password: str = None):
        user = await self.user_repository.find_user_by_email(email)
        if user:
            return user
        
        provider = provider.upper()
        return await self.user_repository.create_user(email=email, provider=provider, password_hash=password)
    
    async def get_user_by_email(self, email: str):
        return await self.user_repository.find_user_by_email(email)
        
    
    async def get_user_by_id(self, user_id: int):
        return await self.user_repository.find_user_by_id(user_id)
    
    async def create_user(self, email: str, provider: str, password: str):
        provider = provider.upper()
        hashed_password = hash_string(password)
        return await self.user_repository.create_user(email=email, provider=provider, password_hash=hashed_password)