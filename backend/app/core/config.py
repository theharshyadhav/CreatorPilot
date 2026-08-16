"""
Central settings object. Every external credential lives here and nowhere
else — services must import `settings`, never read `os.environ` directly.
Copy `.env.example` to `.env` and fill in real values before running.
"""
from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    # App
    environment: str = "development"
    api_prefix: str = "/api/v1"
    frontend_origin: str = "http://localhost:3000"

    # Supabase
    supabase_url: str = ""
    supabase_service_role_key: str = ""
    supabase_anon_key: str = ""

    # Redis / Celery
    redis_url: str = "redis://localhost:6379/0"
    celery_broker_url: str = "redis://localhost:6379/0"
    celery_result_backend: str = "redis://localhost:6379/1"

    # AI providers
    gemini_api_key: str = ""
    gemini_model: str = "gemini-2.5-flash"
    flux_api_key: str = ""
    flux_api_url: str = "https://api.bfl.ml/v1/flux-schnell"
    kokoro_tts_url: str = "http://localhost:8880/v1/audio/speech"  # self-hosted Kokoro endpoint

    # YouTube
    youtube_client_id: str = ""
    youtube_client_secret: str = ""
    youtube_redirect_uri: str = "http://localhost:8000/api/v1/oauth"

    # Instagram (Facebook Graph API — Instagram Business/Creator account
    # linked to a Facebook Page)
    instagram_app_id: str = ""
    instagram_app_secret: str = ""
    instagram_redirect_uri: str = "http://localhost:8000/api/v1/oauth/instagram/callback"

    # TikTok Content Posting API
    tiktok_client_key: str = ""
    tiktok_client_secret: str = ""
    tiktok_redirect_uri: str = "http://localhost:8000/api/v1/oauth/tiktok/callback"

    # Research sources
    reddit_client_id: str = ""
    reddit_client_secret: str = ""
    reddit_user_agent: str = "CreatorPilot/0.1"
    newsapi_key: str = ""

    # Storage
    storage_bucket: str = "creatorpilot-media"


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
