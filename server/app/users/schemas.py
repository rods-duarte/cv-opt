from pydantic import BaseModel, EmailStr

class CreateUserSchema(BaseModel):
    email: EmailStr
    password: str
    confirm_password: str

class UserResponseSchema(BaseModel):
    id: int
    email: EmailStr
    provider: str