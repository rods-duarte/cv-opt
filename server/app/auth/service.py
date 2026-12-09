from datetime import datetime, timedelta, timezone
import os
import httpx
from jose import jwt

class AuthService:
    @staticmethod
    def _get_jwt_secret() -> str:
        secret = os.getenv("JWT_SECRET")
        if not secret:
            raise RuntimeError("JWT_SECRET environment variable is not configured")
        return secret

    def create_access_token(self, user_id: int, user_email: str):
        payload = {
            "user_id": user_id,
            "user_email": user_email,
            "type": "access",
            "exp": datetime.now(timezone.utc) + timedelta(minutes=15) 
        }
        token = jwt.encode(payload, self._get_jwt_secret(), algorithm="HS256")
        return token
    
    def create_refresh_token(self, user_id: int):
        payload = {
            "user_id": user_id,
            "type": "refresh",
            "exp": datetime.now(timezone.utc) + timedelta(days=30)
        }
        token = jwt.encode(payload, self._get_jwt_secret(), algorithm="HS256")
        return token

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

    async def get_google_token(self, code: str):
        async with httpx.AsyncClient() as client:
            token_response = await client.post(
                "https://oauth2.googleapis.com/token",
                data={
                    "client_id": os.getenv("GOOGLE_CLIENT_ID"),
                    "client_secret": os.getenv("GOOGLE_CLIENT_SECRET"),
                    "code": code,
                    "grant_type": "authorization_code",
                    "redirect_uri": "http://localhost:8000/auth/signup/google/callback",
                }
            )
            token_response.raise_for_status()
            token_data = token_response.json()
            access_token = token_data.get("access_token")
        return access_token
    
    async def get_google_user_info(self, access_token: str):
        async with httpx.AsyncClient() as client:
            user_info_response = await client.get(
                "https://www.googleapis.com/oauth2/v1/userinfo",
                headers={"Authorization": f"Bearer {access_token}"}
            )
            user_info_response.raise_for_status()
            user_info = user_info_response.json()
        return user_info
    
