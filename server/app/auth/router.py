from fastapi import APIRouter, HTTPException, Request, status
from fastapi.responses import RedirectResponse, Response
import os

from app.auth.security import get_current_user_dependency
from app.auth.schemas import AuthUserSchema, AuthResponseSchema, LogoutResponseSchema, RefreshResponseSchema
from app.dependencies import users_service_dependency, auth_service_dependency
from app.utils import verify_string

router = APIRouter(
    prefix="/auth", 
    tags=["auth"]
)

COOKIE_SECURE = os.getenv("COOKIE_SECURE", "false").lower() == "true"
_raw_samesite = os.getenv("COOKIE_SAMESITE", "lax").lower()
COOKIE_SAMESITE = _raw_samesite if _raw_samesite in ("lax", "strict", "none") else "lax"


def _set_auth_cookies(response: Response, access_token: str, refresh_token: str | None = None) -> None:
    response.set_cookie(
        key="access_token",
        value=access_token,
        httponly=True,
        secure=COOKIE_SECURE,
        samesite=COOKIE_SAMESITE,
        path="/",
        max_age=15 * 60,  # 15 minutes
    )
    if refresh_token is not None:
        response.set_cookie(
            key="refresh_token",
            value=refresh_token,
            httponly=True,
            secure=COOKIE_SECURE,
            samesite=COOKIE_SAMESITE,
            path="/",
            max_age=30 * 24 * 60 * 60,  # 30 days
        )


@router.post("/token", response_model=AuthResponseSchema, status_code=status.HTTP_200_OK)
async def get_access_token(auth_data: AuthUserSchema, user_service: users_service_dependency, auth_service: auth_service_dependency, response: Response):
    user = await user_service.get_user_by_email(auth_data.email)
    
    if not user or not user.password_hash or not verify_string(auth_data.password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password")
    
    access_token = auth_service.create_access_token(user.id, user.email)
    refresh_token = auth_service.create_refresh_token(user.id)

    _set_auth_cookies(response, access_token, refresh_token)

    return AuthResponseSchema()

@router.post("/refresh", status_code=status.HTTP_200_OK)
async def refresh_token(request: Request, response: Response, auth_service: auth_service_dependency, user_service: users_service_dependency):
    refresh_token = request.cookies.get("refresh_token")

    if not refresh_token:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Refresh token missing")
    
    payload = auth_service.verify_jwt_token(refresh_token, expected_type="refresh")

    if not payload:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid or expired refresh token")
    
    user_id = payload.get("user_id")
    if user_id is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid refresh token payload")

    user = await user_service.get_user_by_id(int(user_id))

    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found")
    
    new_access_token = auth_service.create_access_token(user.id, user.email)
    new_refresh_token = auth_service.create_refresh_token(user.id)

    _set_auth_cookies(response, new_access_token, new_refresh_token)

    return RefreshResponseSchema()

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
    token = auth_service.create_access_token(user_to_authenticate.id, user_to_authenticate.email)

    response = RedirectResponse(url="http://localhost:3000/", status_code=status.HTTP_302_FOUND)
    response.set_cookie(
        key="access_token",
        value=token,
        httponly=True,
        samesite="lax",
    )
    return response

@router.get("/me")
async def get_me(current_user: get_current_user_dependency):
    return current_user

@router.post("/logout", status_code=status.HTTP_200_OK)
async def logout(response: Response):
    response.delete_cookie(key="access_token", httponly=True, secure=COOKIE_SECURE, samesite=COOKIE_SAMESITE, path="/")
    response.delete_cookie(key="refresh_token", httponly=True, secure=COOKIE_SECURE, samesite=COOKIE_SAMESITE, path="/")
    return LogoutResponseSchema()