export const LOCALES = ["ru", "uz"] as const;
export type Lang = (typeof LOCALES)[number];
export const DEFAULT_LANG: Lang = "ru";
export const LANG_COOKIE = "lang";

export function isLang(v: unknown): v is Lang {
  return typeof v === "string" && (LOCALES as readonly string[]).includes(v);
}

export function toLang(v: unknown): Lang {
  return isLang(v) ? v : DEFAULT_LANG;
}

/** Public URL of the homepage in a language. Russian lives at the root. */
export function langPath(lang: Lang): string {
  return lang === DEFAULT_LANG ? "/" : `/${lang}`;
}

/** BCP 47 tags for <html lang> and hreflang. Uzbek is written in Latin script. */
export const HTML_LANG: Record<Lang, string> = { ru: "ru", uz: "uz-Latn" };

export const LANG_LABEL: Record<Lang, { short: string; name: string }> = {
  ru: { short: "RU", name: "Русский" },
  uz: { short: "UZ", name: "Oʻzbekcha" },
};

/**
 * Picks the best supported language from an Accept-Language header, or null.
 * "uz-UZ,uz;q=0.9,ru;q=0.8" -> "uz".
 */
export function pickFromAcceptLanguage(header: string | null | undefined): Lang | null {
  if (!header) return null;
  const ranked = header
    .split(",")
    .map((part, i) => {
      const [tag, ...params] = part.trim().toLowerCase().split(";");
      const q = params.map((p) => p.trim()).find((p) => p.startsWith("q="));
      return { base: tag.split("-")[0], q: q ? Number(q.slice(2)) : 1, i };
    })
    .filter((x) => x.base && Number.isFinite(x.q) && x.q > 0)
    .sort((a, b) => b.q - a.q || a.i - b.i);
  for (const r of ranked) if (isLang(r.base)) return r.base;
  return null;
}
