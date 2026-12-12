import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import "@fontsource-variable/manrope";
import "@fontsource-variable/onest";
import "../globals.css";
import { HydrationMarker } from "@/components/HydrationMarker";
import { AssistantWidget } from "@/components/assistant/AssistantWidget";
import { LangProvider } from "@/i18n/client";
import { HTML_LANG, LOCALES, getDict, isLang, langPath } from "@/i18n";

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const t = getDict(lang);
  const site = process.env.NEXT_PUBLIC_SITE_URL;
  return {
    metadataBase: site ? new URL(site) : undefined,
    title: { default: t.meta.title, template: "%s | Osstem Tashkent" },
    description: t.meta.description,
    alternates: {
      canonical: langPath(lang),
      languages: {
        ...Object.fromEntries(LOCALES.map((l) => [HTML_LANG[l], langPath(l)])),
        "x-default": "/",
      },
    },
  };
}

export const viewport: Viewport = { themeColor: "#e3051b" };

export default async function SiteLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = getDict(lang);
  return (
    <html lang={HTML_LANG[lang]} className="h-full antialiased" data-scroll-behavior="smooth">
      <body className="min-h-full">
        <LangProvider lang={lang}>
          <a
            href="#catalog"
            className="bg-ink text-paper sr-only z-[60] rounded px-4 py-2 focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
          >
            {t.skipToCatalog}
          </a>
          {children}
          <AssistantWidget />
        </LangProvider>
        <HydrationMarker />
      </body>
    </html>
  );
}
