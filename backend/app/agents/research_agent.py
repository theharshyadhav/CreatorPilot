"""
Research Agent — scans Reddit, Google Trends, NewsAPI, and this channel's own
upload history for topic candidates, and scores each on opportunity.
"""
from __future__ import annotations
import httpx
import praw
from pytrends.request import TrendReq
from app.agents.base import BaseAgent
from app.core.config import settings
from app.models.schemas import TrendIdea


class ResearchAgent(BaseAgent):
    key = "research"

    def run(self) -> list[TrendIdea]:
        self.set_status("running", "Scanning Reddit, Trends, and News", progress=10)
        memory = self.load_memory()

        reddit_ideas = self._scan_reddit(memory)
        self.set_status("running", "Reddit scan complete", progress=40)

        trend_ideas = self._scan_google_trends(memory)
        self.set_status("running", "Trends scan complete", progress=65)

        news_ideas = self._scan_news(memory)
        self.set_status("running", "News scan complete", progress=85)

        all_ideas = reddit_ideas + trend_ideas + news_ideas
        for idea in all_ideas:
            idea.opportunity_score = self._score_opportunity(idea, memory)

        self._persist(all_ideas)
        self.set_status("done", f"{len(all_ideas)} signals scanned", progress=100)
        return all_ideas

    def _scan_reddit(self, memory) -> list[TrendIdea]:
        if not settings.reddit_client_id:
            return []
        reddit = praw.Reddit(
            client_id=settings.reddit_client_id,
            client_secret=settings.reddit_client_secret,
            user_agent=settings.reddit_user_agent,
        )
        ideas: list[TrendIdea] = []
        for keyword in memory.successful_keywords[:5]:
            for post in reddit.subreddit("all").search(keyword, sort="top", time_filter="week", limit=5):
                ideas.append(
                    TrendIdea(
                        id=f"reddit_{post.id}",
                        channel_id=self.channel_id,
                        title=post.title,
                        source="reddit",
                        opportunity_score=0,
                        search_demand=min(100, post.score / 50),
                        competition=50,
                        freshness_hours=(post.created_utc and 1) or 24,
                        tags=[keyword],
                    )
                )
        return ideas

    def _scan_google_trends(self, memory) -> list[TrendIdea]:
        try:
            pytrends = TrendReq(hl="en-US", tz=360)
            pytrends.build_payload(memory.successful_keywords[:5] or [memory.target_audience], timeframe="now 7-d")
            related = pytrends.related_queries()
            ideas: list[TrendIdea] = []
            for kw, data in related.items():
                top = data.get("rising")
                if top is None:
                    continue
                for _, row in top.iterrows():
                    ideas.append(
                        TrendIdea(
                            id=f"trend_{kw}_{row['query'][:20]}",
                            channel_id=self.channel_id,
                            title=row["query"],
                            source="google_trends",
                            opportunity_score=0,
                            search_demand=min(100, float(str(row["value"]).replace("+", "").replace(",", "") or 100)),
                            competition=40,
                            freshness_hours=12,
                            tags=[kw],
                        )
                    )
            return ideas
        except Exception:
            return []

    def _scan_news(self, memory) -> list[TrendIdea]:
        if not settings.newsapi_key:
            return []
        with httpx.Client(timeout=15) as client:
            resp = client.get(
                "https://newsapi.org/v2/everything",
                params={
                    "q": " OR ".join(memory.successful_keywords[:5]) or memory.target_audience,
                    "sortBy": "publishedAt",
                    "language": "en",
                    "pageSize": 10,
                    "apiKey": settings.newsapi_key,
                },
            )
            resp.raise_for_status()
            articles = resp.json().get("articles", [])
        return [
            TrendIdea(
                id=f"news_{i}",
                channel_id=self.channel_id,
                title=a["title"],
                source="news",
                opportunity_score=0,
                search_demand=55,
                competition=45,
                freshness_hours=6,
                tags=[],
            )
            for i, a in enumerate(articles)
        ]

    @staticmethod
    def _score_opportunity(idea: TrendIdea, memory) -> float:
        demand_component = idea.search_demand * 0.5
        competition_component = (100 - idea.competition) * 0.3
        freshness_component = max(0, 100 - idea.freshness_hours) * 0.2
        already_covered_penalty = 15 if idea.title in memory.previous_topics else 0
        return max(0, min(100, demand_component + competition_component + freshness_component - already_covered_penalty))

    def _persist(self, ideas: list[TrendIdea]) -> None:
        if not ideas:
            return
        self.supabase.table("trend_ideas").upsert([i.model_dump() for i in ideas]).execute()
