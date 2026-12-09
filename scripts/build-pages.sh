#!/usr/bin/env bash
# Build the GitHub Pages site (levantien012345-byte.github.io/spanish-sayhi/) into out/.
set -euo pipefail
cd "$(dirname "$0")/.."
BASE=/spanish-sayhi
export PAGES_BUILD=1 NEXT_PUBLIC_BASE_PATH=$BASE NEXT_PUBLIC_OPEN_READY=true
# Same-origin media under the base path; per-clip mp3 files (do NOT set NEXT_PUBLIC_VOCAB_PACK, no SHIP_AUDIO_KBPS).
export NEXT_PUBLIC_AUDIO_ORIGIN=$BASE NEXT_PUBLIC_CLIP_L1=$BASE NEXT_PUBLIC_CLIP_L2=$BASE NEXT_PUBLIC_CLIP_L3=$BASE NEXT_PUBLIC_CLIP_L4=$BASE
export EDGE_TTS=/workspace/english-sayhi-data/venv/bin/edge-tts
npm run build
node scripts/boot-early.mjs out
test -f out/index.html && test -f out/privacy/index.html && test -f out/course/level-1.json && ls out/bai-khoa/l1-20.bin >/dev/null
