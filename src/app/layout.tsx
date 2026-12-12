import type { Metadata, Viewport } from "next";
import "@fontsource-variable/manrope";
import "@fontsource-variable/onest";
import "./globals.css";
import { HydrationMarker } from "@/components/HydrationMarker";

export const metadata: Metadata = {
  title: {
    default: "Osstem Implant в Узбекистане: импланты и оборудование в Ташкенте",
    template: "%s | Osstem Tashkent",
  },
  description:
    "Представительство Osstem Implant в Ташкенте: имплантационные системы, хирургические наборы и стоматологическое оборудование. Цены в сумах, доставка по Узбекистану.",
};

export const viewport: Viewport = {
  themeColor: "#e3051b",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ru" className="h-full antialiased" data-scroll-behavior="smooth">
      <body className="min-h-full">
        {children}
        <HydrationMarker />
      </body>
    </html>
  );
}
