import type { Metadata, Viewport } from "next";
import { LazyWordPopupHost } from "@/components/word-popup-lazy";
import { Providers } from "@/components/providers";
import { withBase } from "@/lib/base-path";
import { BOOT_BODY, BOOT_HEAD, bootConfig } from "@/lib/boot";
import "./globals.css";

export const metadata: Metadata = {
  title: "Spanish SayHi — Learn Spanish",
  description: "Learn Latin American Spanish every day: vocabulary, the 2,000 most common words, dialogues and speaking practice. Meanings in English, Portuguese and French.",
  applicationName: "Spanish SayHi",
  manifest: withBase("/manifest.json"),
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Spanish SayHi",
  },
  icons: {
    icon: [
      { url: withBase("/favicon.ico?v=panda"), sizes: "48x48" },
      { url: withBase("/icons/icon-32.png?v=panda"), sizes: "32x32", type: "image/png" },
      { url: withBase("/icons/icon-192.png?v=panda"), sizes: "192x192", type: "image/png" },
      { url: withBase("/icons/icon-512.png?v=panda"), sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: withBase("/icons/apple-touch-icon.png?v=panda"), sizes: "180x180" }],
  },
  formatDetection: { telephone: false },
  other: {
    "apple-mobile-web-app-capable": "yes",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#E23D2B",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <head>
        <script dangerouslySetInnerHTML={{ __html: `${BOOT_HEAD}${JSON.stringify(bootConfig(process.env.NEXT_PUBLIC_BASE_PATH ?? ""))});` }} />
        <style dangerouslySetInnerHTML={{ __html: `@font-face{font-family:"Noto Sans SC Subset";src:url("${withBase("/fonts/noto-sans-sc-subset.woff2")}") format("woff2");font-weight:400 700;font-display:swap;unicode-range:U+3000-9FFF,U+F900-FFEF}` }} />
        <link rel="apple-touch-startup-image" href={withBase("/splash/iphone-6.7.png?v=panda")} media="(device-width: 430px) and (device-height: 932px) and (-webkit-device-pixel-ratio: 3)" />
        <link rel="apple-touch-startup-image" href={withBase("/splash/iphone-6.5.png?v=panda")} media="(device-width: 428px) and (device-height: 926px) and (-webkit-device-pixel-ratio: 3)" />
      </head>
      <body>
        <Providers>
          {children}
          <LazyWordPopupHost />
        </Providers>
        <script dangerouslySetInnerHTML={{ __html: BOOT_BODY }} />
      </body>
    </html>
  );
}
