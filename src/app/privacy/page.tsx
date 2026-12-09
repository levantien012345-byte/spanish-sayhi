"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useLocale } from "@/i18n/locale";

type Lang = "en" | "pt" | "fr";
const NAMES: Record<Lang, string> = { en: "English", pt: "Português", fr: "Français" };
const ISSUES = "https://github.com/levantien012345-byte/spanish-sayhi/issues";

const COPY: Record<Lang, { title: string; updated: string; body: string[] }> = {
  en: {
    title: "Privacy policy",
    updated: "Updated: 9 December 2026",
    body: [
      "Spanish SayHi is a Spanish vocabulary app by Lê Văn Tiên, with meanings in English, Portuguese and French.",
      "Microphone. When you practice speaking, the app uses the speech recognizer built into your browser or operating system. Spanish SayHi does not upload audio to an app server and does not store recordings.",
      "On-device data. Your display name, country, language, progress and scores stay on your device. There is no account. We do not sell or share personal data and do not use tracking ads.",
      "Payments. This version sells nothing: lessons unlock with coins you earn while studying. If a paid version is added later, the App Store or Google Play will process payments and this policy will be updated first.",
      `Contact: Lê Văn Tiên, through the developer contact on the store page or ${ISSUES}.`,
      "Copyright © 2026 Lê Văn Tiên.",
    ],
  },
  pt: {
    title: "Política de privacidade",
    updated: "Atualizado em: 9 de dezembro de 2026",
    body: [
      "Spanish SayHi é um aplicativo de vocabulário de espanhol de Lê Văn Tiên, com significados em inglês, português e francês.",
      "Microfone. Quando você pratica a fala, o aplicativo usa o reconhecimento de voz do seu navegador ou sistema operacional. O Spanish SayHi não envia áudio para nenhum servidor do aplicativo e não guarda gravações.",
      "Dados no aparelho. Seu nome de exibição, país, idioma, progresso e pontuação ficam apenas no seu aparelho. Não há conta. Não vendemos nem compartilhamos dados pessoais e não usamos anúncios de rastreamento.",
      "Pagamentos. Esta versão não vende nada: as lições são desbloqueadas com as moedas que você ganha estudando. Se uma versão paga for lançada, a App Store ou o Google Play processarão os pagamentos e esta política será atualizada antes.",
      `Contato: Lê Văn Tiên, pelos dados do desenvolvedor na página da loja ou em ${ISSUES}.`,
      "Copyright © 2026 Lê Văn Tiên.",
    ],
  },
  fr: {
    title: "Politique de confidentialité",
    updated: "Mise à jour : 9 décembre 2026",
    body: [
      "Spanish SayHi est une application de vocabulaire espagnol créée par Lê Văn Tiên, avec les traductions en anglais, portugais et français.",
      "Microphone. Quand vous vous entraînez à parler, l'application utilise la reconnaissance vocale de votre navigateur ou de votre système. Spanish SayHi n'envoie aucun son à un serveur et ne conserve aucun enregistrement.",
      "Données sur l'appareil. Votre nom, pays, langue, progression et scores restent sur votre appareil. Il n'y a pas de compte. Nous ne vendons ni ne partageons de données personnelles et n'utilisons pas de publicité de suivi.",
      "Paiements. Cette version ne vend rien : les leçons se débloquent avec les pièces gagnées en étudiant. Si une version payante est ajoutée, l'App Store ou Google Play traitera les paiements et cette politique sera mise à jour avant.",
      `Contact : Lê Văn Tiên, via les coordonnées du développeur sur la page de la boutique ou ${ISSUES}.`,
      "Copyright © 2026 Lê Văn Tiên.",
    ],
  },
};

export default function PrivacyPage() {
  const appLocale = useLocale();
  const [lang, setLang] = useState<Lang>(appLocale === "vi" ? "en" : appLocale);
  useEffect(() => { setLang(appLocale === "vi" ? "en" : appLocale); }, [appLocale]);
  const page = COPY[lang];
  return (
    <main className="min-h-dvh bg-[#fff6ea] px-5 pt-[max(1.2rem,env(safe-area-inset-top))] pb-16">
      <p className="text-sm font-extrabold text-cinnabar">Spanish SayHi</p>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {(Object.keys(NAMES) as Lang[]).map((code) => (
          <button key={code} type="button" className={`h-11 rounded-2xl text-sm font-extrabold ${lang === code ? "bg-cinnabar text-white" : "bg-white"}`} aria-pressed={lang === code} onClick={() => setLang(code)}>
            {NAMES[code]}
          </button>
        ))}
      </div>
      <h1 className="mt-4 text-3xl font-extrabold">{page.title}</h1>
      <p className="mt-1 text-sm font-bold text-soft">{page.updated}</p>
      <div className="mt-4 space-y-4 text-base leading-7">
        {page.body.map((paragraph) => <p key={paragraph.slice(0, 24)}>{paragraph}</p>)}
      </div>
      <Link href="/" className="mt-8 inline-flex h-12 items-center rounded-full bg-cinnabar px-5 font-extrabold text-white">Spanish SayHi</Link>
    </main>
  );
}
