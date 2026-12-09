import { existsSync, readdirSync, readFileSync, renameSync, rmSync, statSync, unlinkSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { gzipSync } from "node:zlib";

const root = new URL("..", import.meta.url).pathname;
const out = join(root, "out");
const marker = "self.TURBOPACK_ASSET_SUFFIX";
// GitHub Pages build (PAGES_BUILD=1): no ShipStatic workarounds. Keep the JS/HTML untouched and the audio as one mp3 per clip
// (no 500-file cap there); only drop the bundled bài khóa folders + twemoji folder and rewrite the manifest for the base path.
const PAGES = process.env.PAGES_BUILD === "1";
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

function walk(dir, files = []) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, files);
    else files.push(path);
  }
  return files;
}

const resolveFrom = 'D("string"==typeof e?x(e):e.src).resolve()';
const resolveTo = '(function(u){var b=String(u).replace(/[?#].*$/,"");D(u).resolve();D(b).resolve()})("string"==typeof e?x(e):e.src)';
const closeFrom = '"loading"===document.readyState?document.addEventListener("DOMContentLoaded",M,!1):setTimeout(M)';
const closeTo = '(document.readyState==="complete"?setTimeout(M):window.addEventListener("load",function(){setTimeout(M)}))';

let patchedJs = 0;
let patchedHtml = 0;
for (const path of PAGES ? [] : walk(out)) {
  if (path.endsWith(".js")) {
    const source = readFileSync(path, "utf8");
    let next = source;
    if (next.includes(resolveFrom)) next = next.replace(resolveFrom, resolveTo);
    if (next.includes(closeFrom)) next = next.replace(closeFrom, closeTo);
    if (next !== source) {
      writeFileSync(path, next);
      patchedJs += 1;
    }
  }
  if (path.endsWith(".html")) {
    const source = readFileSync(path, "utf8");
    if (source.includes(marker) || !source.includes("<head>")) continue;
    writeFileSync(path, source.replace("<head>", `<head><script>${marker}=""</script>`));
    patchedHtml += 1;
  }
}

// Bài khóa media ships as one bundle per lesson (out/bai-khoa/<id>.bin, see scripts/pack-baikhoa.mjs): drop the per-line copies.
const clipDirOut = join(out, "bai-khoa");
let droppedClipDirs = 0;
if (existsSync(clipDirOut)) {
  for (const name of readdirSync(clipDirOut)) {
    if (/^l\d+-\d+$/.test(name) && existsSync(join(clipDirOut, `${name}.bin`))) {
      rmSync(join(clipDirOut, name), { recursive: true, force: true });
      droppedClipDirs += 1;
    }
  }
}
// Next 16 segment-prefetch payloads (__next.*.txt): navigation falls back to index.txt, and the files would push
// a static preview past its 500-file cap. Only dropped for preview builds (SHIP_AUDIO_KBPS set).
let droppedSegments = 0;
if (process.env.SHIP_AUDIO_KBPS) {
  for (const path of walk(out)) {
    if (/\/__next\.[^/]*\.txt$/.test(path)) { unlinkSync(path); droppedSegments += 1; }
  }
}
console.log(`bai-khoa bundles: dropped ${droppedClipDirs} per-line folders; dropped ${droppedSegments} segment files`);

const emojiDir = join(out, "icons/twemoji");
let droppedEmoji = 0;
try {
  droppedEmoji = readdirSync(emojiDir).length;
  rmSync(emojiDir, { recursive: true, force: true });
} catch {
  droppedEmoji = 0;
}

const KBPS0 = process.env.SHIP_AUDIO_KBPS ? Number(process.env.SHIP_AUDIO_KBPS) : 0;
// Slow clips can use a lower preview bitrate (SHIP_AUDIO_SLOW_KBPS) to stay under the 50 MB cap.
const SLOW_KBPS = process.env.SHIP_AUDIO_SLOW_KBPS ? Number(process.env.SHIP_AUDIO_SLOW_KBPS) : KBPS0;

function packAudio(dir, binName, indexName, KBPS = KBPS0) {
  let names = [];
  try {
    names = readdirSync(dir).filter((name) => name.endsWith(".mp3")).sort();
  } catch {
    return 0;
  }
  const spans = {};
  const chunks = [];
  let offset = 0;
  for (const name of names) {
    if (KBPS) {
      // Preview uploads have a 50 MB cap: re-encode the copy in out/ (public/audio keeps the 80k originals).
      const tmp = join(dir, `${name}.small.mp3`);
      execFileSync("ffmpeg", ["-nostdin", "-v", "error", "-y", "-i", join(dir, name), "-ac", "1", "-ar", "24000", "-c:a", "libmp3lame", "-b:a", `${KBPS}k`, tmp]);
      renameSync(tmp, join(dir, name));
    }
    const data = readFileSync(join(dir, name));
    spans[name.slice(0, -4)] = [offset, data.length];
    chunks.push(data);
    offset += data.length;
    unlinkSync(join(dir, name));
  }
  if (!names.length) return 0;
  writeFileSync(join(dir, binName), gzipSync(Buffer.concat(chunks), { level: 9 }));
  writeFileSync(join(dir, indexName), JSON.stringify(spans));
  return names.length;
}

const audioDir = join(out, "audio");
const mp3s = PAGES ? 0 : packAudio(audioDir, "vocab.bin.gz", "vocab-index.json");
const slowPacked = PAGES ? 0 : packAudio(join(audioDir, "slow"), "vocab-slow.bin.gz", "vocab-slow-index.json", SLOW_KBPS);

if (PAGES) {
  const manifestPath = join(out, "manifest.json");
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  manifest.start_url = `${BASE}/`;
  manifest.scope = `${BASE}/`;
  for (const icon of manifest.icons ?? []) icon.src = `${BASE}${icon.src}`;
  writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
  writeFileSync(join(out, ".nojekyll"), "");
}

const hanziPath = join(out, "hanzi.json");
// English SayHi has no handwriting data (hanzi.json); skip when absent.
if (existsSync(hanziPath)) {
  writeFileSync(join(out, "hanzi.json.gz"), gzipSync(readFileSync(hanziPath), { level: 9 }));
  unlinkSync(hanziPath);
}

console.log(`shipstatic fix: ${patchedJs} scripts, ${patchedHtml} pages, dropped ${droppedEmoji} emoji files, packed ${mp3s} clips, ${slowPacked} slow`);
