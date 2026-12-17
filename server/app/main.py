import os
from dotenv import load_dotenv

load_dotenv()

from fastapi import FastAPI
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from app.auth.router import router as auth_router
from app.users.router import router as users_router
from app.profiles.router import router as profiles_router
from app.job_applications.router import router as job_applications_router
from app.resumes.router import router as resumes_router
from app.ai.router import router as ai_router
from app.db_config import connect_prisma, disconnect_prisma
from app.exceptions import AIGenerationError, DatabaseOperationError
from contextlib import asynccontextmanager

@asynccontextmanager
async def lifespan(app: FastAPI):
    try:
        print("Connecting to Prisma...")
        await connect_prisma()
        print("Connected to Prisma")
        yield
    finally:
        print("Disconnecting from Prisma...")
        await disconnect_prisma()
        print("Disconnected from Prisma")

app = FastAPI(lifespan=lifespan)

frontend_url = os.getenv("FRONTEND_URL", "http://localhost:3000")
allowed_origins = list({frontend_url, "http://localhost:3000", "http://127.0.0.1:3000"})

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.exception_handler(AIGenerationError)
async def ai_generation_exception_handler(request, exc: AIGenerationError):
    return JSONResponse(status_code=503, content={"detail": str(exc)})

@app.exception_handler(DatabaseOperationError)
async def database_operation_exception_handler(request, exc: DatabaseOperationError):
    return JSONResponse(status_code=500, content={"detail": str(exc)})

app.include_router(auth_router)
app.include_router(users_router)
app.include_router(profiles_router)
app.include_router(job_applications_router)
app.include_router(resumes_router)
app.include_router(ai_router)

@app.get("/")
def root():
    return {"message": "Welcome to the FastAPI server!"}
