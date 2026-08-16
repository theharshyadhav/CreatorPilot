"""
Every platform adapter implements this interface. The Platform Engine
(app/agents/platform_engine_agent.py) is written entirely against this
interface, so adding a tenth platform means writing one new adapter file —
nothing else in the product changes.
"""
from __future__ import annotations
from abc import ABC, abstractmethod
from app.models.schemas import Platform, ContentVariant, PlatformConnection


class PlatformAdapter(ABC):
    platform: Platform

    @abstractmethod
    def publish(
        self,
        connection: PlatformConnection,
        variant: ContentVariant,
        media_path: str,
        caption: str,
        publish_at: str | None = None,
    ) -> str:
        """Publishes rendered media to the platform. Returns the platform's
        native post/video ID. `publish_at` (ISO 8601) schedules instead of
        publishing immediately, where the platform's API supports it."""
        raise NotImplementedError

    @abstractmethod
    def get_analytics(self, connection: PlatformConnection, external_post_id: str) -> dict:
        """Returns a normalized dict: views, likes, comments, engagement_rate,
        and platform-specific extras (ctr/retention for YouTube, etc.)."""
        raise NotImplementedError

    @abstractmethod
    def posting_requirements(self) -> dict:
        """Static platform constraints the Platform Optimization Agent should
        respect: max duration, aspect ratios, caption length, hashtag limits."""
        raise NotImplementedError
