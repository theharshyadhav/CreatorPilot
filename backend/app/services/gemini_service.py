"""
Every Gemini call in the product goes through this module so that prompts,
retries, and JSON-parsing live in exactly one place.
"""
import json
import google.generativeai as genai
from tenacity import retry, stop_after_attempt, wait_exponential
from app.core.config import settings

_configured = False


def _ensure_configured() -> None:
    global _configured
    if not _configured:
        if not settings.gemini_api_key:
            raise RuntimeError("GEMINI_API_KEY is not set — add it to your .env file.")
        genai.configure(api_key=settings.gemini_api_key)
        _configured = True


@retry(stop=stop_after_attempt(3), wait=wait_exponential(multiplier=1, min=2, max=10))
def generate_json(system_prompt: str, user_prompt: str) -> dict:
    """Call Gemini and parse a strict-JSON response. Retries on transient failures."""
    _ensure_configured()
    model = genai.GenerativeModel(
        settings.gemini_model,
        system_instruction=system_prompt,
        generation_config={"response_mime_type": "application/json"},
    )
    response = model.generate_content(user_prompt)
    return json.loads(response.text)


@retry(stop=stop_after_attempt(3), wait=wait_exponential(multiplier=1, min=2, max=10))
def generate_text(system_prompt: str, user_prompt: str) -> str:
    _ensure_configured()
    model = genai.GenerativeModel(settings.gemini_model, system_instruction=system_prompt)
    response = model.generate_content(user_prompt)
    return response.text
