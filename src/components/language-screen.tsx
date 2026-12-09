"use client";

import { Mascot } from "./mascot";
import { LanguagePicker } from "./language-picker";

export function LanguageScreen() {
  return (
    <div data-boot-hide className="min-h-dvh bg-[linear-gradient(180deg,#c9eef2,#fff6ea)] px-6 pt-[max(3rem,env(safe-area-inset-top))]">
      <Mascot className="h-24 w-24" />
      <p className="mt-4 text-sm font-extrabold text-cinnabar">Spanish SayHi</p>
      <h1 className="mt-1 text-3xl font-extrabold">Choose your language</h1>
      <p className="mt-1 text-sm leading-6 text-soft">Language for the meanings of Spanish words, sentences and dialogues.</p>
      <p className="text-sm leading-6 text-soft">Escolha seu idioma · Choisissez votre langue</p>
      <div className="mt-6"><LanguagePicker big /></div>
    </div>
  );
}
