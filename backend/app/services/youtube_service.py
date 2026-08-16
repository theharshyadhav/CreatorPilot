"""
Wraps the YouTube Data API v3 (upload/schedule) and YouTube Analytics API
(reporting). OAuth tokens are stored per-channel in Supabase
(`channels.youtube_oauth_token`) and refreshed transparently here.
"""
from __future__ import annotations
from google.oauth2.credentials import Credentials
from googleapiclient.discovery import build
from googleapiclient.http import MediaFileUpload
from app.core.config import settings


def _client(access_token: str, refresh_token: str, service: str = "youtube", version: str = "v3"):
    creds = Credentials(
        token=access_token,
        refresh_token=refresh_token,
        client_id=settings.youtube_client_id,
        client_secret=settings.youtube_client_secret,
        token_uri="https://oauth2.googleapis.com/token",
    )
    return build(service, version, credentials=creds)


def upload_video(
    access_token: str,
    refresh_token: str,
    file_path: str,
    title: str,
    description: str,
    tags: list[str],
    thumbnail_path: str | None,
    privacy_status: str = "private",  # "private" (draft) | "public" | "unlisted"
    publish_at: str | None = None,     # ISO 8601, used for scheduling
) -> str:
    """Uploads a rendered MP4 as a draft/scheduled/public video. Returns the YouTube video ID."""
    yt = _client(access_token, refresh_token)

    body = {
        "snippet": {"title": title, "description": description, "tags": tags, "categoryId": "27"},
        "status": {"privacyStatus": privacy_status, **({"publishAt": publish_at} if publish_at else {})},
    }
    media = MediaFileUpload(file_path, chunksize=-1, resumable=True, mimetype="video/mp4")
    request = yt.videos().insert(part="snippet,status", body=body, media_body=media)
    response = request.execute()
    video_id = response["id"]

    if thumbnail_path:
        yt.thumbnails().set(videoId=video_id, media_body=MediaFileUpload(thumbnail_path)).execute()

    return video_id


def get_channel_analytics(access_token: str, refresh_token: str, channel_id: str, start_date: str, end_date: str) -> dict:
    yt_analytics = _client(access_token, refresh_token, service="youtubeAnalytics", version="v2")
    return (
        yt_analytics.reports()
        .query(
            ids=f"channel=={channel_id}",
            startDate=start_date,
            endDate=end_date,
            metrics="views,subscribersGained,averageViewPercentage,estimatedMinutesWatched",
            dimensions="day",
        )
        .execute()
    )
