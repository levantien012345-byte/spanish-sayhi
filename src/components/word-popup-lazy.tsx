"use client";

import dynamic from "next/dynamic";

/**
 * The word popup lives in lesson-flow (with the word-gloss data). Loading it lazily keeps that code out of the first bundle of
 * every screen; the popup state is a module-level store, so a popup opened before this finishes loading still shows.
 */
const WordPopupHost = dynamic(() => import("./lesson-flow").then((module) => module.WordPopupHost), { ssr: false });

export function LazyWordPopupHost() {
  return <WordPopupHost />;
}
