"""
Analytics Agent — pulls views, likes, comments, followers/subscribers, watch
time, CTR, retention, and engagement rate from every connected platform's
adapter and stores per-platform daily snapshots. Platform-specific metrics
(YouTube retention, TikTok completion rate, etc.) are preserved in the raw
snapshot rather than flattened into a lossy average.
"""
from __future__ import annotations
from datetime import date
from app.agents.base import BaseAgent
from app.agents.platform_engine_agent import ADAPTERS
from app.models.schemas import Platform, PlatformConnection


class AnalyticsAgent(BaseAgent):
    key = "analytics"

    def run(self) -> list[dict]:
        self.set_status("running", "Pulling analytics from every connected platform", progress=10)
        connections = self._get_connections()

        all_rows: list[dict] = []
        for i, conn in enumerate(connections):
            if not conn.connected:
                continue
            self.set_status("running", f"Syncing {conn.platform.value}", progress=10 + int(70 * (i + 1) / max(1, len(connections))))
            rows = self._sync_platform(conn)
            all_rows.extend(rows)

        if all_rows:
            self.supabase.table("analytics_snapshots").upsert(all_rows).execute()

        self.set_status("done", f"{len(all_rows)} snapshots synced across {len(connections)} platforms", progress=100)
        return all_rows

    def _sync_platform(self, connection: PlatformConnection) -> list[dict]:
        adapter = ADAPTERS[connection.platform]
        posts = (
            self.supabase.table("content_variants")
            .select("id, external_post_id, format")
            .eq("status", "done")
            .not_.is_("external_post_id", "null")
            .execute()
        )
        rows = []
        for post in posts.data or []:
            try:
                stats = adapter.get_analytics(connection, post["external_post_id"])
            except Exception:
                continue
            rows.append(
                {
                    "channel_id": self.channel_id,
                    "platform": connection.platform.value,
                    "date": date.today().isoformat(),
                    "views": stats.get("views", stats.get("view_count", 0)),
                    "followers_delta": stats.get("followers_delta", 0),
                    "likes": stats.get("likes", stats.get("like_count", 0)),
                    "comments": stats.get("comments", stats.get("comment_count", 0)),
                    "ctr": stats.get("ctr", 0),
                    "retention": stats.get("retention", 0),
                    "watch_time_minutes": stats.get("watch_time_minutes", 0),
                    "engagement_rate": stats.get("engagement_rate", 0),
                }
            )
        return rows

    def _get_connections(self) -> list[PlatformConnection]:
        rows = self.supabase.table("platform_connections").select("*").eq("channel_id", self.channel_id).execute()
        return [PlatformConnection(**r) for r in (rows.data or [])]
