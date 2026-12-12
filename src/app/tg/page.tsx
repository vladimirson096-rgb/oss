import { MiniApp } from "@/components/tg/MiniApp";
import { LOCALES, type Lang } from "@/i18n/config";
import { getProducts, getSiteContent } from "@/lib/data";
import type { Product } from "@/lib/types";

export default async function TgPage() {
  // The language is only known in the browser (Telegram's language_code), so all three catalogs ship.
  const [content, ...lists] = await Promise.all([getSiteContent(), ...LOCALES.map((l) => getProducts(l))]);
  const catalogs = Object.fromEntries(LOCALES.map((l, i) => [l, lists[i]])) as Record<Lang, Product[]>;
  return <MiniApp catalogs={catalogs} phone={content.phone} />;
}
