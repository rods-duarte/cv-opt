from datetime import datetime, timedelta, timezone
import os
import secrets
import httpx
from jose import jwt


class AuthService:
    @staticmethod
    def _get_jwt_secret() -> str:
        secret = os.getenv("JWT_SECRET")
        if not secret:
            raise RuntimeError("JWT_SECRET environment variable is not configured")
        return secret

    @staticmethod
    def get_google_redirect_uri() -> str:
        explicit = os.getenv("GOOGLE_REDIRECT_URI")
        if explicit:
            return explicit.strip()
        backend_url = os.getenv("BACKEND_URL", "http://localhost:8000").rstrip("/")
        return f"{backend_url}/auth/google/callback"

    def create_access_token(self, user_id: int, user_email: str) -> str:
        payload = {
            "user_id": user_id,
            "user_email": user_email,
            "type": "access",
            "exp": datetime.now(timezone.utc) + timedelta(minutes=15),
        }
        return jwt.encode(payload, self._get_jwt_secret(), algorithm="HS256")

    def create_refresh_token(self, user_id: int) -> str:
        payload = {
            "user_id": user_id,
            "type": "refresh",
            "exp": datetime.now(timezone.utc) + timedelta(days=30),
        }
        return jwt.encode(payload, self._get_jwt_secret(), algorithm="HS256")

    def create_oauth_state_token(self, redirect_path: str = "/") -> tuple[str, str]:
        nonce = secrets.token_urlsafe(32)
        payload = {
            "nonce": nonce,
            "redirect": redirect_path,
            "type": "oauth_state",
            "exp": datetime.now(timezone.utc) + timedelta(minutes=10),
        }
        token = jwt.encode(payload, self._get_jwt_secret(), algorithm="HS256")
        return token, nonce

    def verify_jwt_token(self, token: str, expected_type: str = "access"):
        try:
            payload = jwt.decode(token, self._get_jwt_secret(), algorithms=["HS256"])

            if payload.get("type") != expected_type:
                return None

            return payload
        except jwt.ExpiredSignatureError:
            return None
        except jwt.JWTError:
            return None

    async def get_google_token(self, code: str) -> str | None:
        async with httpx.AsyncClient(timeout=10.0) as client:
            token_response = await client.post(
                "https://oauth2.googleapis.com/token",
                data={
                    "client_id": os.getenv("GOOGLE_CLIENT_ID"),
                    "client_secret": os.getenv("GOOGLE_CLIENT_SECRET"),
                    "code": code,
                    "grant_type": "authorization_code",
                    "redirect_uri": self.get_google_redirect_uri(),
                },
            )
            token_response.raise_for_status()
            token_data = token_response.json()
            return token_data.get("access_token")

    async def get_google_user_info(self, access_token: str) -> dict:
        async with httpx.AsyncClient(timeout=10.0) as client:
            user_info_response = await client.get(
                "https://openidconnect.googleapis.com/v1/userinfo",
                headers={"Authorization": f"Bearer {access_token}"},
            )
            user_info_response.raise_for_status()
            return user_info_response.json()
