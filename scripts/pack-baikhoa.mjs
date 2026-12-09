// Bundle each lesson's bài khóa media (public/bai-khoa/<id>/line-NN.mp4 + line-NN-still.webp) into public/bai-khoa/<id>.bin.
// Format read by src/lib/clip-pack.ts: u32le header length, JSON header {name: [offset, length]}, data.
// postbuild (fix-shipstatic.mjs) drops the per-line files from out/ so a lesson ships as one file.
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const dir = join(process.cwd(), "public/bai-khoa");
let n = 0;
for (const id of existsSync(dir) ? readdirSync(dir).sort() : []) {
  const folder = join(dir, id);
  if (!/^l\d+-\d+$/.test(id) || !statSync(folder).isDirectory()) continue;
  const names = readdirSync(folder).filter((f) => /^line-\d+(-still\.webp|\.mp4|\.webp)$/.test(f)).sort();
  if (!names.length) continue;
  const header = {}; const chunks = []; let offset = 0;
  for (const name of names) { const data = readFileSync(join(folder, name)); header[name] = [offset, data.length]; chunks.push(data); offset += data.length; }
  const head = Buffer.from(JSON.stringify(header)); const len = Buffer.alloc(4); len.writeUInt32LE(head.length, 0);
  writeFileSync(join(dir, `${id}.bin`), Buffer.concat([len, head, ...chunks]));
  n++;
}
console.log("bai-khoa packs", n);
