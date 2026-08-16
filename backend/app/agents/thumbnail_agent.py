"""
Visuals Agent (thumbnail generation) — generates several FLUX Schnell
concepts styled to the channel's configured thumbnail style, ranks them
with a lightweight CTR prediction heuristic, and uploads the winners to
Supabase Storage. The chosen concept is used as the YouTube thumbnail and
as the cover frame for static formats (Instagram Feed/Carousel).
"""
from __future__ import annotations
import uuid
from app.agents.base import BaseAgent
from app.models.schemas import MasterContent, ThumbnailConcept
from app.services.flux_service import generate_image

CONCEPT_TEMPLATES = [
    "bold 3-4 word title text overlay, high contrast face crop, dramatic rim light",
    "split-screen before/after visual, bold red accent arrow, dark background",
    "minimalist single-subject composition, muted palette, soft key light",
    "shocked/reacting face close-up, bold circle callout, saturated colors",
]


class ThumbnailAgent(BaseAgent):
    key = "thumbnail"

    def run(self, master: MasterContent) -> list[ThumbnailConcept]:
        self.set_status("running", "Generating concepts", progress=15)
        memory = self.load_memory()

        concepts: list[ThumbnailConcept] = []
        for i, template in enumerate(CONCEPT_TEMPLATES):
            prompt = f"Cover image for '{master.title}'. Style: {memory.thumbnail_style}. {template}"
            image_bytes = generate_image(prompt)
            url = self._upload(image_bytes, f"{master.id}_{i}.png")
            concept = ThumbnailConcept(
                id=str(uuid.uuid4()),
                master_content_id=master.id,
                image_url=url,
                concept=template,
                predicted_ctr=self._predict_ctr(template, memory),
            )
            concepts.append(concept)
            self.set_status("running", f"Generated concept {i + 1}/{len(CONCEPT_TEMPLATES)}", progress=15 + i * 20)

        concepts.sort(key=lambda c: c.predicted_ctr, reverse=True)
        concepts[0].selected = True

        self.supabase.table("thumbnails").insert([c.model_dump() for c in concepts]).execute()
        self.set_status("awaiting_approval", f"{len(concepts)} concepts ranked", progress=100)
        return concepts

    def _upload(self, image_bytes: bytes, filename: str) -> str:
        from app.core.config import settings

        path = f"thumbnails/{filename}"
        self.supabase.storage.from_(settings.storage_bucket).upload(
            path, image_bytes, {"content-type": "image/png", "upsert": "true"}
        )
        return self.supabase.storage.from_(settings.storage_bucket).get_public_url(path)

    @staticmethod
    def _predict_ctr(template: str, memory) -> float:
        """Heuristic CTR prediction — in production, replace with a small model
        trained on this channel's historical thumbnail_style -> ctr pairs."""
        base = memory.avg_ctr or 5.0
        boost = 1.4 if "face" in template else 0.6 if "minimalist" in template else 1.0
        return round(base * boost + (hash(template) % 10) / 10, 1)
