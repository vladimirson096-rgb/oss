"use client";

import { createContext, useContext } from "react";
import { DEFAULT_LANG, LANG_COOKIE, langPath, type Lang } from "./config";
import { getDict } from "./index";

const LangContext = createContext<Lang>(DEFAULT_LANG);

export function LangProvider({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return <LangContext.Provider value={lang}>{children}</LangContext.Provider>;
}

export function useLang(): Lang {
  return useContext(LangContext);
}

export function useDict() {
  return getDict(useContext(LangContext));
}

/** Remembers an explicit choice, so "/" stops redirecting by Accept-Language. */
export function rememberLang(lang: Lang) {
  document.cookie = `${LANG_COOKIE}=${lang}; path=/; max-age=31536000; samesite=lax`;
}

export function hrefFor(lang: Lang, hash = "") {
  return `${langPath(lang)}${hash}`;
}
