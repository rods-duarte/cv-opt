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
    

    print(f"Decoding token: {token}")
    try:
        payload = jwt.decode(token, os.getenv("JWT_SECRET"), algorithms=["HS256"])
        user_id: str = payload.get("user_id")
        user_email: str = payload.get("user_email")

        if user_id is None or user_email is None:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Could not validate credentials")
        
        return AuthenticatedUser(id=int(user_id), email=user_email)
    except JWTError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid authentication credentials")

get_current_user_dependency = Annotated[AuthenticatedUser, Depends(get_current_user)]