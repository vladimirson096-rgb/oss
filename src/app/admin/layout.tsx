import type { Metadata, Viewport } from "next";
import "@fontsource-variable/manrope";
import "@fontsource-variable/onest";
import "../globals.css";
import { HydrationMarker } from "@/components/HydrationMarker";

export const metadata: Metadata = {
  title: { default: "Админка", template: "%s | Osstem Tashkent" },
  robots: { index: false },
};

export const viewport: Viewport = { themeColor: "#e3051b" };

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" className="h-full antialiased">
      <body className="min-h-full">
        {children}
        <HydrationMarker />
      </body>
    </html>
  );
}
