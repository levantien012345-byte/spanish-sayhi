"""Rule-based broad IPA for Latin American Spanish (seseo, yeísmo, ll = y), stress mark on words of 2+ syllables."""
import re, unicodedata
ACC = {"á": "a", "é": "e", "í": "i", "ó": "o", "ú": "u"}
V = set("aeiou")
def phonemes(w):
    w = w.lower()
    out = []  # (phoneme, is_vowel, stressed_by_accent)
    i = 0
    while i < len(w):
        c = w[i]; n = w[i + 1] if i + 1 < len(w) else ""; n2 = w[i + 2] if i + 2 < len(w) else ""
        if c in ACC: out.append([ACC[c], True, True]); i += 1; continue
        if c in V: out.append([c, True, False]); i += 1; continue
        if c == "ü": out.append(["w", False, False]); i += 1; continue
        if c == "h": i += 1; continue
        if c == "c" and n == "h": out.append(["tʃ", False, False]); i += 2; continue
        if c == "l" and n == "l": out.append(["ʝ", False, False]); i += 2; continue
        if c == "r" and n == "r": out.append(["r", False, False]); i += 2; continue
        if c == "q" and n == "u": out.append(["k", False, False]); i += 2; continue
        if c == "g" and n == "u" and n2 in ("e", "i", "é", "í"): out.append(["ɡ", False, False]); i += 2; continue
        if c == "c": out.append(["s" if n in "eiéí" and n else "k", False, False]); i += 1; continue
        if c == "g": out.append(["x" if n in "eiéí" and n else "ɡ", False, False]); i += 1; continue
        if c == "j": out.append(["x", False, False]); i += 1; continue
        if c == "z": out.append(["s", False, False]); i += 1; continue
        if c == "v": out.append(["b", False, False]); i += 1; continue
        if c == "ñ": out.append(["ɲ", False, False]); i += 1; continue
        if c == "x": out += [["k", False, False], ["s", False, False]]; i += 1; continue
        if c == "y":
            if not n or n not in "aeiouáéíóú": out.append(["i", True, False])
            else: out.append(["ʝ", False, False])
            i += 1; continue
        if c == "r":
            prev = out[-1][0] if out else ""
            out.append(["r" if (not out or prev in ("l", "n", "s")) else "ɾ", False, False]); i += 1; continue
        if c.isalpha(): out.append([c, False, False])
        i += 1
    return out
ONSETS = {"pl", "bl", "fl", "kl", "ɡl", "pɾ", "bɾ", "fɾ", "tɾ", "dɾ", "kɾ", "ɡɾ"}
def syllables(ph):
    # merge vowel sequences into nuclei: weak (i/u, unaccented) + vowel = one nucleus
    nuclei = []  # indexes of vowel groups
    i = 0
    groups = []
    while i < len(ph):
        if ph[i][1]:
            j = i + 1
            while j < len(ph) and ph[j][1]:
                a, b = ph[j - 1], ph[j]
                weak = lambda p: p[0] in "iu" and not p[2]
                if weak(a) or weak(b): j += 1
                else: break
            groups.append((i, j)); i = j
        else: i += 1
    if not groups: return [ph], 0
    sylls = []; start = 0
    for k, (a, b) in enumerate(groups):
        if k + 1 < len(groups):
            na = groups[k + 1][0]
            cons = ph[b:na]
            if len(cons) == 0: cut = b
            elif len(cons) == 1: cut = b
            else:
                last2 = cons[-2][0] + cons[-1][0]
                cut = na - 2 if last2 in ONSETS else na - 1
            sylls.append(ph[start:cut]); start = cut
        else:
            sylls.append(ph[start:])
    return sylls, len(sylls)
def ipa(word):
    out = []
    for w in re.findall(r"[^\s\-]+", word):
        ph = phonemes(w)
        sy, n = syllables(ph)
        st = None
        for k, s in enumerate(sy):
            if any(p[2] for p in s): st = k
        if st is None:
            last = w.lower()[-1]
            st = n - 2 if (last in "aeiouns" and n >= 2) else n - 1
        parts = []
        for k, s in enumerate(sy):
            # glides
            seg = ""
            for idx, p in enumerate(s):
                q = p[0]
                if p[1] and q in "iu" and not p[2]:
                    nb = [x for x in s if x[1]]
                    strong = any(x[0] in "aeo" or x[2] for x in nb)
                    if len(nb) > 1 and (strong or p is not nb[-1]): q = "j" if q == "i" else "w"
                seg += q
            parts.append(("ˈ" if k == st and n > 1 else "") + seg)
        out.append("".join(parts))
    return "/" + " ".join(out) + "/"
if __name__ == "__main__":
    for w in ["hola", "nombre", "gracias", "mañana", "llamarse", "señor", "usted", "familia", "padre", "niño", "ciudad", "qué", "bueno", "hoy", "guitarra", "agua", "perro", "trabajo", "pequeño", "lápiz", "rey", "huevo", "cuatro", "veinte", "jugar", "dieciséis", "ahora"]:
        print(w, ipa(w))
