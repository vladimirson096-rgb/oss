import Link from "next/link";
import { LANG_LABEL, LOCALES, type Lang } from "@/i18n/config";

/** RU / UZ / EN tabs that keep the other query parameters. */
export function LangTabs({
  base,
  current,
  params = {},
  withAll = false,
}: {
  base: string;
  current: Lang | "all";
  params?: Record<string, string>;
  withAll?: boolean;
}) {
  const items: (Lang | "all")[] = withAll ? ["all", ...LOCALES] : [...LOCALES];
  return (
    <nav
      className="flex gap-1 rounded-full bg-white p-1 shadow-[0_1px_2px_rgba(18,20,24,0.06)]"
      aria-label="Язык"
    >
      {items.map((l) => (
        <Link
          key={l}
          href={`${base}?${new URLSearchParams({ ...params, lang: l })}`}
          aria-current={current === l ? "page" : undefined}
          data-testid={`admin-lang-${l}`}
          className={`rounded-full px-4 py-1.5 text-sm font-semibold ${
            current === l ? "bg-ink text-paper" : "text-ink-soft hover:text-ink"
          }`}
        >
          {l === "all" ? "Все языки" : LANG_LABEL[l].short}
        </Link>
      ))}
    </nav>
  );
}

export function LangBadge({ lang }: { lang: string }) {
  if (lang === "ru") return null;
  return (
    <span className="bg-ink/8 text-ink-soft rounded px-1.5 py-0.5 text-[11px] font-semibold tracking-[0.04em]">
      {lang.toUpperCase()}
    </span>
  );
}
