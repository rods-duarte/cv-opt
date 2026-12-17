import os
from typing import Optional
from pydantic_ai.models.google import GoogleModel
from pydantic_ai.providers.google import GoogleProvider

EXTRACTOR_MODEL = os.getenv("EXTRACTOR_MODEL", "google:gemini-3.5-flash-lite")
TAILOR_MODEL = os.getenv("TAILOR_MODEL", "google:gemini-2.5-flash")
MODEL = TAILOR_MODEL


def build_google_model(model_id: str, api_key: Optional[str] = None) -> GoogleModel:
    """Builds a per-request GoogleModel using the supplied BYOK key (or env fallback)."""
    resolved_key = (
        api_key.strip()
        if api_key and api_key.strip()
        else (os.getenv("GOOGLE_API_KEY") or os.getenv("GEMINI_API_KEY") or "").strip()
    )
    if not resolved_key:
        raise ValueError("Gemini API key is required.")
    model_name = model_id.removeprefix("google:")
    return GoogleModel(model_name, provider=GoogleProvider(api_key=resolved_key))


def is_invalid_api_key_error(exc: Exception) -> bool:
    text = str(exc).lower()
    return (
        "api_key_invalid" in text
        or "api key not valid" in text
        or "api key expired" in text
        or "invalid api key" in text
        or "permission_denied" in text
    )
