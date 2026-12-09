#!/usr/bin/env python3
"""Fast-load stills for Bài khóa: one small separate first-line still per topic, public/bai-khoa/<id>-first.webp.

Source, best first: the original generated art (l1build imgs tsv, 1280x720) -> line-01.mp4 first frame -> line-01-still.webp.
Output 640x360 WebP, tuned to land between ~20 and ~40 KB. Existing outputs are kept (so hand-tuned trial files stay),
unless --force is given. Runs in prebuild before scripts/list-clips.mjs, which lists the stills in src/lib/clip-first.ts.
"""
import glob, io, os, re, subprocess, sys
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BK = os.path.join(ROOT, "public/bai-khoa")
DATA = os.environ.get("SAYHI_DATA", "/workspace/spanish-sayhi-data")
LO, HI = 20_000, 40_000
FORCE = "--force" in sys.argv
FIRST_STILL_TRIAL = None  # None = every topic (rolled out 2026-12-09); a set of ids limits it to a trial

def sources():
    out = {}
    for level, tsv in (("l1", "imgs.tsv"), ("l2", "imgs-l2.tsv")):
        path = os.path.join(DATA, "l1build", tsv)
        if not os.path.exists(path):
            continue
        for line in open(path):
            p = line.rstrip("\n").split("\t")
            if len(p) >= 3 and p[1] == "01" and p[2]:
                out[f"{level}-{int(p[0]):02d}"] = p[2].strip()  # later rows win (latest regenerated art)
    return out

SRC = sources()

def load(topic):
    src = SRC.get(topic)
    if src and os.path.exists(src):
        return Image.open(src).convert("RGB"), "art"
    mp4 = os.path.join(BK, topic, "line-01.mp4")
    if os.path.exists(mp4):
        try:
            r = subprocess.run(["ffmpeg", "-v", "error", "-i", mp4, "-frames:v", "1", "-f", "image2pipe", "-vcodec", "png", "-"], capture_output=True, check=True)
            return Image.open(io.BytesIO(r.stdout)).convert("RGB"), "mp4"
        except Exception:
            pass
    still = os.path.join(BK, topic, "line-01-still.webp")
    if os.path.exists(still):
        return Image.open(still).convert("RGB"), "still"
    return None, None

def encode(im):
    im = im.resize((640, 360), Image.LANCZOS) if im.size != (640, 360) else im
    best = None
    for q in range(90, 29, -2):
        buf = io.BytesIO(); im.save(buf, "WEBP", quality=q, method=6); size = buf.tell()
        if size <= HI:
            if size >= LO or best is None:
                return buf.getvalue(), size, q
        best = (buf.getvalue(), size, q)
    return best

made = kept = 0
for folder in sorted(glob.glob(os.path.join(BK, "l[0-9]*-[0-9]*"))):
    topic = os.path.basename(folder)
    if not os.path.isdir(folder) or not re.fullmatch(r"l\d+-\d+", topic):
        continue
    # Optional trial filter (off).
    if FIRST_STILL_TRIAL is not None and topic not in FIRST_STILL_TRIAL:
        continue
    out = os.path.join(BK, f"{topic}-first.webp")
    if os.path.exists(out) and not FORCE:
        kept += 1
        continue
    im, kind = load(topic)
    if im is None:
        print("NO SOURCE", topic); continue
    data, size, q = encode(im)
    open(out, "wb").write(data); made += 1
    print(f"{topic} {kind} q={q} {size//1000}KB")
print(f"first stills: made {made}, kept {kept}")

# First-line clip as its own small file (public/bai-khoa/<id>-first.mp4, a copy of line-01.mp4, ~30-40 KB): the dialogue
# starts its first line from it at once instead of waiting for the whole <id>.bin bundle.
import shutil
clips = 0
for folder in sorted(glob.glob(os.path.join(BK, "l[0-9]*-[0-9]*"))):
    topic = os.path.basename(folder)
    src = os.path.join(folder, "line-01.mp4")
    if not os.path.isdir(folder) or not re.fullmatch(r"l\d+-\d+", topic) or not os.path.exists(src):
        continue
    if FIRST_STILL_TRIAL is not None and topic not in FIRST_STILL_TRIAL:
        continue
    out = os.path.join(BK, f"{topic}-first.mp4")
    if not os.path.exists(out) or os.path.getsize(out) != os.path.getsize(src) or FORCE:
        shutil.copyfile(src, out); clips += 1
print(f"first clips: copied {clips}")
