import os

EXTRACTOR_MODEL = os.getenv("EXTRACTOR_MODEL", "google:gemini-3.5-flash-lite")
TAILOR_MODEL = os.getenv("TAILOR_MODEL", "google:gemini-2.5-flash")
MODEL = TAILOR_MODEL
