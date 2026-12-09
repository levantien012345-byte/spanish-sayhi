"use client";

import { LOCALES, LOCALE_FLAGS, LOCALE_NAMES } from "@/i18n";
import { setLocale, useLocale } from "@/i18n/locale";

/** Translation / interface language: English (USA), Portuguese (Brazil), French (France). */
export function LanguagePicker({ big = false }: { big?: boolean }) {
  const locale = useLocale();
  return (
    <div className={`grid ${big ? "gap-3" : "grid-cols-2 gap-2"}`}>
      {LOCALES.map((code) => (
        <button
          key={code}
          type="button"
          aria-pressed={!big && locale === code}
          className={`${big ? "h-14 px-4 text-left text-lg" : "h-12 px-2 text-sm"} rounded-2xl font-extrabold shadow-sm ${!big && locale === code ? "bg-cinnabar text-white" : "bg-white"}`}
          onClick={() => setLocale(code)}
        >
          <span aria-hidden className="mr-2">{LOCALE_FLAGS[code]}</span>{LOCALE_NAMES[code]}
        </button>
      ))}
    </div>
  );
}
