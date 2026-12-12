import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "@fontsource/pt-sans/400.css";
import "@fontsource/pt-sans/700.css";

export const metadata: Metadata = { title: "Osstem Tashkent в Telegram", robots: { index: false } };
export const viewport: Viewport = { width: "device-width", initialScale: 1, maximumScale: 1 };

export default function TgLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Script src="https://telegram.org/js/telegram-web-app.js" strategy="afterInteractive" />
      {children}
    </>
  );
}
