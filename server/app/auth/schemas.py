from pydantic import BaseModel, EmailStr

class AuthUserSchema(BaseModel):
    email: EmailStr
    password: str

class AuthResponseSchema(BaseModel):
    message: str = "Authentication successful"

class RefreshResponseSchema(BaseModel):
    message: str = "Token refreshed successfully"

class LogoutResponseSchema(BaseModel):
    message: str = "Logged out successfully"