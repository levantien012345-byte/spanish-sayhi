// Move the first-visit boot script (lib/boot.ts BOOT_HEAD) to just after the viewport meta in every exported page,
// so it runs before the stylesheet arrives (a script after a stylesheet waits for it) and starts the topic data sooner.
// It must stay after the viewport meta: it checks the screen width.
import { readdirSync, readFileSync, writeFileSync, statSync } from "node:fs";
import { join } from "node:path";
const root = process.argv[2] || "out";
let moved = 0;
function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) { if (name !== "_next" && name !== "bai-khoa" && name !== "audio") walk(p); continue; }
    if (!name.endsWith(".html")) continue;
    let s = readFileSync(p, "utf8");
    const start = s.indexOf("<script>(function(C){try{");
    if (start < 0) continue;
    const end = s.indexOf("</script>", start) + "</script>".length;
    const tag = s.slice(start, end);
    const vp = s.match(/<meta name="viewport"[^>]*\/>/);
    if (!vp || vp.index > start) continue;
    s = s.slice(0, start) + s.slice(end);
    const at = s.indexOf(vp[0]) + vp[0].length;
    writeFileSync(p, s.slice(0, at) + tag + s.slice(at));
    moved++;
  }
}
walk(root);
console.log(`boot-early: moved the boot script in ${moved} pages`);
