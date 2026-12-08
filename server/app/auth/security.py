from fastapi import Depends, HTTPException, status, Request
from typing import Annotated
from pydantic import BaseModel
from jose import jwt, JWTError
import os 

class AuthenticatedUser(BaseModel):
    id: int
    email: str


def get_current_user(request: Request):
    token = request.cookies.get("access_token")

    if not token:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Not authenticated")

    jwt_secret = os.getenv("JWT_SECRET")
    if not jwt_secret:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="JWT configuration error")

    try:
        payload = jwt.decode(token, jwt_secret, algorithms=["HS256"])
        if payload.get("type") != "access":
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token type")

        user_id = payload.get("user_id")
        user_email = payload.get("user_email")

        if user_id is None or user_email is None:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Could not validate credentials")

        return AuthenticatedUser(id=int(user_id), email=user_email)
    except JWTError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid authentication credentials")

get_current_user_dependency = Annotated[AuthenticatedUser, Depends(get_current_user)]