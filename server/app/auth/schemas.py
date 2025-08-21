from pydantic import BaseModel, EmailStr

class AuthUserSchema(BaseModel):
    email: EmailStr
    password: str

class AuthResponseSchema(BaseModel):
    access_token: str
    token_type: str = "bearer"