import logging
from fastapi import APIRouter, Header, HTTPException, status
from google import genai
from google.genai import types

from app.auth.security import get_current_user_dependency
from app.dependencies import get_server_gemini_api_key, is_owner_email

logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/ai",
    tags=["ai"],
)


@router.get("/status")
async def get_ai_status(current_user: get_current_user_dependency):
    owner = is_owner_email(current_user.email)
    has_server_key = bool(owner and get_server_gemini_api_key())
    return {
        "is_owner": owner,
        "has_server_key": has_server_key,
    }


@router.post("/test-key")
async def test_gemini_api_key(
    current_user: get_current_user_dependency,
    x_gemini_api_key: str | None = Header(default=None, alias="X-Gemini-Api-Key"),
):
    api_key = x_gemini_api_key.strip() if x_gemini_api_key else ""
    if not api_key:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Informe uma chave da API Gemini para testar.",
        )

    try:
        client = genai.Client(
            api_key=api_key,
            http_options=types.HttpOptions(timeout=10_000),
        )
        # Lightweight call to validate key without consuming generation tokens
        pager = await client.aio.models.list(config={"page_size": 1})
        _ = list(pager.page)
        return {"valid": True, "message": "Chave validada com sucesso."}
    except Exception as exc:
        logger.warning(
            "[ai] Gemini API key test failed for user_id=%s (%s)",
            current_user.id,
            type(exc).__name__,
        )
        error_text = str(exc).lower()
        if "api_key_invalid" in error_text or "api key not valid" in error_text or "400" in error_text or "401" in error_text or "403" in error_text:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Chave da API Gemini inválida ou sem permissão. Verifique no Google AI Studio.",
            )
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Não foi possível validar a chave no momento. Tente novamente em instantes.",
        )
