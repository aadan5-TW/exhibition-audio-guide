#!/usr/bin/env python3
"""Generate Taiwanese Mandarin Neural TTS MP3 files for exhibition audio guides.

Reads data/2027-01-yageo.json and data/2026-12-ntmofa.json, synthesizes MP3s into
audio/<exhibitionId>/<itemId>.mp3 using edge-tts, and writes back the `audioFile`
field for each artwork item.
"""

import argparse
import asyncio
import json
import re
import sys
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parent.parent
MIN_VALID_BYTES = 10 * 1024


def load_exhibitions() -> list[tuple[str, Path]]:
    catalog = json.loads((ROOT / "data" / "exhibitions.json").read_text(encoding="utf-8"))
    out: list[tuple[str, Path]] = []
    for entry in catalog:
        ex_id = str(entry["id"]).strip()
        rel_path = str(entry["dataFile"]).strip().lstrip("./")
        out.append((ex_id, ROOT / rel_path))
    return out


def build_spoken_text(item: dict) -> str:
    title = str(item.get("title") or "").strip()
    artist_raw = str(item.get("artist") or "").strip()
    # Strip parenthetical English artist names so TTS reads naturally in Chinese
    clean_artist = re.sub(r"\s*[\(（][^\)）]*[\)）]\s*", "", artist_raw).strip()
    body = str(item.get("audioScript") or item.get("summary") or "").strip()
    if title and clean_artist:
        return f"{title}，{clean_artist}。{body}"
    if title:
        return f"{title}。{body}"
    return body


async def generate_one(
    sem: asyncio.Semaphore,
    exhibition_id: str,
    item: dict,
    voice: str,
    rate: str,
    force: bool,
) -> tuple[str, str, int, str]:
    item_id = str(item["id"]).strip()
    out_dir = ROOT / "audio" / exhibition_id
    out_dir.mkdir(parents=True, exist_ok=True)
    out_path = out_dir / f"{item_id}.mp3"

    if not force and out_path.exists() and out_path.stat().st_size > MIN_VALID_BYTES:
        return (exhibition_id, item_id, out_path.stat().st_size, "skipped")

    spoken_text = build_spoken_text(item)
    tmp_path = out_path.with_suffix(".mp3.tmp")

    async with sem:
        last_err: Exception | None = None
        for attempt in range(1, 4):
            try:
                communicate = edge_tts.Communicate(spoken_text, voice=voice, rate=rate)
                await communicate.save(str(tmp_path))
                size = tmp_path.stat().st_size if tmp_path.exists() else 0
                if size <= MIN_VALID_BYTES:
                    raise RuntimeError(f"Generated file too small ({size} bytes)")
                tmp_path.replace(out_path)
                return (exhibition_id, item_id, size, "generated")
            except Exception as exc:  # noqa: BLE001
                last_err = exc
                if tmp_path.exists():
                    try:
                        tmp_path.unlink()
                    except OSError:
                        pass
                if attempt < 3:
                    delay = 2 ** attempt
                    print(
                        f"  [retry {attempt}/3] {exhibition_id}/{item_id}: {exc} (wait {delay}s)",
                        file=sys.stderr,
                        flush=True,
                    )
                    await asyncio.sleep(delay)
        raise RuntimeError(f"Failed {exhibition_id}/{item_id} after 3 attempts: {last_err}")


async def main() -> int:
    parser = argparse.ArgumentParser(description="Generate exhibition MP3 audio guides with edge-tts")
    parser.add_argument("--voice", default="zh-TW-HsiaoChenNeural", help="Edge TTS voice name")
    parser.add_argument("--rate", default="-4%", help="Speech rate adjustment (e.g., -4%%, +0%%)")
    parser.add_argument("--concurrency", type=int, default=5, help="Max concurrent TTS requests")
    parser.add_argument("--force", action="store_true", help="Regenerate existing MP3 files")
    args = parser.parse_args()

    sem = asyncio.Semaphore(max(1, args.concurrency))
    total_generated = 0
    total_skipped = 0
    total_bytes = 0

    for exhibition_id, json_path in load_exhibitions():
        items = json.loads(json_path.read_text(encoding="utf-8"))
        if not isinstance(items, list):
            raise ValueError(f"Expected JSON array in {json_path}")

        print(f"Processing {exhibition_id} ({len(items)} items) with {args.voice} ({args.rate})...", flush=True)
        tasks = [
            generate_one(sem, exhibition_id, item, args.voice, args.rate, args.force)
            for item in items
        ]
        results = await asyncio.gather(*tasks)

        gen_count = sum(1 for r in results if r[3] == "generated")
        skip_count = sum(1 for r in results if r[3] == "skipped")
        ex_bytes = sum(r[2] for r in results)
        total_generated += gen_count
        total_skipped += skip_count
        total_bytes += ex_bytes

        for item in items:
            item_id = str(item["id"]).strip()
            item["audioFile"] = f"./audio/{exhibition_id}/{item_id}.mp3"

        json_path.write_text(
            json.dumps(items, ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )
        print(
            f"  Done {exhibition_id}: {gen_count} generated, {skip_count} skipped, "
            f"{ex_bytes / (1024 * 1024):.2f} MB",
            flush=True,
        )

    print(
        f"ALL DONE: {total_generated} generated, {total_skipped} skipped, "
        f"total size {total_bytes / (1024 * 1024):.2f} MB",
        flush=True,
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(asyncio.run(main()))
