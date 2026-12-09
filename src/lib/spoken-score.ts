/** English speaking score: word-level edit distance between the target line and what the recognizer heard. */
export type HeardMark = "good" | "bad";

const NUMBERS: Record<string, string> = { "0": "zero", "1": "one", "2": "two", "3": "three", "4": "four", "5": "five", "6": "six", "7": "seven", "8": "eight", "9": "nine", "10": "ten" };
const CONTRACTIONS: Record<string, string[]> = {
  "i'm": ["i", "am"], "you're": ["you", "are"], "he's": ["he", "is"], "she's": ["she", "is"], "it's": ["it", "is"], "we're": ["we", "are"],
  "they're": ["they", "are"], "that's": ["that", "is"], "what's": ["what", "is"], "don't": ["do", "not"], "can't": ["can", "not"], "isn't": ["is", "not"],
};

/** Display words of a line (punctuation stays attached for display). */
export function wordsOf(text: string) {
  return text.split(/\s+/).filter(Boolean);
}

function norm(word: string) {
  const bare = word.toLowerCase().replace(/[’]/g, "'").replace(/[^a-z0-9']/g, "");
  return NUMBERS[bare] ?? bare;
}

/** Comparable units, contractions expanded. `owner` maps each unit back to its display word. */
function units(text: string) {
  const out: { unit: string; owner: number }[] = [];
  wordsOf(text).forEach((word, owner) => {
    const bare = norm(word);
    if (!bare) return;
    for (const unit of CONTRACTIONS[bare] ?? [bare]) out.push({ unit, owner });
  });
  return out;
}

/** Kept for engine code that counts "characters": in English these are words. */
export function hanziOf(text: string) {
  return units(text).map((item) => item.unit);
}

export function bareSyllables(text: string) {
  return hanziOf(text);
}

export function levenshtein(left: string[], right: string[]) {
  const rows = left.length + 1;
  const cols = right.length + 1;
  const grid = Array.from({ length: rows }, () => new Array<number>(cols).fill(0));
  for (let row = 0; row < rows; row += 1) grid[row][0] = row;
  for (let col = 0; col < cols; col += 1) grid[0][col] = col;
  for (let row = 1; row < rows; row += 1) {
    for (let col = 1; col < cols; col += 1) {
      const cost = left[row - 1] === right[col - 1] ? 0 : 1;
      grid[row][col] = Math.min(grid[row - 1][col] + 1, grid[row][col - 1] + 1, grid[row - 1][col - 1] + cost);
    }
  }
  return grid[rows - 1][cols - 1];
}

/**
 * 0–100 from word edit distance. Marks: one per heard display word (for HeardLine) and one per target display word.
 */
export function scoreSpoken(target: string, heard: string) {
  const want = units(target);
  const got = units(heard);
  const heardWords = wordsOf(heard);
  const transcript = heardWords.join(" ");
  const targetWords = wordsOf(target);
  if (!want.length || !got.length) {
    return { score: 0, transcript, marks: heardWords.map(() => "bad" as HeardMark), targetMarks: targetWords.map(() => "bad" as HeardMark) };
  }
  const span = Math.max(want.length, got.length);
  const score = Math.round(Math.max(0, Math.min(100, (1 - levenshtein(want.map((u) => u.unit), got.map((u) => u.unit)) / span) * 100)));
  const heardMarks = heardWords.map(() => "bad" as HeardMark);
  const targetMarks = targetWords.map(() => "bad" as HeardMark);
  let cursor = 0;
  for (const item of got) {
    const end = Math.min(want.length, cursor + 3);
    for (let at = cursor; at < end; at += 1) {
      if (want[at].unit === item.unit) {
        heardMarks[item.owner] = "good";
        targetMarks[want[at].owner] = "good";
        cursor = at + 1;
        break;
      }
    }
  }
  return { score, transcript, marks: heardMarks, targetMarks };
}
