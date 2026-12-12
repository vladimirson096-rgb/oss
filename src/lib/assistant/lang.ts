import type { Lang } from "@/i18n/config";

const UZ_WORDS = new Set(
  (
    "qancha necha narx narxi narxlari turadi bormi bor yoʻq qanday qaysi kerak mumkin mumkinmi yetkazib " +
    "yetkazish berish beriladi kafolat toʻlov toʻlash sotib olish olsa va uchun bilan nima qachon qayerda " +
    "salom assalomu alaykum rahmat iltimos sizda menga implantlar asboblar uskunalar omborda boʻladimi " +
    "viloyat viloyatlarga karta kartasi oʻqitish"
  ).split(" "),
);
const EN_WORDS = new Set(
  (
    "how much what which when where do does you your is are the a an price prices cost costs delivery deliver " +
    "warranty can could i we have has in stock pay card training hello hi thanks please implant implants " +
    "autoclave buy order"
  ).split(" "),
);

/**
 * Language a question is written in, or null when unsure.
 * Cyrillic counts as Russian. Latin text counts as Uzbek only when it scores higher on Uzbek words than on English ones.
 */
export function detectQuestionLang(text: string): Lang | null {
  const t = text.toLowerCase().replace(/[‘’`'ʼ]/g, "ʻ");
  if (/[а-яё]/.test(t)) return "ru";
  const words = t.match(/[a-zʻ]+/g) ?? [];
  if (words.length === 0) return null;
  let uz = /[og]ʻ/.test(t) ? 2 : 0;
  let en = 0;
  for (const w of words) {
    if (UZ_WORDS.has(w)) uz += 1;
    if (EN_WORDS.has(w)) en += 1;
    if (/^q[aeiouʻ]/.test(w) || /(mi|lar|larni|ga|dan)$/.test(w)) uz += 0.5;
  }
  if (uz > en) return "uz";
  return null;
}
