"use client";

import { useEffect, useState } from "react";
import { DictSentence } from "@/components/lesson-flow";
import { ScreenHeader } from "@/components/providers";
import { useText } from "@/i18n/locale";
import { posGloss, resolveAnalysis, segmentEnglish } from "@/lib/intro-lexicon";
import { introLessonHref } from "@/lib/intro-session";
import { useQueryParam } from "@/lib/query";
import {  } from "@/lib/speech";
import { speakClip } from "@/lib/vocab-clip";
import { Volume2 } from "lucide-react";

const RETRIES = 3;

export default function Page() {
  const text = useText();
  const hanzi = useQueryParam("tu");
  const sentence = useQueryParam("cau");
  const [attempt, setAttempt] = useState(0);
  const gloss = sentence ? null : resolveAnalysis(hanzi);
  const failed = !gloss && attempt >= RETRIES;

  useEffect(() => {
    if (gloss || sentence || attempt >= RETRIES) return;
    const timer = window.setTimeout(() => setAttempt((value) => value + 1), 200);
    return () => window.clearTimeout(timer);
  }, [gloss, attempt]);

  return (
    <div className="intro-large">
      <ScreenHeader title={text("Phân tích")} back={introLessonHref()} historyBack />
      {sentence ? (
        <SentenceAnalysis sentence={sentence} />
      ) : gloss ? (
        <article className="space-y-3 px-4 pb-16">
          <div className="card px-4 py-5 text-center">
            <DictSentence text={gloss.hanzi} className="hanzi text-6xl" />
            <p className="mt-2 text-xl font-extrabold text-jade">{gloss.pinyin}</p>
            <p className="mt-1 text-lg">{text({ vi: gloss.vi, th: gloss.th })}</p>
            <button type="button" className="mx-auto mt-3 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 font-extrabold" onClick={() => speakClip(gloss.hanzi)}><Volume2 className="h-5 w-5" />{text("Nghe")}</button>
          </div>
          <section className="card px-4 py-4">
            <h2 className="text-sm font-extrabold text-[#c98412]">{text("Từ loại")}</h2>
            <p className="mt-1 text-lg font-bold">{text(posGloss(gloss.pos))}</p>
            {gloss.lemma && gloss.lemma.toLowerCase() !== gloss.hanzi.toLowerCase() ? <p className="mt-1 text-base">{text({ vi: "Dạng gốc", th: "Base form␞Forma básica␞Forme de base" })}: <b>{gloss.lemma}</b></p> : null}
          </section>
          <section className="card px-4 py-4">
            <h2 className="text-sm font-extrabold text-[#c98412]">{text("Nghĩa trong câu")}</h2>
            <p className="mt-1 text-lg leading-7">{text({ vi: gloss.inSentence, th: gloss.th })}</p>
          </section>
          <section className="card px-4 py-4">
            <h2 className="text-sm font-extrabold text-[#c98412]">{text("Cách dùng")}</h2>
            <p className="mt-1 text-lg leading-7">{gloss.usageTh != null ? text({ vi: gloss.usage || gloss.inSentence, th: gloss.usage ? gloss.usageTh : gloss.th }) : (gloss.usage || gloss.inSentence)}</p>
          </section>
          {gloss.examples.length ? (
            <section className="card px-4 py-4">
              <h2 className="text-sm font-extrabold text-[#c98412]">{text("Ví dụ")}</h2>
              <ul className="mt-2 space-y-3">
                {gloss.examples.map((line) => (
                  <li key={line.hanzi}>
                    <DictSentence text={line.hanzi} className="hanzi text-2xl" />
                    <p className="font-bold text-jade">{line.pinyin}</p>
                    <p>{line.vi}</p>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </article>
      ) : failed ? (
        <div className="px-4">
          <p className="text-lg font-bold">{text("Không mở được phần phân tích. Kiểm tra lại từ rồi thử nữa.")}</p>
          <button type="button" className="mt-4 h-12 w-full rounded-full bg-cinnabar font-extrabold text-white" onClick={() => setAttempt(0)}>{text("Thử lại")}</button>
        </div>
      ) : (
        <p className="px-4 text-base text-soft">{text("Đang mở bài...")}</p>
      )}
    </div>
  );
}

/** Word-by-word breakdown of an English sentence: word, IPA, meaning in the chosen language, grammar note. */
function SentenceAnalysis({ sentence }: { sentence: string }) {
  const text = useText();
  const words = segmentEnglish(sentence).filter((part) => /[A-Za-z]/.test(part.text));
  return (
    <article className="space-y-3 px-4 pb-16">
      <div className="card px-4 py-5">
        <p className="text-2xl font-extrabold leading-9">{sentence}</p>
        <button type="button" className="mt-3 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 font-extrabold" onClick={() => speakClip(sentence)}><Volume2 className="h-5 w-5" />{text("Nghe")}</button>
      </div>
      <section className="card px-4 py-4">
        <h2 className="text-sm font-extrabold text-[#c98412]">{text({ vi: "Phân tích từng từ", th: "Word-by-word breakdown␞Análise palavra por palavra␞Analyse mot à mot" })}</h2>
        <ol className="mt-2 divide-y divide-black/10" data-testid="sentence-analysis">
          {words.map((part, index) => (
            <li key={`${part.text}-${index}`} className="py-3">
              <p className="flex flex-wrap items-baseline gap-x-2">
                <span className="text-xl font-extrabold">{part.text}</span>
                {part.gloss?.pinyin ? <span className="font-bold text-jade">{part.gloss.pinyin}</span> : null}
                {part.gloss?.pos ? <span className="text-sm text-soft">{text(posGloss(part.gloss.pos))}</span> : null}
              </p>
              {part.gloss ? (
                <>
                  <p className="mt-1 text-lg">{part.gloss.lemma && part.gloss.lemma.toLowerCase() !== part.text.toLowerCase() ? <b>{part.gloss.lemma} · </b> : null}{text({ vi: part.gloss.vi, th: part.gloss.th })}</p>
                  {part.gloss.usage ? <p className="mt-1 text-sm text-soft">{text({ vi: part.gloss.usage, th: part.gloss.usageTh ?? "" })}</p> : null}
                </>
              ) : null}
            </li>
          ))}
        </ol>
      </section>
    </article>
  );
}
