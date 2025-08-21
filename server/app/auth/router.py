from fastapi import APIRouter, HTTPException, Request, status
from fastapi.responses import RedirectResponse, Response
import os

from app.dependencies import users_service_dependency, auth_service_dependency
from app.utils import verify_string
from .schemas import AuthUserSchema, AuthResponseSchema

router = APIRouter(
    prefix="/auth", 
    tags=["auth"]
)

@router.post("/token", response_model=AuthResponseSchema, status_code=status.HTTP_200_OK)
async def get_access_token(auth_data: AuthUserSchema, user_service: users_service_dependency, auth_service: auth_service_dependency, response: Response):
    user = await user_service.get_user_by_email(auth_data.email)
    
    if not user or not verify_string(auth_data.password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password")
    
    token = auth_service.create_jwt_token(user.id, user.email)

    #TODO: validar se isso funciona
    response.set_cookie(key="access_token", value=token, httponly=True, max_age=86400)

    return AuthResponseSchema(access_token=token)
    

@router.get("/google", status_code=status.HTTP_302_FOUND)
async def signin_google():
    CLIENT_ID = os.getenv("GOOGLE_CLIENT_ID")
    auth_url = f"https://accounts.google.com/o/oauth2/auth?client_id={CLIENT_ID}&redirect_uri=http://localhost:8000/auth/google/callback&response_type=code&scope=email"
    return RedirectResponse(auth_url)

@router.get("/google/callback", status_code=status.HTTP_302_FOUND)
async def google_callback(request: Request, user_service: users_service_dependency, auth_service: auth_service_dependency):
    code = request.query_params.get("code")
    if not code:
        raise HTTPException(status_code=400, detail="No code provided")

    access_token = await auth_service.get_google_token(code) 

    if not access_token:
        raise HTTPException(status_code=400, detail="Failed to obtain access token")
        
    user_info = await auth_service.get_google_user_info(access_token)
    user_email = user_info.get("email")

    if not user_email:
        raise HTTPException(status_code=400, detail="Failed to retrieve user email")
    
    user_to_authenticate = await user_service.get_or_create_user(email=user_email, provider="GOOGLE")

    token = auth_service.create_jwt_token(user_to_authenticate.id, user_to_authenticate.email)
    response = RedirectResponse(url="http://localhost:3000")
    response.set_cookie(key="access_token", value=token, httponly=True, max_age=86400)
    return response
