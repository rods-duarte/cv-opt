import logging
import os
import secrets
from urllib.parse import urlencode
from fastapi import APIRouter, HTTPException, Request, status
from fastapi.responses import RedirectResponse, Response

from app.auth.security import get_current_user_dependency
from app.auth.schemas import AuthUserSchema, AuthResponseSchema, LogoutResponseSchema, RefreshResponseSchema
from app.dependencies import users_service_dependency, auth_service_dependency
from app.utils import verify_string

logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/auth",
    tags=["auth"],
)

_is_prod = os.getenv("ENV", "development").strip().lower() == "production"
_raw_samesite = os.getenv("COOKIE_SAMESITE", "lax").strip().lower()
COOKIE_SAMESITE = _raw_samesite if _raw_samesite in ("lax", "strict", "none") else "lax"
_raw_cookie_secure = os.getenv("COOKIE_SECURE")
COOKIE_SECURE = (
    True
    if COOKIE_SAMESITE == "none"
    else (
        _raw_cookie_secure.strip().lower() == "true"
        if _raw_cookie_secure is not None
        else _is_prod
    )
)
COOKIE_DOMAIN = os.getenv("COOKIE_DOMAIN", "").strip() or None
OAUTH_STATE_COOKIE = "oauth_state"


def _get_frontend_url() -> str:
    return os.getenv("FRONTEND_URL", "http://localhost:3000").rstrip("/")


def _sanitize_redirect_path(path: str | None, fallback: str = "/") -> str:
    if not path or not path.startswith("/") or path.startswith("//"):
        return fallback
    if path.startswith(("/signin", "/signup", "/session-expired")):
        return fallback
    return path


def _set_auth_cookies(response: Response, access_token: str, refresh_token: str | None = None) -> None:
    cookie_kwargs: dict = {
        "httponly": True,
        "secure": COOKIE_SECURE,
        "samesite": COOKIE_SAMESITE,
        "path": "/",
    }
    if COOKIE_DOMAIN:
        cookie_kwargs["domain"] = COOKIE_DOMAIN

    response.set_cookie(
        key="access_token",
        value=access_token,
        max_age=15 * 60,  # 15 minutes
        **cookie_kwargs,
    )
    if refresh_token is not None:
        response.set_cookie(
            key="refresh_token",
            value=refresh_token,
            max_age=30 * 24 * 60 * 60,  # 30 days
            **cookie_kwargs,
        )


def _oauth_error_redirect(error_code: str) -> RedirectResponse:
    frontend_url = _get_frontend_url()
    response = RedirectResponse(
        url=f"{frontend_url}/signin?{urlencode({'error': error_code})}",
        status_code=status.HTTP_302_FOUND,
    )
    response.delete_cookie(
        key=OAUTH_STATE_COOKIE,
        httponly=True,
        secure=COOKIE_SECURE,
        samesite="lax",
        path="/auth/google/callback",
    )
    return response


@router.post("/token", response_model=AuthResponseSchema, status_code=status.HTTP_200_OK)
async def get_access_token(
    auth_data: AuthUserSchema,
    user_service: users_service_dependency,
    auth_service: auth_service_dependency,
    response: Response,
):
    user = await user_service.get_user_by_email(auth_data.email)

    if not user or not user.password_hash or not verify_string(auth_data.password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password")

    access_token = auth_service.create_access_token(user.id, user.email)
    refresh_token = auth_service.create_refresh_token(user.id)

    _set_auth_cookies(response, access_token, refresh_token)

    return AuthResponseSchema()


@router.post("/refresh", status_code=status.HTTP_200_OK)
async def refresh_token(
    request: Request,
    response: Response,
    auth_service: auth_service_dependency,
    user_service: users_service_dependency,
):
    refresh_token_cookie = request.cookies.get("refresh_token")

    if not refresh_token_cookie:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Refresh token missing")

    payload = auth_service.verify_jwt_token(refresh_token_cookie, expected_type="refresh")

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
async def signin_google(
    auth_service: auth_service_dependency,
    redirect: str | None = None,
):
    client_id = os.getenv("GOOGLE_CLIENT_ID")
    client_secret = os.getenv("GOOGLE_CLIENT_SECRET")
    if not client_id or not client_secret:
        logger.error("Google OAuth credentials are not configured")
        return _oauth_error_redirect("google_not_configured")

    safe_redirect = _sanitize_redirect_path(redirect, fallback="/")
    state_token, nonce = auth_service.create_oauth_state_token(redirect_path=safe_redirect)

    params = urlencode(
        {
            "client_id": client_id,
            "redirect_uri": auth_service.get_google_redirect_uri(),
            "response_type": "code",
            "scope": "openid email profile",
            "state": state_token,
            "prompt": "select_account",
        }
    )
    auth_url = f"https://accounts.google.com/o/oauth2/v2/auth?{params}"

    response = RedirectResponse(url=auth_url, status_code=status.HTTP_302_FOUND)
    response.set_cookie(
        key=OAUTH_STATE_COOKIE,
        value=nonce,
        httponly=True,
        secure=COOKIE_SECURE,
        samesite="lax",
        path="/auth/google/callback",
        max_age=10 * 60,  # 10 minutes
    )
    return response


@router.get("/google/callback", status_code=status.HTTP_302_FOUND)
async def google_callback(
    request: Request,
    user_service: users_service_dependency,
    auth_service: auth_service_dependency,
):
    oauth_error = request.query_params.get("error")
    if oauth_error:
        logger.info("Google OAuth cancelled or denied: %s", oauth_error)
        return _oauth_error_redirect("google_cancelled")

    code = request.query_params.get("code")
    state = request.query_params.get("state")
    expected_nonce = request.cookies.get(OAUTH_STATE_COOKIE)

    if not code or not state or not expected_nonce:
        return _oauth_error_redirect("google_invalid_state")

    state_payload = auth_service.verify_jwt_token(state, expected_type="oauth_state")
    state_nonce = state_payload.get("nonce") if state_payload else None
    if not state_nonce or not secrets.compare_digest(str(state_nonce), expected_nonce):
        return _oauth_error_redirect("google_invalid_state")

    redirect_path = _sanitize_redirect_path(
        state_payload.get("redirect") if state_payload else None,
        fallback="/",
    )

    try:
        google_access_token = await auth_service.get_google_token(code)
        if not google_access_token:
            return _oauth_error_redirect("google_failed")

        user_info = await auth_service.get_google_user_info(google_access_token)
        user_email = user_info.get("email")
        email_verified = user_info.get("email_verified")

        if not user_email or email_verified is not True:
            return _oauth_error_redirect("google_email_unverified")

        user_to_authenticate = await user_service.get_or_create_user(
            email=user_email,
            provider="GOOGLE",
        )
        access_token = auth_service.create_access_token(
            user_to_authenticate.id,
            user_to_authenticate.email,
        )
        refresh_token_value = auth_service.create_refresh_token(user_to_authenticate.id)
    except Exception:
        logger.exception("Google OAuth callback failed")
        return _oauth_error_redirect("google_failed")

    frontend_url = _get_frontend_url()
    response = RedirectResponse(
        url=f"{frontend_url}{redirect_path}",
        status_code=status.HTTP_302_FOUND,
    )
    _set_auth_cookies(response, access_token, refresh_token_value)
    response.delete_cookie(
        key=OAUTH_STATE_COOKIE,
        httponly=True,
        secure=COOKIE_SECURE,
        samesite="lax",
        path="/auth/google/callback",
    )
    return response


@router.get("/me")
async def get_me(current_user: get_current_user_dependency):
    return current_user


@router.post("/logout", status_code=status.HTTP_200_OK)
async def logout(response: Response):
    delete_kwargs: dict = {
        "httponly": True,
        "secure": COOKIE_SECURE,
        "samesite": COOKIE_SAMESITE,
        "path": "/",
    }
    if COOKIE_DOMAIN:
        delete_kwargs["domain"] = COOKIE_DOMAIN

    response.delete_cookie(key="access_token", **delete_kwargs)
    response.delete_cookie(key="refresh_token", **delete_kwargs)
    return LogoutResponseSchema()
