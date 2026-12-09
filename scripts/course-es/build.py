"""Build Spanish SayHi course files from scripts/course-es/*.py.

Writes public/course/level-N.json, src/data/course-index.json, src/data/course-stats.ts, src/lib/studio-pack-en.ts.
Field names follow the Chinese SayHi engine: `hanzi` holds the Spanish text, `pinyin` holds IPA (Latin American).
Glosses carry en / pt / fr; the engine's `vi` slot holds the English text (fallback) and `th` packs en|pt|fr.
"""
import importlib.util, json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
from plan import LEVELS, L1

SEP = "\u241e"
LANGS = ("en", "pt", "fr")

def gloss(g):
    for k in LANGS:
        if not g.get(k):
            raise SystemExit(f"missing {k} in {g}")
    return {"vi": g["en"], **{k: g[k] for k in LANGS}, "th": SEP.join([g["en"], g["pt"], g["fr"]])}

def twemoji(ch):
    cps = [f"{ord(c):x}" for c in ch]
    if "200d" not in cps:
        cps = [c for c in cps if c != "fe0f"]
    return "-".join(cps)

def load(name):
    spec = importlib.util.spec_from_file_location(name, os.path.join(HERE, f"{name}.py"))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod

import glob as _glob
READY = {os.path.basename(f)[:-3]: load(os.path.basename(f)[:-3]) for f in sorted(_glob.glob(os.path.join(HERE, "l[1-3]-[0-9][0-9].py")))}
l23 = json.load(open(os.path.join(HERE, "plan-l23.json")))

def compile_lesson(lid, level, index, m):
    code = f"L{level}-{index}"
    words, seen_img = [], []
    for i, (en, ipa, pos, emoji, meaning, examples) in enumerate(m.WORDS):
        img = twemoji(emoji)
        if img in seen_img:
            raise SystemExit(f"{lid}: picture {emoji} used twice ({en})")
        seen_img.append(img)
        wid = f"{lid}-w{i+1}"
        words.append({
            "id": wid, "hanzi": en, "pinyin": ipa, "pos": pos, "meaning": gloss(meaning), "image": img,
            "examples": [{"id": f"{wid}-e{j+1}", "hanzi": s, "pinyin": "", "meaning": gloss(t), "recycle": []} for j, (s, t) in enumerate(examples)],
        })
    sentences = [{"id": f"{lid}-s{i+1}", "hanzi": s, "pinyin": "", "meaning": gloss(t)} for i, (s, t) in enumerate(m.SENTENCES)]
    gr = m.GRAMMAR
    return {
        "id": lid, "level": level, "index": index, "code": code, "title": m.TITLE["en"], "titles": gloss(m.TITLE), "icon": m.ICON,
        "parts": [{"words": words, "sentences": sentences}],
        "grammar": {"title": gloss(gr["title"]), "pattern": gr["pattern"], "explain": gloss(gr["explain"]),
                    "examples": [{"id": f"{lid}-g{i+1}", "hanzi": s, "pinyin": "", "meaning": gloss(t)} for i, (s, t) in enumerate(gr["examples"])]},
        "reading": {"title": gloss(m.READING["title"]), "hanzi": m.READING["text"], "pinyin": "", "meaning": gloss(m.READING["meaning"])},
    }

def topic_titles(level):
    if level == 1:
        rows = [line.split("|") for line in L1.strip().split("\n")]
        return [(r[0], {"en": r[1], "pt": r[2], "fr": r[3]}) for r in rows]
    return [("📘", t) for t in l23[f"L{level}"]]

index = {"levels": []}
stats = {"words": {}, "sentences": {}}
os.makedirs(os.path.join(ROOT, "public/course"), exist_ok=True)
for meta in LEVELS:
    level = meta["level"]
    compiled, cards = [], []
    for n, (icon, title) in enumerate(topic_titles(level), start=1):
        lid = f"l{level}-{n:02d}"
        if lid in READY:
            lesson = compile_lesson(lid, level, n, READY[lid])
            if lesson["titles"]["en"] != title["en"]:
                raise SystemExit(f"{lid} title mismatch")
            compiled.append(lesson)
            words = sum(len(p["words"]) for p in lesson["parts"])
            cards.append({"id": lid, "index": n, "code": lesson["code"], "title": lesson["title"], "titles": lesson["titles"], "icon": lesson["icon"],
                          "ready": True, "words": words, "parts": len(lesson["parts"]), "sentences": sum(len(p["sentences"]) for p in lesson["parts"])})
        else:
            cards.append({"id": lid, "index": n, "code": f"L{level}-{n}", "title": title["en"], "titles": gloss(title), "icon": icon,
                          "ready": False, "words": 0, "parts": 0, "sentences": 0})
    path = os.path.join(ROOT, f"public/course/level-{level}.json")
    json.dump({"lessons": compiled}, open(path, "w"), ensure_ascii=False)
    # One small file per topic (public/course/<id>.json): opening a topic fetches only this (~4 KB gzip), not the whole level.
    for lesson in compiled:
        json.dump({"lesson": lesson}, open(os.path.join(ROOT, f"public/course/{lesson['id']}.json"), "w"), ensure_ascii=False, separators=(",", ":"))
    stats["words"][level] = sum(c["words"] for c in cards)
    stats["sentences"][level] = sum(c["sentences"] for c in cards)
    index["levels"].append({"level": level, "hsk": f"Cấp {level}", "title": meta["title"]["en"], "titles": gloss(meta["title"]), "lessons": cards})
for stale in range(4, 10):
    p = os.path.join(ROOT, f"public/course/level-{stale}.json")
    if os.path.exists(p):
        os.remove(p)
json.dump(index, open(os.path.join(ROOT, "src/data/course-index.json"), "w"), ensure_ascii=False)
open(os.path.join(ROOT, "src/data/course-stats.ts"), "w").write(
    "/** Generated by scripts/course-en/build.py. */\n"
    f"export const WORD_COUNTS = {json.dumps(stats['words'])} as Record<number, number>;\n"
    f"export const SENTENCE_COUNTS = {json.dumps(stats['sentences'])} as Record<number, number>;\n"
    f"export const LEVEL1_SENTENCES = {stats['sentences'][1]};\n")

# Dialogue packs (bài khóa) for the studio engine.
def ts(s):
    return json.dumps(s, ensure_ascii=False)
packs = []
for lid, m in READY.items():
    lines = ",\n".join(f"    line({ts(sp)}, {ts(en)}, \"\", {ts(gloss(g)['vi'])}, {ts(gloss(g)['th'])})" for sp, en, g, _ in m.DIALOGUE)
    chips = ",\n".join(f"    chip({ts(lab)}, {{ vi: {ts(gloss(g)['vi'])}, th: {ts(gloss(g)['th'])} }}, {i})" for i, (lab, g) in enumerate(m.CHIPS))
    grammar = ",\n".join(f"    {{ hanzi: {ts(s)}, vi: {ts(gloss(t)['vi'])}, th: {ts(gloss(t)['th'])}, image: \"\" }}" for s, t in m.GRAMMAR["examples"])
    def arrange(a):
        s, g = a
        toks = re.findall(r"[A-Za-zÁÉÍÓÚÑÜáéíóúñü']+|[.,!?¡¿]", s)
        words = [t for t in toks if t not in ".,!?¡¿"]
        shuffled = words[1::2][::-1] + words[0::2]
        if shuffled == words: shuffled = words[::-1]
        return f"{{ tokens: {ts(shuffled)}, answer: {ts(' '.join(words))}, pinyin: \"\", vi: {ts(gloss(g)['vi'])} }}"
    packs.append(f"  {ts(lid)}: {{\n  lines: [\n{lines}\n  ],\n  chips: [\n{chips}\n  ],\n  grammar: [\n{grammar}\n  ],\n  arrangeMid: {arrange(m.ARRANGE_MID)},\n  arrangeEnd: {arrange(m.ARRANGE_END)},\n  }}")
open(os.path.join(ROOT, "src/lib/studio-pack-en.ts"), "w").write(
    "/** Generated by scripts/course-en/build.py. */\nimport type { StudioPack, StudioChip, StudioLine } from \"./studio-pack\";\nimport type { Gloss } from \"../i18n\";\n\n"
    "const C = [\"#E23D2B\", \"#C98412\", \"#0F8F72\", \"#7C5CBF\"];\n"
    "function chip(label: string, hint: Gloss, index: number): StudioChip { return { label, hint, color: C[index % C.length] }; }\n"
    "function line(speaker: string, hanzi: string, pinyin: string, vi: string, th: string): StudioLine { return { speaker, hanzi, pinyin, vi, th }; }\n\n"
    "export const EN_PACKS: Record<string, StudioPack> = {\n" + ",\n".join(packs) + ",\n};\n")
print("levels", stats)
