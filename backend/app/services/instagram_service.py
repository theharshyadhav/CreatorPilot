"""
Thin wrapper around the Instagram Graph API (via a Facebook Page connected
to an Instagram Business/Creator account). Reels and Feed posts both use the
two-step "container then publish" flow; Carousels use a container-of-containers.
"""
from __future__ import annotations
import time
import httpx
from tenacity import retry, stop_after_attempt, wait_exponential

GRAPH_URL = "https://graph.facebook.com/v19.0"


@retry(stop=stop_after_attempt(3), wait=wait_exponential(multiplier=1, min=2, max=10))
def _create_container(ig_user_id: str, access_token: str, **fields) -> str:
    with httpx.Client(timeout=60) as client:
        resp = client.post(f"{GRAPH_URL}/{ig_user_id}/media", params={"access_token": access_token, **fields})
        resp.raise_for_status()
        return resp.json()["id"]


def _wait_until_ready(container_id: str, access_token: str, timeout_s: int = 120) -> None:
    with httpx.Client(timeout=30) as client:
        for _ in range(timeout_s // 3):
            resp = client.get(f"{GRAPH_URL}/{container_id}", params={"fields": "status_code", "access_token": access_token})
            resp.raise_for_status()
            if resp.json().get("status_code") == "FINISHED":
                return
            time.sleep(3)
    raise TimeoutError(f"Instagram media container {container_id} never finished processing")


@retry(stop=stop_after_attempt(3), wait=wait_exponential(multiplier=1, min=2, max=10))
def _publish_container(ig_user_id: str, access_token: str, container_id: str) -> str:
    with httpx.Client(timeout=30) as client:
        resp = client.post(
            f"{GRAPH_URL}/{ig_user_id}/media_publish",
            params={"creation_id": container_id, "access_token": access_token},
        )
        resp.raise_for_status()
        return resp.json()["id"]


def publish_reel(ig_user_id: str, access_token: str, video_url: str, caption: str) -> str:
    """`video_url` must be a publicly reachable URL — upload the render to
    Supabase Storage first and pass its public URL here."""
    container_id = _create_container(ig_user_id, access_token, media_type="REELS", video_url=video_url, caption=caption)
    _wait_until_ready(container_id, access_token)
    return _publish_container(ig_user_id, access_token, container_id)


def publish_feed_image(ig_user_id: str, access_token: str, image_url: str, caption: str) -> str:
    container_id = _create_container(ig_user_id, access_token, image_url=image_url, caption=caption)
    return _publish_container(ig_user_id, access_token, container_id)


def publish_carousel(ig_user_id: str, access_token: str, image_urls: list[str], caption: str) -> str:
    child_ids = [
        _create_container(ig_user_id, access_token, image_url=url, is_carousel_item="true") for url in image_urls
    ]
    container_id = _create_container(
        ig_user_id, access_token, media_type="CAROUSEL", children=",".join(child_ids), caption=caption
    )
    return _publish_container(ig_user_id, access_token, container_id)


def get_media_insights(media_id: str, access_token: str) -> dict:
    with httpx.Client(timeout=30) as client:
        resp = client.get(
            f"{GRAPH_URL}/{media_id}/insights",
            params={"metric": "reach,likes,comments,saved,shares", "access_token": access_token},
        )
        resp.raise_for_status()
        return {row["name"]: row["values"][0]["value"] for row in resp.json().get("data", [])}
