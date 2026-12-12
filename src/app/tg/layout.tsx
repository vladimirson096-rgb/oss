import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "@fontsource-variable/manrope";
import "@fontsource-variable/onest";
import "@fontsource/pt-sans/400.css";
import "@fontsource/pt-sans/700.css";
import "../globals.css";
import { HydrationMarker } from "@/components/HydrationMarker";

export const metadata: Metadata = { title: "Osstem Tashkent · Telegram", robots: { index: false } };
export const viewport: Viewport = { width: "device-width", initialScale: 1, maximumScale: 1 };

// Separate root layout: the Mini App picks its language on the client from Telegram's language_code.
export default function TgLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" className="h-full antialiased">
      <body className="min-h-full">
        <Script src="https://telegram.org/js/telegram-web-app.js" strategy="afterInteractive" />
        {children}
        <HydrationMarker />
      </body>
    </html>
  );
}
