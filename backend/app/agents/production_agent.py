"""
Production Agent — the heaviest agent. Runs the full media pipeline per
content variant: scene breakdown -> FLUX images -> Kokoro narration ->
Whisper captions -> FFmpeg composition -> exported file, laid out at
whichever aspect ratio (16:9, 9:16, 1:1) that variant's format needs. One
call to `run()` renders one variant; the Celery layer fans these out in
parallel across every format a piece of content targets.
"""
from __future__ import annotations
import os
import subprocess
import tempfile
import uuid
import httpx
import whisper
from app.agents.base import BaseAgent
from app.core.config import settings
from app.models.schemas import ContentVariant
from app.services.flux_service import generate_image

# FFmpeg output resolution per aspect ratio — 1080p-equivalent on the long edge.
_RESOLUTIONS = {
    "16:9": "1920x1080",
    "9:16": "1080x1920",
    "1:1": "1080x1080",
}


class ProductionAgent(BaseAgent):
    key = "production"

    def run(self, variant: ContentVariant, script_text: str) -> str:
        """Returns the local file path of the final rendered media for this variant."""
        workdir = tempfile.mkdtemp(prefix=f"cp_{variant.id}_")
        resolution = _RESOLUTIONS.get(variant.aspect_ratio, "1920x1080")

        self.set_status("running", f"Breaking {variant.format.value} into scenes", progress=5)
        scenes = self._scene_breakdown(script_text, variant)

        self.set_status("running", "Generating scene images", progress=20)
        image_paths = self._generate_scene_images(scenes, workdir)

        # Static formats (Instagram Feed / Carousel) skip narration and export a single frame.
        if variant.duration_seconds == 0:
            self.set_status("done", "Static asset ready", progress=100)
            return image_paths[0]

        self.set_status("running", "Generating narration (Kokoro)", progress=45)
        audio_path = self._generate_narration(script_text, workdir)

        self.set_status("running", "Aligning captions (Whisper)", progress=65)
        captions_path = self._generate_captions(audio_path, workdir)

        self.set_status("running", f"Rendering at {resolution} ({variant.aspect_ratio})", progress=80)
        output_path = self._render(image_paths, audio_path, captions_path, workdir, resolution)

        self.set_status("done", "Render complete", progress=100)
        return output_path

    def _scene_breakdown(self, script_text: str, variant: ContentVariant) -> list[str]:
        # Short-form formats get fewer, punchier scenes than the long-form tier.
        target_scenes = 3 if variant.duration_seconds and variant.duration_seconds < 90 else 8
        sentences = [s.strip() for s in script_text.split(".") if s.strip()]
        chunk_size = max(1, len(sentences) // target_scenes)
        return [". ".join(sentences[i : i + chunk_size]) for i in range(0, len(sentences), chunk_size)]

    def _generate_scene_images(self, scenes: list[str], workdir: str) -> list[str]:
        paths = []
        for i, scene_text in enumerate(scenes):
            image_bytes = generate_image(f"Cinematic illustration for: {scene_text[:200]}")
            path = os.path.join(workdir, f"scene_{i}.png")
            with open(path, "wb") as f:
                f.write(image_bytes)
            paths.append(path)
        return paths

    def _generate_narration(self, script_text: str, workdir: str) -> str:
        with httpx.Client(timeout=120) as client:
            resp = client.post(
                settings.kokoro_tts_url,
                json={"input": script_text, "voice": "af_bella", "response_format": "mp3"},
            )
            resp.raise_for_status()
            path = os.path.join(workdir, "narration.mp3")
            with open(path, "wb") as f:
                f.write(resp.content)
        return path

    def _generate_captions(self, audio_path: str, workdir: str) -> str:
        model = whisper.load_model("base")
        result = model.transcribe(audio_path)
        srt_path = os.path.join(workdir, "captions.srt")
        with open(srt_path, "w") as f:
            for i, seg in enumerate(result["segments"], start=1):
                f.write(f"{i}\n{_ts(seg['start'])} --> {_ts(seg['end'])}\n{seg['text'].strip()}\n\n")
        return srt_path

    def _render(self, image_paths: list[str], audio_path: str, captions_path: str, workdir: str, resolution: str) -> str:
        concat_path = os.path.join(workdir, "concat.txt")
        seconds_per_image = 5
        with open(concat_path, "w") as f:
            for p in image_paths:
                f.write(f"file '{p}'\nduration {seconds_per_image}\n")
            f.write(f"file '{image_paths[-1]}'\n")

        output_path = os.path.join(workdir, f"{uuid.uuid4()}.mp4")
        subprocess.run(
            [
                "ffmpeg", "-y",
                "-f", "concat", "-safe", "0", "-i", concat_path,
                "-i", audio_path,
                "-vf", f"subtitles={captions_path},scale={resolution}:force_original_aspect_ratio=increase,crop={resolution}",
                "-c:v", "libx264", "-c:a", "aac", "-shortest",
                output_path,
            ],
            check=True,
        )
        return output_path


def _ts(seconds: float) -> str:
    h, rem = divmod(int(seconds), 3600)
    m, s = divmod(rem, 60)
    ms = int((seconds - int(seconds)) * 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"
