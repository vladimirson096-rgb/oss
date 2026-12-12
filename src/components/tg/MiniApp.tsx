"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AssistantChat } from "@/components/assistant/AssistantChat";
import { Collapse } from "@/components/admin/ui";
import { LeadForm } from "@/components/site/LeadForm";
import { Logo } from "@/components/site/Logo";
import { formatUzPhone, formatUzs, telHref } from "@/lib/format";
import { CATEGORY_LABEL, diameterColor, type Product, type ProductCategory } from "@/lib/types";
import { useTelegram } from "./useTelegram";

type Tab = "catalog" | "assistant" | "lead";
const TABS: { id: Tab; label: string }[] = [
  { id: "catalog", label: "Каталог" },
  { id: "assistant", label: "Ассистент" },
  { id: "lead", label: "Заявка" },
];

export function MiniApp({ products, phone }: { products: Product[]; phone: string }) {
  const { webApp, initData, inTelegram } = useTelegram();
  const [tab, setTab] = useState<Tab>("catalog");
  const [openId, setOpenId] = useState<number | null>(null);
  const [orderSlug, setOrderSlug] = useState("");

  const groups = useMemo(() => {
    const order: ProductCategory[] = ["implant", "instrument", "equipment"];
    return order.map((c) => ({ c, items: products.filter((p) => p.category === c) }));
  }, [products]);

  const goLead = useCallback(() => {
    webApp?.HapticFeedback?.selectionChanged();
    setTab("lead");
  }, [webApp]);

  // Telegram's native bottom button opens the order form from the catalog.
  useEffect(() => {
    const mb = webApp?.MainButton;
    if (!mb) return;
    if (tab === "catalog") {
      mb.setText("Оставить заявку");
      mb.show();
      mb.onClick(goLead);
    } else {
      mb.hide();
    }
    return () => mb.offClick(goLead);
  }, [webApp, tab, goLead]);

  return (
    <div
      className="mx-auto flex max-w-[560px] flex-col"
      // Telegram sets --tg-viewport-stable-height; 100vh covers old WebViews that lack svh.
      style={{ height: "var(--tg-viewport-stable-height, 100vh)" }}
    >
      <header className="flex items-center justify-between px-4 pt-4 pb-3">
        <Logo />
        <a href={telHref(phone)} className="tabular text-xs whitespace-nowrap opacity-70">
          {formatUzPhone(phone)}
        </a>
      </header>

      <div
        role="tablist"
        aria-label="Разделы"
        className="bg-paper-deep mx-4 grid grid-cols-3 rounded-[12px] p-1"
      >
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className="relative rounded-[9px] py-2 text-sm font-medium"
          >
            {tab === t.id && (
              <motion.span
                layoutId="tg-tab"
                className="absolute inset-0 rounded-[9px] bg-[var(--tg-theme-bg-color,#fff)] shadow-sm"
                transition={{ type: "spring", stiffness: 450, damping: 36 }}
              />
            )}
            <span className="relative">{t.label}</span>
          </button>
        ))}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto" data-testid="tg-panel">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={tab}
            className={tab === "assistant" ? "h-full" : undefined}
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.18 }}
          >
            {tab === "catalog" && (
              <div className="px-4 pt-4 pb-24">
                {groups.map(({ c, items }) => (
                  <section key={c} className="mb-6">
                    <h2 className="font-display mb-2 text-[15px] font-medium opacity-70">
                      {CATEGORY_LABEL[c]}
                    </h2>
                    <ul className="bg-paper-deep divide-ink/10 divide-y overflow-hidden rounded-[14px]">
                      {items.map((p) => (
                        <li key={p.id}>
                          <button
                            type="button"
                            aria-expanded={openId === p.id}
                            onClick={() => setOpenId(openId === p.id ? null : p.id)}
                            className="flex w-full items-center gap-3 px-4 py-3.5 text-left"
                          >
                            {p.diameterMm != null && (
                              <span
                                className="h-3 w-3 shrink-0 rounded-full"
                                style={{ background: diameterColor(p.diameterMm) }}
                                aria-hidden
                              />
                            )}
                            <span className="min-w-0 flex-1">
                              <span className="block truncate font-medium">{p.name}</span>
                              <span className="block text-xs opacity-60">
                                {p.inStock ? "В наличии" : "Под заказ"}
                              </span>
                            </span>
                            <span className="tabular shrink-0 text-[15px] font-semibold">
                              {formatUzs(p.priceUzs)}
                            </span>
                          </button>
                          <Collapse open={openId === p.id}>
                            <div className="px-4 pb-4 text-sm">
                              <p className="opacity-75">{p.description}</p>
                              <dl className="mt-3 grid gap-1">
                                {Object.entries(p.specs).map(([k, v]) => (
                                  <div key={k} className="flex justify-between gap-4">
                                    <dt className="opacity-60">{k}</dt>
                                    <dd className="tabular text-right">{v}</dd>
                                  </div>
                                ))}
                              </dl>
                              <button
                                type="button"
                                onClick={() => {
                                  setOrderSlug(p.slug);
                                  goLead();
                                }}
                                className="mt-4 h-10 w-full rounded-[10px] bg-[var(--tg-theme-button-color,#2c6fb7)] font-semibold text-[var(--tg-theme-button-text-color,#fff)]"
                              >
                                Заказать
                              </button>
                            </div>
                          </Collapse>
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
              </div>
            )}

            {tab === "assistant" && (
              <div className="flex h-full flex-col">
                <AssistantChat channel={inTelegram ? "telegram" : "web"} initData={initData} />
              </div>
            )}

            {tab === "lead" && (
              <div className="px-4 pt-5 pb-10">
                <p className="mb-5 text-sm opacity-70">Менеджер перезвонит в рабочее время и пришлёт счёт.</p>
                <LeadForm
                  tone="telegram"
                  products={products.map((p) => ({ slug: p.slug, name: p.name }))}
                  initialProduct={orderSlug}
                  channel={inTelegram ? "telegram" : "web"}
                  initData={initData}
                  onSent={() => webApp?.HapticFeedback?.notificationOccurred("success")}
                />
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
