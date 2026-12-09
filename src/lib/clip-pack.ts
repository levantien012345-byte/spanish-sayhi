/**
 * Bài khóa media bundle: one file per lesson, public/bai-khoa/<lessonId>.bin (built by scripts/pack-baikhoa.mjs).
 * Layout: 4-byte little-endian header length, UTF-8 JSON header {"line-01.mp4": [offset, length], ...}, then the data
 * (offsets are relative to the end of the header). One request per lesson keeps static hosts under their file-count cap.
 * Each entry becomes a blob URL; the map is keyed by the URL the individual file would have had.
 */
const packs = new Map<string, Promise<Map<string, string>>>();
const videoBlobs = new Set<string>();

export function isMotionUrl(url: string) {
  return /\.mp4($|\?)/.test(url) || videoBlobs.has(url);
}

/** `low`: background prefetch (fetch priority low); a later normal call reuses the same promise. */
export function loadClipPack(dir: string, low = false): Promise<Map<string, string>> {
  let pending = packs.get(dir);
  if (!pending) {
    pending = fetch(`${dir}.bin`, low ? ({ priority: "low" } as RequestInit) : undefined)
      .then((response) => (response.ok ? response.arrayBuffer() : Promise.reject(new Error(String(response.status)))))
      .then((buffer) => {
        const view = new DataView(buffer);
        const headerLength = view.getUint32(0, true);
        const header = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, headerLength))) as Record<string, [number, number]>;
        const base = 4 + headerLength;
        const map = new Map<string, string>();
        for (const [name, [offset, length]] of Object.entries(header)) {
          const type = name.endsWith(".mp4") ? "video/mp4" : name.endsWith(".webp") ? "image/webp" : "application/octet-stream";
          const url = URL.createObjectURL(new Blob([new Uint8Array(buffer, base + offset, length)], { type }));
          if (type === "video/mp4") videoBlobs.add(url);
          map.set(`${dir}/${name}`, url);
        }
        return map;
      })
      .catch(() => {
        packs.delete(dir);
        return new Map<string, string>();
      });
    packs.set(dir, pending);
  }
  return pending;
}
