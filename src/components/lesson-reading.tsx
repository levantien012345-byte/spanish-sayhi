"use client";

import Link from "next/link";
import { useQueryParam } from "@/lib/query";
import { lessonUnlocked } from "@/lib/unlock-xu";
import { Paywall } from "./paywall";
import { ScreenHeader, useLearning } from "./providers";
import { useText } from "@/i18n/locale";
import { Button } from "./ui/button";
import { isStudioLesson } from "@/lib/studio-ready";
import { IntroDialogue, IntroGrammar } from "./intro-stage";
import { LessonScoreProvider } from "./lesson-score";
import { withBase } from "@/lib/base-path";
import { useGate } from "./lesson-screens";

export function GrammarScreen() {
  const text = useText();
  const slug = useQueryParam("id");
  const { lesson, node } = useGate(slug);
  const extra = lesson;
  const { finishQuiz, progress, premium } = useLearning();
  if (!lesson || !extra || !slug) return node;
  if (isStudioLesson(slug)) {
    return <IntroGrammar lessonId={slug} onDone={() => { finishQuiz(`grammar:${slug}`, 100); window.location.assign(withBase(`/bai/hoc/?id=${slug}`)); }} />;
  }
  const done = Boolean(progress.lessons[`grammar:${slug}`]);
  const trial = !lessonUnlocked(progress, premium, lesson.level, slug);
  return (
    <div>
      <ScreenHeader title={text("Ngữ pháp")} back={`/bai/hoc/?id=${slug}`} />
      <div className="px-4">
        <p className="text-sm font-bold text-[#c98412]">L{lesson.level}-{lesson.index}{trial ? ` · ${text("Học thử")}` : ""}</p>
        <h2 className="mt-1 text-2xl font-extrabold">{text(extra.grammar.title)}</h2>
        <p className="hanzi mt-3 rounded-2xl bg-white px-4 py-3 text-xl">{extra.grammar.pattern}</p>
        <p className="mt-3 text-sm leading-6">{text(extra.grammar.explain)}</p>
        <ul className="mt-4 space-y-2">
          {extra.grammar.examples.map((example) => (
            <li key={example.hanzi} className="card p-3">
              <p className="hanzi text-lg">{example.hanzi}</p>
              <p className="text-sm font-bold text-jade">{example.pinyin}</p>
              <p className="text-sm text-soft">{text(example.meaning)}</p>
            </li>
          ))}
        </ul>
        <Button className="mt-4 w-full" variant="jade" disabled={done} onClick={() => finishQuiz(`grammar:${slug}`, 100)}>
          {done ? text("Đã học điểm này") : text("Học xong")}
        </Button>
      </div>
    </div>
  );
}

export function ReadingScreen() {
  const text = useText();
  const slug = useQueryParam("id");
  const { lesson, node } = useGate(slug);
  const extra = lesson;
  const { premium, finishQuiz, progress } = useLearning();
  if (!lesson || !extra || !slug) return node;
  const open = lessonUnlocked(progress, premium, lesson.level, slug);
  if (!open) {
    return (
      <div>
        <ScreenHeader title={text("Bài khóa")} back={`/bai/hoc/?id=${slug}`} />
        <Paywall topicTitle={text(lesson.titles)} blurb={text(lesson.reading.title)} slug={slug} />
      </div>
    );
  }
  if (isStudioLesson(slug)) {
    return <LessonScoreProvider lessonId={slug}><IntroDialogue lessonId={slug} onDone={() => { finishQuiz(`reading:${slug}`, 100); window.location.assign(withBase(`/bai/hoc/?id=${slug}`)); }} /></LessonScoreProvider>;
  }
  const done = Boolean(progress.lessons[`reading:${slug}`]);
  return (
    <div>
      <ScreenHeader title={text("Bài khóa")} back={`/bai/hoc/?id=${slug}`} />
      <div className="px-4">
        <h2 className="text-xl font-extrabold">{text(extra.reading.title)}</h2>
        <p className="hanzi mt-3 text-lg leading-8">{extra.reading.hanzi}</p>
        <p className="mt-2 text-sm font-bold leading-6 text-jade">{extra.reading.pinyin}</p>
        <p className="mt-2 text-sm leading-6 text-soft">{text(extra.reading.meaning)}</p>
        <Button asChild className="mt-4 w-full" variant="outline"><Link href={`/noi/hoi-thoai/?bai=${slug}&tu=bai`}>{text("Đóng vai hội thoại")}</Link></Button>
        <Button className="mt-2 w-full" variant="jade" disabled={done} onClick={() => finishQuiz(`reading:${slug}`, 100)}>
          {done ? text("Đã đọc xong") : text("Đọc xong")}
        </Button>
      </div>
    </div>
  );
}
