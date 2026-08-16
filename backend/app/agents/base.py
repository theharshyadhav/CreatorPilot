"""
Every agent inherits from BaseAgent, which handles the boring but critical
parts: loading Channel Memory before doing anything, and persisting status
transitions so the frontend's pipeline rail reflects real state.
"""
from __future__ import annotations
import structlog
from app.db.supabase_client import get_supabase
from app.models.schemas import ChannelMemory

log = structlog.get_logger()


class BaseAgent:
    key: str = "base"

    def __init__(self, channel_id: str):
        self.channel_id = channel_id
        self.supabase = get_supabase()

    def load_memory(self) -> ChannelMemory:
        """Every agent MUST call this before generating anything — it's the
        channel's accumulated brand voice, hooks, and performance history."""
        row = (
            self.supabase.table("channel_memory")
            .select("*")
            .eq("channel_id", self.channel_id)
            .single()
            .execute()
        )
        return ChannelMemory(**row.data)

    def set_status(self, status: str, detail: str = "", progress: int = 0) -> None:
        self.supabase.table("agent_runs").upsert(
            {
                "channel_id": self.channel_id,
                "agent_key": self.key,
                "status": status,
                "detail": detail,
                "progress": progress,
            },
            on_conflict="channel_id,agent_key",
        ).execute()
        log.info("agent.status", agent=self.key, channel=self.channel_id, status=status, detail=detail)
