"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { Product, ProductCategory } from "@/lib/types";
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

export function MiniApp({ products, phone }: { products: Product[]; phone: string }) {
  const { webApp, initData, inTelegram } = useTelegram();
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
  );
}
