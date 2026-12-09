import { wordsOf } from "@/lib/spoken-score";

export function HeardLine({ transcript, marks }: { transcript: string; marks: Array<"good" | "bad"> }) {
  if (!transcript) return null;
  const words = wordsOf(transcript);
  return (
    <p data-heard={transcript} className="hanzi mt-2 text-lg leading-8">
      {words.map((word, index) => (
        <span key={`${word}-${index}`} className={marks[index] === "good" ? "text-jade" : "text-cinnabar"}>{word}{index < words.length - 1 ? " " : ""}</span>
      ))}
    </p>
  );
}
