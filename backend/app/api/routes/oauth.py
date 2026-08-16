"""
OAuth handshakes for connecting a channel's YouTube, Instagram, and TikTok
accounts. The frontend's Platforms page redirects here to start each flow.
Every callback writes into `platform_connections`, the table the Platform
Engine's adapters read from at publish time.
"""
from fastapi import APIRouter, Query
from fastapi.responses import RedirectResponse
from google_auth_oauthlib.flow import Flow
import httpx
from app.core.config import settings
from app.db.supabase_client import get_supabase

router = APIRouter(prefix="/oauth", tags=["oauth"])

# ============================================================
# YouTube — Google OAuth
# ============================================================
YOUTUBE_SCOPES = [
    "https://www.googleapis.com/auth/youtube.upload",
    "https://www.googleapis.com/auth/youtube.readonly",
    "https://www.googleapis.com/auth/yt-analytics.readonly",
]


def _youtube_flow() -> Flow:
    return Flow.from_client_config(
        {
            "web": {
                "client_id": settings.youtube_client_id,
                "client_secret": settings.youtube_client_secret,
                "auth_uri": "https://accounts.google.com/o/oauth2/auth",
                "token_uri": "https://oauth2.googleapis.com/token",
                "redirect_uris": [f"{settings.youtube_redirect_uri}/youtube/callback"],
            }
        },
        scopes=YOUTUBE_SCOPES,
        redirect_uri=f"{settings.youtube_redirect_uri}/youtube/callback",
    )


@router.get("/youtube/start")
def youtube_start(channel_id: str = Query(...)):
    flow = _youtube_flow()
    auth_url, _ = flow.authorization_url(access_type="offline", prompt="consent", state=channel_id)
    return RedirectResponse(auth_url)


@router.get("/youtube/callback")
def youtube_callback(code: str, state: str):
    channel_id = state
    flow = _youtube_flow()
    flow.fetch_token(code=code)
    creds = flow.credentials
    _upsert_connection(channel_id, "youtube", access_token=creds.token, refresh_token=creds.refresh_token)
    return RedirectResponse(f"{settings.frontend_origin}/platforms?youtube_connected=1")


# ============================================================
# Instagram — Facebook Graph OAuth (Instagram Business/Creator account
# must be linked to a Facebook Page)
# ============================================================
INSTAGRAM_SCOPES = "instagram_basic,instagram_content_publish,pages_show_list,pages_read_engagement"


@router.get("/instagram/start")
def instagram_start(channel_id: str = Query(...)):
    auth_url = (
        "https://www.facebook.com/v19.0/dialog/oauth"
        f"?client_id={settings.instagram_app_id}"
        f"&redirect_uri={settings.instagram_redirect_uri}"
        f"&state={channel_id}"
        f"&scope={INSTAGRAM_SCOPES}"
    )
    return RedirectResponse(auth_url)


@router.get("/instagram/callback")
def instagram_callback(code: str, state: str):
    channel_id = state
    with httpx.Client(timeout=30) as client:
        token_resp = client.get(
            "https://graph.facebook.com/v19.0/oauth/access_token",
            params={
                "client_id": settings.instagram_app_id,
                "client_secret": settings.instagram_app_secret,
                "redirect_uri": settings.instagram_redirect_uri,
                "code": code,
            },
        )
        token_resp.raise_for_status()
        access_token = token_resp.json()["access_token"]

        # Resolve the Page -> linked Instagram Business Account ID.
        pages_resp = client.get(
            "https://graph.facebook.com/v19.0/me/accounts", params={"access_token": access_token}
        )
        pages_resp.raise_for_status()
        page = pages_resp.json()["data"][0]
        ig_resp = client.get(
            f"https://graph.facebook.com/v19.0/{page['id']}",
            params={"fields": "instagram_business_account", "access_token": access_token},
        )
        ig_resp.raise_for_status()
        ig_user_id = ig_resp.json()["instagram_business_account"]["id"]

    _upsert_connection(channel_id, "instagram", access_token=access_token, handle=ig_user_id)
    return RedirectResponse(f"{settings.frontend_origin}/platforms?instagram_connected=1")


# ============================================================
# TikTok — Content Posting API OAuth
# ============================================================
TIKTOK_SCOPES = "user.info.basic,video.publish,video.upload"


@router.get("/tiktok/start")
def tiktok_start(channel_id: str = Query(...)):
    auth_url = (
        "https://www.tiktok.com/v2/auth/authorize/"
        f"?client_key={settings.tiktok_client_key}"
        f"&scope={TIKTOK_SCOPES}"
        "&response_type=code"
        f"&redirect_uri={settings.tiktok_redirect_uri}"
        f"&state={channel_id}"
    )
    return RedirectResponse(auth_url)


@router.get("/tiktok/callback")
def tiktok_callback(code: str, state: str):
    channel_id = state
    with httpx.Client(timeout=30) as client:
        resp = client.post(
            "https://open.tiktokapis.com/v2/oauth/token/",
            data={
                "client_key": settings.tiktok_client_key,
                "client_secret": settings.tiktok_client_secret,
                "code": code,
                "grant_type": "authorization_code",
                "redirect_uri": settings.tiktok_redirect_uri,
            },
        )
        resp.raise_for_status()
        data = resp.json()

    _upsert_connection(channel_id, "tiktok", access_token=data["access_token"], refresh_token=data.get("refresh_token"))
    return RedirectResponse(f"{settings.frontend_origin}/platforms?tiktok_connected=1")


def _upsert_connection(channel_id: str, platform: str, access_token: str, refresh_token: str | None = None, handle: str | None = None) -> None:
    supabase = get_supabase()
    supabase.table("platform_connections").upsert(
        {
            "channel_id": channel_id,
            "platform": platform,
            "connected": True,
            "access_token": access_token,
            "refresh_token": refresh_token,
            "handle": handle,
        },
        on_conflict="channel_id,platform",
    ).execute()
