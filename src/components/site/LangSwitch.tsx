"use client";

import { LOCALES, LANG_LABEL, langPath, type Lang } from "@/i18n/config";
import { rememberLang, useDict, useLang } from "@/i18n/client";

/** RU / UZ / EN. A plain link per language; the choice is remembered for "/". */
export function LangSwitch({ className = "" }: { className?: string }) {
  const lang = useLang();
  const t = useDict();
  return (
    <nav aria-label={t.language} className={className}>
      <ul className="flex items-center gap-0.5 text-[13px] font-semibold tracking-[0.04em]">
        {LOCALES.map((l: Lang) => (
          <li key={l}>
            <a
              href={langPath(l)}
              hrefLang={l}
              lang={l}
              aria-current={l === lang ? "true" : undefined}
              title={LANG_LABEL[l].name}
              onClick={() => rememberLang(l)}
              data-testid={`lang-${l}`}
              className={`inline-flex h-8 min-w-9 items-center justify-center rounded-full px-2 transition-[opacity,background-color] ${
                l === lang ? "bg-current/12 opacity-100" : "opacity-60 hover:opacity-100"
              }`}
            >
              {LANG_LABEL[l].short}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
