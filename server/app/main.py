import logging
import os
from contextlib import asynccontextmanager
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

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(levelname)s - %(name)s - %(message)s",
)
logger = logging.getLogger(__name__)

ENV = os.getenv("ENV", "development").strip().lower()
IS_PROD = ENV == "production"


def _get_allowed_origins() -> list[str]:
    origins: set[str] = set()

    frontend_url = os.getenv("FRONTEND_URL", "").strip().rstrip("/")
    if frontend_url:
        origins.add(frontend_url)

    extra_origins = os.getenv("ALLOWED_ORIGINS", "")
    for item in extra_origins.split(","):
        cleaned = item.strip().rstrip("/")
        if cleaned:
            origins.add(cleaned)

    if not IS_PROD:
        origins.update({"http://localhost:3000", "http://127.0.0.1:3000"})

    return sorted(origins)


@asynccontextmanager
async def lifespan(app: FastAPI):
    try:
        logger.info("Connecting to Prisma (env=%s)...", ENV)
        await connect_prisma()
        logger.info("Connected to Prisma")
        yield
    finally:
        logger.info("Disconnecting from Prisma...")
        await disconnect_prisma()
        logger.info("Disconnected from Prisma")


app = FastAPI(
    lifespan=lifespan,
    docs_url=None if IS_PROD else "/docs",
    redoc_url=None if IS_PROD else "/redoc",
    openapi_url=None if IS_PROD else "/openapi.json",
)

allowed_origins = _get_allowed_origins()
logger.info("CORS allowed origins: %s", allowed_origins)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization", "X-Gemini-Api-Key"],
    expose_headers=["Content-Disposition"],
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
    return {"message": "Phi API is running"}


@app.get("/health")
def health():
    return {"status": "ok", "env": ENV}
