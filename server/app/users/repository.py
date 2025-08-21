from prisma import Client

class UsersRepository:
    def __init__(self, prisma: Client):
        self.prisma = prisma
    
    async def find_user_by_email(self, email: str):
        user = await self.prisma.user.find_unique(where={"email": email})
        return user
    
    async def find_user_by_id(self, user_id: int):
        user = await self.prisma.user.find_unique(where={"id": user_id})
        return user
    
    async def create_user(self, email: str, provider: str, password_hash: str = None):
        user = await self.prisma.user.create(
            data={
                "email": email,
                "provider": provider,
                "password_hash": password_hash
            }
        )
        return user
