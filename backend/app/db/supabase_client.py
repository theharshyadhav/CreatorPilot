"""
Thin wrapper around the Supabase client. Uses the service-role key because
the backend runs with elevated privileges (RLS is enforced for the direct
client-side Supabase Auth usage on the frontend, if you choose to read data
there too).
"""
from functools import lru_cache
from supabase import create_client, Client
from app.core.config import settings


@lru_cache
def get_supabase() -> Client:
    if not settings.supabase_url or not settings.supabase_service_role_key:
        raise RuntimeError(
            "SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are not set. "
            "Copy .env.example to .env and fill in your Supabase project credentials."
        )
    return create_client(settings.supabase_url, settings.supabase_service_role_key)
