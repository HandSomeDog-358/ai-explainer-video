#!/usr/bin/env python3
"""
Synthesize voiceover and export timing with word boundaries.

Writes src/vo-timing.json:

    {
      "hook": {
        "dur": 4.27,              # speech duration, trailing silence removed
        "text": "…",
        "words": [{"t": 0.0, "d": 0.32, "w": "每天"}, …]   # seconds from line start
      },
      …
    }

Word boundaries let the subtitle builder split a multi-sentence line at the
exact moment the next sentence starts, instead of guessing by character count.

Usage:
    python3 scripts/tts.py [--rate=+25%] [--voice=zh-CN-XiaoxiaoNeural]

Requires: pip install edge-tts
"""

import argparse
import asyncio
import inspect
import json
import math
import os
import re
import subprocess
import sys
import tempfile
import unicodedata

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
OUT_DIR = os.path.join(ROOT, "public", "audio", "vo")
TIMING = os.path.join(ROOT, "src", "vo-timing.json")

# edge-tts offsets are in 100ns units
TICKS = 10_000_000


def narration_lines():
    """Read the same shot data as Remotion, with windows in seconds at 30 fps."""
    story_reader = os.path.join(ROOT, "scripts", "read-story.mjs")
    layout = json.loads(subprocess.check_output(["node", story_reader, "--layout"], text=True))
    shots = layout["shots"]
    seen = set()
    scheduled = []
    for shot, start in zip(shots, layout["starts"]):
        lines = sorted(shot.get("vo", []), key=lambda line: line["in"])
        for index, line in enumerate(lines):
            key = line["key"]
            text = line["text"].replace("|", "")
            end = lines[index + 1]["in"] if index + 1 < len(lines) else shot["dur"]
            if not re.fullmatch(r"[a-zA-Z0-9_-]+", key) or key in seen:
                raise ValueError(f"Invalid or duplicate voiceover key: {key!r}")
            if not text.strip() or re.search(r"<[^>]+>", text):
                raise ValueError(f"Write the voiceover for {key!r} in src/story.ts first")
            if any("LATIN" in unicodedata.name(ch, "") for ch in unicodedata.normalize("NFKC", text)):
                raise ValueError(f"{key} 的口播含拉丁字母。请用中文讲操作或含义，英文原名、网址和命令可放在画面上。")
            if not 0 <= line["in"] < end <= shot["dur"]:
                raise ValueError(f"Invalid voiceover window for {key!r} in src/story.ts")
            seen.add(key)
            scheduled.append((key, text, start + line["in"], start + end))
    scheduled.sort(key=lambda item: item[2])
    for index, (key, text, start, shot_end) in enumerate(scheduled):
        next_line = scheduled[index + 1] if index + 1 < len(scheduled) else None
        next_start = next_line[2] if next_line else layout["total"]
        yield key, text, min(shot_end, next_start) - start, next_line[0] if next_start <= shot_end and next_line else None


def timing_error(key, seconds, available_frames, next_key):
    extra = math.ceil(seconds * 30 - 1e-9) - available_frames
    if extra <= 0:
        return None
    limit = f"与 {next_key} 重叠" if next_key else "超出镜头时窗"
    seconds_to_trim = math.ceil(extra * 100 / 30) / 100
    return f"{key} {limit} {extra} 帧，至少缩短 {seconds_to_trim:.2f} 秒"


def check_existing(lines):
    with open(TIMING, encoding="utf-8") as fh:
        timing = json.load(fh)
    ff = os.environ.get("FFPROBE", "ffprobe")
    errors = []
    for key, text, window, next_key in lines:
        if timing.get(key, {}).get("text", "").replace("|", "") != text:
            errors.append(f"{key} 的时间戳与当前口播稿不一致，请重新合成")
            continue
        path = os.path.join(OUT_DIR, f"{key}.mp3")
        if not os.path.isfile(path):
            errors.append(f"缺少口播文件 {path}")
            continue
        error = timing_error(key, ffprobe_duration(path, ff), window, next_key)
        if error:
            errors.append(error)
    if errors:
        sys.exit("\n".join(errors))
    print(f"口播时间轴检查通过（{len(lines)} 句）")



def ffprobe_duration(path: str, ff: str) -> float:
    """Fallback duration when word boundaries are unavailable."""
    out = subprocess.check_output(
        [ff, "-v", "error", "-show_entries", "format=duration",
         "-of", "default=noprint_wrappers=1:nokey=1", path],
        text=True,
    )
    return float(out.strip())


async def synth(voice: str, rate: str, text: str, path: str) -> dict:
    """Synthesize one line; return {'dur': float, 'words': [...]}."""
    import edge_tts

    words: list[dict] = []
    audio = bytearray()

    options = {"rate": rate}
    if "boundary" in inspect.signature(edge_tts.Communicate).parameters:
        options["boundary"] = "WordBoundary"
    comm = edge_tts.Communicate(text, voice, **options)
    async for chunk in comm.stream():
        if chunk["type"] == "audio":
            audio.extend(chunk["data"])
        elif chunk["type"] == "WordBoundary":
            words.append(
                {
                    "t": round(chunk["offset"] / TICKS, 3),
                    "d": round(chunk["duration"] / TICKS, 3),
                    "w": chunk["text"],
                }
            )

    if not audio:
        raise RuntimeError("TTS returned no audio")

    with open(path, "wb") as fh:
        fh.write(audio)

    # Real speech length = end of the final word (drops mp3 trailing silence)
    if words:
        dur = round(words[-1]["t"] + words[-1]["d"], 3)
    else:
        dur = round(ffprobe_duration(path, os.environ.get("FFPROBE", "ffprobe")), 3)

    return {"dur": dur, "words": words}


async def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--check", action="store_true", help="检查现有录音与转场后的时间轴")
    ap.add_argument("--rate", default="+25%")
    ap.add_argument("--voice", default="zh-CN-XiaoxiaoNeural")
    args = ap.parse_args()

    if not args.voice.lower().startswith("zh-"):
        ap.error("请选择中文音色，例如 zh-CN-XiaoxiaoNeural")
    try:
        lines = list(narration_lines())
    except ValueError as error:
        ap.error(str(error))
    if not lines:
        ap.error("Add voiceover lines to src/story.ts")

    if args.check:
        try:
            check_existing(lines)
        except (OSError, ValueError, subprocess.CalledProcessError) as error:
            ap.error(f"无法检查口播文件：{error}")
        return

    os.makedirs(OUT_DIR, exist_ok=True)
    timing: dict[str, dict] = {}
    rows: list[dict] = []

    with tempfile.TemporaryDirectory(prefix=".tts-", dir=ROOT) as stage:
        for key, text, window, next_key in lines:
            path = os.path.join(stage, f"{key}.mp3")
            info = await synth(args.voice, args.rate, text, path)
            actual = ffprobe_duration(path, os.environ.get("FFPROBE", "ffprobe"))
            error = timing_error(key, max(actual, info["dur"]), window, next_key)
            timing[key] = {"dur": info["dur"], "text": text, "words": info["words"]}
            rows.append(
                {
                    "key": key,
                    "sec": info["dur"],
                    "window": window / 30,
                    "ok": error is None,
                    "error": error,
                    "chars": len(text),
                    "words": len(info["words"]),
                }
            )

        if all(row["ok"] for row in rows):
            timing_file = os.path.join(stage, "vo-timing.json")
            with open(timing_file, "w", encoding="utf-8") as fh:
                json.dump(timing, fh, ensure_ascii=False, indent=1)
            for key in timing:
                os.replace(os.path.join(stage, f"{key}.mp3"), os.path.join(OUT_DIR, f"{key}.mp3"))
            os.replace(timing_file, TIMING)

    for r in rows:
        flag = "OK " if r["ok"] else "OVER"
        print(f"{flag} {r['key']:<7} {r['sec']:5.2f}s / {r['window']:4.1f}s  {r['chars']:>3} chars  {r['words']:>3} words")

    over = [r["key"] for r in rows if not r["ok"]]
    if over:
        print(f"\n{len(over)} line(s) over budget: {', '.join(over)}")
        for row in rows:
            if row["error"]:
                print(row["error"])
        sys.exit(1)


if __name__ == "__main__":
    asyncio.run(main())
