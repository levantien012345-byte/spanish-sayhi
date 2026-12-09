"use client";

import { useQueryParam } from "@/lib/query";
import { firstStillUrl } from "@/lib/clip-first";
import { useText } from "@/i18n/locale";
import { ScreenHeader } from "./providers";

/**
 * Shown by the router (app/bai-khoa/loading.tsx) the moment Dialogue is tapped, while the dialogue screen's code is still
 * downloading: header, the topic's small first still and a "Loading…" badge, so the video box is never blank.
 */
export function DialogueLoading() {
  const text = useText();
  const id = useQueryParam("id");
  const still = id ? firstStillUrl(id) : "";
  return (
    <div>
      <ScreenHeader title={text("Bài khóa")} back={id ? `/bai/hoc/?id=${id}` : "/"} sticky={false} />
      <div className="relative mx-4 mt-2 aspect-video overflow-hidden rounded-3xl bg-[#d7f3e8]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {still ? <img src={still} alt="" className="h-full w-full object-cover" /> : null}
        <span data-clip-loading role="status" className="absolute bottom-3 left-3 flex items-center gap-2 rounded-full bg-black/55 px-3 py-1.5 text-xs font-extrabold text-white">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
          {text("Đang tải…")}
        </span>
      </div>
    </div>
  );
}
