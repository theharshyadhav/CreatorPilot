"""
Strategy Agent — ranks the Research Agent's ideas against Channel Memory and
selects exactly one topic per cycle. Deliberately simple and deterministic:
the ranking math is auditable, not a black-box LLM call, so creators can
trust why a topic was chosen.
"""
from __future__ import annotations
from app.agents.base import BaseAgent
from app.models.schemas import TrendIdea


class StrategyAgent(BaseAgent):
    key = "strategy"

    def run(self, candidate_ideas: list[TrendIdea]) -> TrendIdea:
        self.set_status("running", "Ranking candidate topics", progress=30)
        memory = self.load_memory()

        recent_topics = set(memory.previous_topics[-15:])
        ranked = sorted(
            (idea for idea in candidate_ideas if idea.title not in recent_topics),
            key=lambda i: i.opportunity_score,
            reverse=True,
        )
        if not ranked:
            self.set_status("error", "No fresh topics available", progress=100)
            raise ValueError("Strategy Agent found no un-covered topics this cycle")

        selected = ranked[0]
        self.set_status("done", f"Selected: {selected.title[:60]}", progress=100)

        self.supabase.table("channels").update(
            {"current_topic_id": selected.id}
        ).eq("id", self.channel_id).execute()

        return selected
