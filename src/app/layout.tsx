import type { Metadata, Viewport } from "next";
import "@fontsource-variable/unbounded";
import "@fontsource-variable/onest";
import "./globals.css";
import { HydrationMarker } from "@/components/HydrationMarker";

export const metadata: Metadata = {
  title: {
    default: "Dentaplant: дентальные импланты и стоматологическое оборудование в Ташкенте",
    template: "%s | Dentaplant",
  },
  description:
    "Импланты DP Conical, хирургические наборы, установки, автоклавы и КЛКТ со склада в Ташкенте. Цены в сумах, доставка по Узбекистану.",
};

export const viewport: Viewport = {
  themeColor: "#102a3a",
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
