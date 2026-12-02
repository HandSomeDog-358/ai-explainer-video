#!/usr/bin/env bash
# Check dependencies before starting a project.
# Usage: bash scripts/preflight.sh
set -u

ok=0; fail=0
note() { printf '  %-22s %s\n' "$1" "$2"; }
pass() { printf '  OK    %-14s %s\n' "$1" "$2"; ok=$((ok+1)); }
bad()  { printf '  MISS  %-14s %s\n' "$1" "$2"; fail=$((fail+1)); }

echo "ai-explainer-video · preflight"

# Node + Remotion
if command -v node >/dev/null 2>&1; then
  pass node "$(node -v)"
else
  bad node "install Node 18+"
fi

if command -v npx >/dev/null 2>&1; then
  pass npx "$(npx --version 2>/dev/null)"
else
  bad npx "ships with npm"
fi

# ffmpeg / ffprobe (allow override)
FFMPEG="${FFMPEG:-ffmpeg}"
FFPROBE="${FFPROBE:-ffprobe}"
if command -v "$FFMPEG" >/dev/null 2>&1; then
  pass ffmpeg "$("$FFMPEG" -version 2>/dev/null | head -1 | cut -c1-46)"
else
  bad ffmpeg "set FFMPEG=/path/to/ffmpeg"
fi
if command -v "$FFPROBE" >/dev/null 2>&1; then
  pass ffprobe "$("$FFPROBE" -version 2>/dev/null | head -1 | cut -c1-30)"
else
  bad ffprobe "set FFPROBE=/path/to/ffprobe"
fi

# Python + edge-tts
if command -v python3 >/dev/null 2>&1; then
  pass python3 "$(python3 -V 2>&1)"
  if python3 -c "import edge_tts" >/dev/null 2>&1; then
    pass edge-tts "$(python3 -c 'import edge_tts,importlib.metadata as m;print(m.version("edge-tts"))' 2>/dev/null)"
  else
    bad edge-tts "pip install edge-tts"
  fi
else
  bad python3 "install Python 3.9+"
fi

# Assets (warn only — a fresh scaffold legitimately has none)
echo
echo "assets"
if [ -f public/audio/sfx/air-bed.mp3 ]; then
  printf '  OK    %-14s %s\n' "air-bed" "ambient bed present"
else
  note air-bed "missing — tail will be silent"
fi
imgs=$(ls public/img 2>/dev/null | grep -cE '\.(png|jpe?g|webp)$' || true)
if [ "$imgs" -gt 0 ]; then
  printf '  OK    %-14s %s\n' "img" "$imgs file(s)"
else
  note img "none yet — shots fail at render"
fi

echo
echo "passed: $ok   missing: $fail"
[ "$fail" -eq 0 ] || exit 1
