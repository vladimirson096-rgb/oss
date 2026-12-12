"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { Product, ProductCategory } from "@/lib/types";
import { DEFAULT_LANG, isLang, type Lang } from "@/i18n/config";
import { LangProvider } from "@/i18n/client";
import { AssistantScreen } from "./AssistantScreen";
import { CatalogScreen } from "./CatalogScreen";
import { LeadScreen } from "./LeadScreen";
import { familyOf, lengthsOf } from "./model";
import { ProductScreen } from "./ProductScreen";
import { useTelegram } from "./useTelegram";
import "./tg.css";

type Screen =
  | { name: "catalog" }
  | { name: "product"; id: number }
  | { name: "lead"; id: number | null; length: string | null }
  | { name: "assistant" };

const LANG_KEY = "osstem-tg-lang";

/** Telegram puts the user (with language_code) into the URL hash as tgWebAppData. */
function telegramLanguage(webApp: ReturnType<typeof useTelegram>["webApp"]): string | undefined {
  const fromSdk = webApp?.initDataUnsafe?.user?.language_code;
  if (fromSdk) return fromSdk;
  try {
    const data = new URLSearchParams(window.location.hash.slice(1)).get("tgWebAppData");
    const user = data ? new URLSearchParams(data).get("user") : null;
    return user ? (JSON.parse(user) as { language_code?: string }).language_code : undefined;
  } catch {
    return undefined;
  }
}

/** ?lang= (link from the site) > the visitor's own choice > Telegram's language > browser > Russian. */
function detectLang(webApp: ReturnType<typeof useTelegram>["webApp"]): Lang {
  const candidates: (string | null | undefined)[] = [new URLSearchParams(window.location.search).get("lang")];
  try {
    candidates.push(window.localStorage.getItem(LANG_KEY));
  } catch {
    // storage unavailable
  }
  candidates.push(telegramLanguage(webApp), navigator.language);
  for (const c of candidates) {
    const base = c?.toLowerCase().split("-")[0];
    if (isLang(base)) return base;
  }
  return DEFAULT_LANG;
}

type Props = { catalogs: Record<Lang, Product[]>; phone: string };

export function MiniApp({ catalogs, phone }: Props) {
  const { webApp, initData, inTelegram } = useTelegram();
  const [lang, setLang] = useState<Lang>(DEFAULT_LANG);
  const products = catalogs[lang];
  const chosen = useRef(false);

  useEffect(() => {
    if (chosen.current) return;
    // Language is only known in the browser (URL, storage, Telegram).
    setLang(detectLang(webApp));
  }, [webApp]);

  useEffect(() => {
    document.documentElement.lang = lang === "uz" ? "uz-Latn" : lang;
  }, [lang]);

  const chooseLang = useCallback((l: Lang) => {
    chosen.current = true;
    setLang(l);
    try {
      window.localStorage.setItem(LANG_KEY, l);
    } catch {
      // storage unavailable
    }
  }, []);
  const reduce = useReducedMotion();
  const [stack, setStack] = useState<Screen[]>([{ name: "catalog" }]);
  const [tab, setTab] = useState<ProductCategory>("implant");
  const [lengths, setLengths] = useState<Record<number, string>>({});
  const screen = stack[stack.length - 1];
  const depth = stack.length;

  const push = useCallback((s: Screen) => {
    setStack((st) => [...st, s]);
    window.scrollTo(0, 0);
  }, []);
  const back = useCallback(() => {
    setStack((st) => (st.length > 1 ? st.slice(0, -1) : st));
    window.scrollTo(0, 0);
  }, []);
  const home = useCallback(() => setStack([{ name: "catalog" }]), []);

  // Telegram draws its own Back button in the header; our in-page arrow is only for browsers.
  useEffect(() => {
    const bb = webApp?.BackButton;
    if (!bb) return;
    if (depth > 1) bb.show();
    else bb.hide();
    bb.onClick(back);
    return () => bb.offClick(back);
  }, [webApp, depth, back]);

  // The design has its own bottom bar, so Telegram's MainButton stays hidden.
  useEffect(() => {
    webApp?.MainButton?.hide();
  }, [webApp]);

  const byId = (id: number | null) => products.find((p) => p.id === id) ?? null;
  // telegram-web-app.js also loads in a normal browser, so only a real Telegram session hides our arrow.
  const showBack = !inTelegram;
  const lengthFor = (p: Product) => lengths[p.id] ?? lengthsOf(p)[0] ?? null;

  let content: React.ReactNode = null;
  if (screen.name === "catalog") {
    content = (
      <CatalogScreen
        products={products}
        phone={phone}
        tab={tab}
        onTab={(t) => {
          webApp?.HapticFeedback?.selectionChanged();
          setTab(t);
        }}
        onOpen={(p) => push({ name: "product", id: p.id })}
        onLead={() => push({ name: "lead", id: null, length: null })}
        onAssistant={() => push({ name: "assistant" })}
        onLang={(l) => {
          webApp?.HapticFeedback?.selectionChanged();
          chooseLang(l);
        }}
      />
    );
  } else if (screen.name === "product") {
    const p = byId(screen.id);
    if (p) {
      const family =
        p.category === "implant"
          ? products.filter((x) => x.category === "implant" && familyOf(x) === familyOf(p))
          : [p];
      content = (
        <ProductScreen
          product={p}
          family={family.sort((a, b) => (a.diameterMm ?? 0) - (b.diameterMm ?? 0))}
          length={lengthFor(p)}
          onLength={(l) => {
            webApp?.HapticFeedback?.selectionChanged();
            setLengths((m) => ({ ...m, [p.id]: l }));
          }}
          onSwitch={(f) => {
            webApp?.HapticFeedback?.selectionChanged();
            setStack((st) => [...st.slice(0, -1), { name: "product", id: f.id }]);
          }}
          onBack={back}
          onOrder={() =>
            push({ name: "lead", id: p.id, length: lengthsOf(p).length > 1 ? lengthFor(p) : null })
          }
          showBack={showBack}
        />
      );
    }
  } else if (screen.name === "lead") {
    const u = webApp?.initDataUnsafe?.user;
    content = (
      <LeadScreen
        product={byId(screen.id)}
        length={screen.length}
        initData={initData}
        inTelegram={inTelegram}
        defaultName={[u?.first_name, u?.last_name].filter(Boolean).join(" ")}
        showBack={showBack}
        onBack={back}
        onSent={() => webApp?.HapticFeedback?.notificationOccurred("success")}
        onCatalog={home}
      />
    );
  } else {
    content = (
      <AssistantScreen initData={initData} inTelegram={inTelegram} showBack={showBack} onBack={back} />
    );
  }

  // Keyed by stack depth: switching the diameter re-renders the product in place instead of sliding.
  const key = `${screen.name}-${depth}`;

  return (
    <LangProvider lang={lang}>
      <div className="tg-app mx-auto max-w-[560px]">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.main
            key={key}
            initial={reduce ? { opacity: 0 } : { opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, x: -16 }}
            transition={{ duration: 0.2, ease: [0.2, 0.8, 0.2, 1] }}
          >
            {content}
          </motion.main>
        </AnimatePresence>
      </div>
    </LangProvider>
  );
}
