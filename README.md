# Spanish SayHi

Spanish (Latin American, Mexican default) vocabulary app for learners from the USA, Brazil and France: meanings and the whole interface in **English, Português (Brasil) and Français**. Same engine and lesson flow as English SayHi (Next.js static export + Capacitor), which itself came from Chinese SayHi.

Live (GitHub Pages): https://levantien012345-byte.github.io/spanish-sayhi/ · privacy: /privacy/

## What is built
Level 1, topics 1–20 (first half): 302 words, 80 key sentences, grammar, reading and an 8-line dialogue (bài khóa) per topic. Topics 21–40 and Levels 2–3 are listed but not built.

Each word card: picture (Twemoji), part of speech (nouns show masculine / feminine), IPA (Latin American), meaning in the chosen language, normal and slow audio, two example sentences (one hand-written, one from Tatoeba with human translations). Tap any Spanish word in a sentence for lemma, IPA, meaning and a grammar note (verb forms, plurals).

## Run
```bash
npm install
npm run dev          # http://127.0.0.1:43123
scripts/deploy-pages.sh   # build with base /spanish-sayhi and push out/ to gh-pages
```

## Content pipeline
Data and specs live in /workspace/spanish-sayhi-data (see status.md there):
spec (l1build/specs/NN.txt) → l1build/gen.py write → scripts/course-es/l1-NN.py → `npm run build` (prebuild runs build.py, build-es-gloss.py, clip ids, bài khóa packs, twemoji) → out/.
Audio: `EDGE_TTS=… python3 scripts/course-es/record-audio.py` (Edge neural voices, es-MX / es-US / other Latin American voices).

Engine notes: field names come from the Chinese engine (`hanzi` = Spanish text, `pinyin` = IPA). Glosses are `{vi, th, en, pt, fr}`, where `vi` holds the English fallback and `th` packs en␞pt␞fr. Component source strings are still Vietnamese keys translated through src/i18n/ui-en|pt|fr.json. The word lexicon is generated into src/lib/en-gloss.ts (name kept from the engine; content is Spanish).

Do not set `NEXT_PUBLIC_UNLOCK_ALL` for a store build. Store workflows were removed from this repo on purpose (no store publishing yet).
