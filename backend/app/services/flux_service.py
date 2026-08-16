"""
Wraps the FLUX Schnell text-to-image API. Returns raw image bytes so the
caller decides where to persist them (Supabase Storage in production).
"""
import time
import httpx
from tenacity import retry, stop_after_attempt, wait_exponential
from app.core.config import settings


@retry(stop=stop_after_attempt(3), wait=wait_exponential(multiplier=1, min=2, max=10))
def generate_image(prompt: str, width: int = 1280, height: int = 720) -> bytes:
    if not settings.flux_api_key:
        raise RuntimeError("FLUX_API_KEY is not set — add it to your .env file.")

    with httpx.Client(timeout=60) as client:
        submit = client.post(
            settings.flux_api_url,
            headers={"X-Key": settings.flux_api_key},
            json={"prompt": prompt, "width": width, "height": height},
        )
        submit.raise_for_status()
        job = submit.json()
        request_id = job["id"]

        # FLUX Schnell is fast, but generation is async — poll for the result.
        for _ in range(30):
            time.sleep(1)
            poll = client.get(
                f"{settings.flux_api_url}/get_result",
                params={"id": request_id},
                headers={"X-Key": settings.flux_api_key},
            )
            poll.raise_for_status()
            result = poll.json()
            if result.get("status") == "Ready":
                image_url = result["result"]["sample"]
                img = client.get(image_url)
                img.raise_for_status()
                return img.content

        raise TimeoutError(f"FLUX generation for request {request_id} did not complete in time")
