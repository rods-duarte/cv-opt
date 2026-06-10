from fastapi import APIRouter, HTTPException, Request, status
from .schemas import CreateUserSchema, UserResponseSchema
from app.dependencies import users_service_dependency
from app.auth.security import get_current_user_dependency

router = APIRouter(
    prefix="/users",
    tags=["users"]
)

@router.post("/", response_model=UserResponseSchema, status_code=status.HTTP_201_CREATED)
async def create_user(user_data: CreateUserSchema, user_service: users_service_dependency):
    if not user_data.email or not user_data.password:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Email and password are required")
    
    if user_data.password != user_data.confirm_password:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Passwords do not match")
    
    user_exists = await user_service.get_user_by_email(user_data.email)

    if user_exists:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User already exists")
    
    new_user = await user_service.create_user(email=user_data.email, password=user_data.password, provider="LOCAL")
    return UserResponseSchema.model_validate(new_user.model_dump())

@router.get("/{id}", response_model=UserResponseSchema)
async def get_user(id: int, user_service: users_service_dependency, current_user: get_current_user_dependency):
    if current_user.id != id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to access this user")
    else:
        user = await user_service.get_user_by_id(id)

        if not user:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

        return UserResponseSchema.model_validate(user.model_dump())



    
    
    
