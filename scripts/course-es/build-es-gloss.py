"""Build src/lib/en-gloss.ts (kept file/export name EN_GLOSS from the English engine; content is SPANISH):
every Spanish word form in the course -> [lemma, IPA, part of speech (engine key), meaning (en), "en␞pt␞fr",
grammar note (en), "en␞pt␞fr"]. Sources, in order: lesson words (hand-written meanings), data/es-gloss-extra.tsv
(hand-written), data/es-gloss-auto.tsv (Wiktionary English gloss + NLLB pt/fr, filled by spanish-sayhi-data/gloss-auto.py).
Word forms -> lemma via data/es-forms.json (Wiktionary/kaikki form-of data). Unknown -> tools/es-gloss-missing.txt."""
import json, os, re, glob, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE)); DATA = os.path.join(HERE, "data")
sys.path.insert(0, HERE)
from es_ipa import ipa
SEP = "\u241e"
POSV = {"n": "danh từ", "nm": "danh từ giống đực", "nf": "danh từ giống cái", "v": "động từ", "adj": "tính từ", "adv": "trạng từ",
        "prep": "giới từ", "conj": "liên từ", "pron": "đại từ", "det": "từ hạn định", "num": "số từ", "interj": "thán từ", "phrase": "cụm từ",
        "noun": "danh từ", "verb": "động từ", "article": "từ hạn định", "intj": "thán từ", "particle": "trạng từ", "contraction": "giới từ"}
TOKEN = r"[A-Za-z\u00C0-\u024F\u1E00-\u1EFF]+(?:[-'][A-Za-z\u00C0-\u024F\u1E00-\u1EFF]+)*"
lex = {}
def put(lemma, pos, en, pt, fr, force=False):
    k = lemma.lower()
    if k in lex and not force: return
    lex[k] = {"pos": POSV.get(pos, pos), "en": en, "th": SEP.join([en, pt, fr])}
for name in ("es-gloss-extra.tsv", "es-gloss-auto.tsv"):
    p = os.path.join(DATA, name)
    if os.path.exists(p):
        for line in open(p, encoding="utf-8"):
            f = line.rstrip("\n").split("|")
            if len(f) >= 5 and not line.startswith("#"): put(f[0], f[1], f[2], f[3], f[4])
lessons = []
for p in sorted(glob.glob(os.path.join(ROOT, "public/course/level-*.json"))): lessons += json.load(open(p))["lessons"]
texts = []
lesson_words = set()
for l in lessons:
    for part in l["parts"]:
        for w in part["words"]:
            m = w["meaning"]; en, pt, fr = m["th"].split(SEP)
            put(w["hanzi"], w["pos"], en, pt, fr, force=True); lesson_words.add(w["hanzi"].lower())
            texts.append(w["hanzi"]); texts += [e["hanzi"] for e in w.get("examples", [])]
        texts += [s["hanzi"] for s in part["sentences"]]
    texts += [e["hanzi"] for e in l["grammar"]["examples"]]; texts.append(l["reading"]["hanzi"])
pack = open(os.path.join(ROOT, "src/lib/studio-pack-en.ts"), encoding="utf-8").read()
for sp, line in re.findall(r'line\("((?:[^"\\]|\\.)+)", "((?:[^"\\]|\\.)+)"', pack): texts.append(json.loads('"' + line + '"'))
names = set()
for p in glob.glob(os.path.join(HERE, "l*-*.py")):
    m = re.search(r"^VOICES = (\{.*\})$", open(p).read(), re.M)
    if m:
        for k in __import__("ast").literal_eval(m.group(1)): names.update(re.findall(r"[A-ZÀ-Þ][a-zß-ɏḀ-ỿ]+", k))
names |= {"Londres", "García", "Lee", "Tan", "Patel", "Amani", "Adeyemi", "Kwame", "Libby", "Izzy", "Salamat", "Verde", "Sofía", "Joe", "Sam", "Jalisco", "Tatoeba"}
FORMS = json.load(open(os.path.join(DATA, "es-forms.json")))
LEMMAS = json.load(open(os.path.join(DATA, "es-lemmas.json")))
TAG = {  # tag -> (en, pt, fr)
 "first-person": ("1st person", "1ª pessoa", "1re personne"), "second-person": ("2nd person", "2ª pessoa", "2e personne"),
 "third-person": ("3rd person", "3ª pessoa", "3e personne"), "singular": ("singular", "singular", "singulier"), "plural": ("plural", "plural", "pluriel"),
 "present": ("present", "presente", "présent"), "preterite": ("past (preterite)", "pretérito perfeito", "passé simple"),
 "imperfect": ("imperfect", "pretérito imperfeito", "imparfait"), "future": ("future", "futuro", "futur"), "conditional": ("conditional", "condicional", "conditionnel"),
 "subjunctive": ("subjunctive", "subjuntivo", "subjonctif"), "imperative": ("command (imperative)", "imperativo", "impératif"),
 "feminine": ("feminine", "feminino", "féminin"), "gerund": ("gerund (-ando / -iendo)", "gerúndio", "gérondif"),
 "participle": ("past participle", "particípio", "participe passé"), "negative": ("negative", "negativo", "négatif"), "formal": ("formal", "formal", "formel")}
ORDER = list(TAG)
def note(lemma, tags):
    t = [x for x in ORDER if x in tags and not (x == "plural" and "feminine" in tags and False)]
    if not t: return ("", "")
    parts = [" ".join(TAG[x][i] for x in t) for i in range(3)]
    en = f"Form of {lemma}: {parts[0]}."; pt = f"Forma de {lemma}: {parts[1]}."; fr = f"Forme de {lemma} : {parts[2]}."
    return en, SEP.join([en, pt, fr])
def lemma_of(lw):
    if lw in lesson_words or lw in lex: return lw, []
    cands = FORMS.get(lw, [])
    for l, p, tags in cands:
        if l in lesson_words: return l, tags
    for l, p, tags in cands:
        if l + "se" in lesson_words: return l + "se", tags
    for l, p, tags in cands:
        if l in lex: return l, tags
    if lw in LEMMAS: return lw, []
    for l, p, tags in cands:
        if l in LEMMAS: return l, tags
    return lw, []
out, missing = {}, set()
for t in texts:
    for tok in re.findall(TOKEN, t.replace("\u2019", "'")):
        lw = tok.lower()
        if lw in out: continue
        if tok[0].isupper() and (tok in names) and lw not in lex:
            n = ("Proper name, always capitalized.", SEP.join(["Proper name, always capitalized.", "Nome próprio, sempre com maiúscula.", "Nom propre, toujours avec une majuscule."]))
            out[lw] = [tok, "", "tên riêng", tok, SEP.join([tok, tok, tok]), n[0], n[1]]; continue
        lem, tags = lemma_of(lw)
        g = lex.get(lem)
        if not g:
            missing.add(lem); continue
        n = note(lem, tags) if lem != lw else ("", "")
        out[lw] = [lem, ipa(lw), g["pos"], g["en"], g["th"], n[0], n[1]]
os.makedirs(os.path.join(ROOT, "tools"), exist_ok=True)
open(os.path.join(ROOT, "tools/es-gloss-missing.txt"), "w").write("\n".join(sorted(missing)) + "\n")
body = ",\n".join(f"  {json.dumps(k, ensure_ascii=False)}: {json.dumps(v, ensure_ascii=False)}" for k, v in sorted(out.items()))
open(os.path.join(ROOT, "src/lib/en-gloss.ts"), "w", encoding="utf-8").write(
    "/** Spanish word glosses for tap-to-translate and Phân tích. Generated by scripts/course-es/build-es-gloss.py. */\n"
    "/** surface (lowercase) -> [lemma, IPA, part of speech (engine key), meaning en, meaning en␞pt␞fr, note en, note en␞pt␞fr] */\n"
    "export const EN_GLOSS: Record<string, [string, string, string, string, string, string, string]> = {\n" + body + "\n};\n")
print(f"es-gloss: {len(out)} forms, {len(missing)} missing")
