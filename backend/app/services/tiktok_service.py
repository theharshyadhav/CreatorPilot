"""
Thin wrapper around TikTok's Content Posting API (direct post flow). TikTok
uploads happen via a chunked init -> upload -> publish sequence.
"""
from __future__ import annotations
import os
import httpx
from tenacity import retry, stop_after_attempt, wait_exponential

API_URL = "https://open.tiktokapis.com/v2"


@retry(stop=stop_after_attempt(3), wait=wait_exponential(multiplier=1, min=2, max=10))
def _init_upload(access_token: str, video_path: str, caption: str) -> dict:
    size = os.path.getsize(video_path)
    with httpx.Client(timeout=30) as client:
        resp = client.post(
            f"{API_URL}/post/publish/video/init/",
            headers={"Authorization": f"Bearer {access_token}", "Content-Type": "application/json"},
            json={
                "post_info": {
                    "title": caption,
                    "privacy_level": "PUBLIC_TO_EVERYONE",
                    "disable_duet": False,
                    "disable_comment": False,
                    "disable_stitch": False,
                },
                "source_info": {
                    "source": "FILE_UPLOAD",
                    "video_size": size,
                    "chunk_size": size,
                    "total_chunk_count": 1,
                },
            },
        )
        resp.raise_for_status()
        return resp.json()["data"]


def _upload_chunk(upload_url: str, video_path: str) -> None:
    with open(video_path, "rb") as f:
        data = f.read()
    with httpx.Client(timeout=120) as client:
        resp = client.put(
            upload_url,
            content=data,
            headers={"Content-Range": f"bytes 0-{len(data) - 1}/{len(data)}", "Content-Type": "video/mp4"},
        )
        resp.raise_for_status()


def publish_video(access_token: str, video_path: str, caption: str) -> str:
    init = _init_upload(access_token, video_path, caption)
    _upload_chunk(init["upload_url"], video_path)
    return init["publish_id"]


def get_video_insights(access_token: str, video_id: str) -> dict:
    with httpx.Client(timeout=30) as client:
        resp = client.post(
            f"{API_URL}/video/query/",
            headers={"Authorization": f"Bearer {access_token}", "Content-Type": "application/json"},
            json={"filters": {"video_ids": [video_id]}, "fields": ["like_count", "comment_count", "share_count", "view_count"]},
        )
        resp.raise_for_status()
        videos = resp.json().get("data", {}).get("videos", [])
        return videos[0] if videos else {}
