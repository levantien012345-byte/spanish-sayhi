# Sources and licences

- Word choice: most frequent Spanish lemmas from the hermitdave FrequencyWords es_50k list (OpenSubtitles 2018, MIT/CC-BY-SA source data), lemmatised with Wiktionary data (kaikki.org, CC-BY-SA), grouped by topic by hand.
- Example sentences: one per word from Tatoeba (https://tatoeba.org, CC-BY 2.0 FR) with its human English, Portuguese and French translations; one hand-written.
- Portuguese / French translations of hand-written sentences: Tatoeba when the exact Spanish sentence exists there, otherwise machine translation (NLLB-200 1.3B, run locally). Word meanings are hand-written in all three languages.
- Word lexicon for tap-to-translate: lesson words + hand-written glosses (scripts/course-es/data/es-gloss-extra.tsv, es-gloss-auto.tsv) + Wiktionary form-of data (data/es-forms.json).
- IPA: rule-based broad transcription for Latin American Spanish (seseo, yeísmo): scripts/course-es/es_ipa.py.
- Audio: Microsoft Edge neural text-to-speech voices (es-MX, es-US and other Latin American voices).
- Pictures: Twemoji (CC-BY 4.0). Dialogue scene videos are reused from English SayHi (generated for that app; language-independent).
