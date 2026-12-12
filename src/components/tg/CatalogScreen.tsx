"use client";

import { AnimatePresence, motion } from "motion/react";
import { formatUzPhone, telHref } from "@/lib/format";
import { spec, type Product, type ProductCategory } from "@/lib/types";
import { LOCALES, LANG_LABEL, type Lang } from "@/i18n/config";
import { useDict, useLang } from "@/i18n/client";
import { IconBox, IconChat, IconSettings } from "./icons";
import { collarColor, groupByFamily } from "./model";
import { Collar, Price, Stock } from "./Price";

const TABS: ProductCategory[] = ["implant", "instrument", "equipment"];

type Props = {
  products: Product[];
  phone: string;
  tab: ProductCategory;
  onTab: (t: ProductCategory) => void;
  onOpen: (p: Product) => void;
  onLead: () => void;
  onAssistant: () => void;
  onLang: (l: Lang) => void;
};

export function CatalogScreen({ products, phone, tab, onTab, onOpen, onLead, onAssistant, onLang }: Props) {
  const t = useDict();
  const lang = useLang();
  const items = products.filter((p) => p.category === tab);
  const groups =
    tab === "implant"
      ? groupByFamily(items)
      : [{ family: t.catalog.categories[tab], items: [...items].sort((a, b) => a.sort - b.sort) }];

  return (
    <div className="pb-36">
      <header className="flex items-center justify-between px-4 pt-3 pb-3">
        <span className="wordmark text-[20px]">OSSTEM</span>
        <div className="flex items-center gap-3">
          <div role="group" aria-label={t.language} className="lang-seg">
            {LOCALES.map((l) => (
              <button
                key={l}
                type="button"
                lang={l}
                title={LANG_LABEL[l].name}
                aria-pressed={l === lang}
                data-testid={`tg-lang-${l}`}
                onClick={() => onLang(l)}
              >
                {LANG_LABEL[l].short}
              </button>
            ))}
          </div>
          <a
            href={telHref(phone)}
            className="tnum muted hidden min-h-[44px] items-center text-[13px] min-[400px]:flex"
          >
            {formatUzPhone(phone)}
          </a>
        </div>
      </header>

      <div className="px-4 pb-4">
        <div role="tablist" aria-label={t.tg.categories} className="seg-track">
          {TABS.map((tabId) => (
            <button
              key={tabId}
              type="button"
              role="tab"
              aria-selected={tab === tabId}
              className="seg-item"
              onClick={() => onTab(tabId)}
            >
              {tab === tabId && (
                <motion.span
                  layoutId="tg-seg"
                  className="seg-pill"
                  transition={{ type: "spring", stiffness: 480, damping: 38 }}
                />
              )}
              <span className="relative">{t.catalog.categories[tabId]}</span>
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.16 }}
        >
          {groups.length === 0 || items.length === 0 ? (
            <p className="muted px-5 pt-6 text-[15px]">{t.tg.empty}</p>
          ) : (
            groups.map((g, gi) => (
              <section key={g.family} className={`px-4 ${gi > 0 ? "pt-5" : ""}`}>
                <div className="flex items-baseline justify-between px-1 pb-2">
                  <h2 className="group-title">{g.family}</h2>
                  <span className="tnum muted text-[12px]">{t.tg.positions(g.items.length)}</span>
                </div>
                <ul className="group">
                  {g.items.map((p) => (
                    <li key={p.id}>
                      <button
                        type="button"
                        className="row"
                        onClick={() => onOpen(p)}
                        data-testid={`tg-product-${p.slug}`}
                      >
                        {p.category === "implant" ? (
                          <Collar color={collarColor(p.diameterMm)} />
                        ) : (
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center">
                            {p.category === "equipment" ? <IconSettings /> : <IconBox />}
                          </span>
                        )}
                        <span className="min-w-0 flex-1">
                          <span className="row-title tnum block">{p.name}</span>
                          <span className="row-sub tnum block truncate">
                            {p.category === "implant" ? (spec(p, "lengths") ?? "") : p.description}
                          </span>
                          <span className="mt-1 block">
                            <Stock inStock={p.inStock} />
                          </span>
                        </span>
                        <Price value={p.priceUzs} className="text-right text-[18px]" />
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ))
          )}
        </motion.div>
      </AnimatePresence>

      <nav className="bottom-bar" aria-label={t.tg.actions}>
        <div className="flex items-center justify-between gap-3">
          <span className="muted text-[12px]">{t.tg.warehouse}</span>
          <button
            type="button"
            onClick={onAssistant}
            className="flex min-h-[36px] items-center gap-1.5 text-[13px] font-bold"
          >
            <IconChat size={18} />
            {t.assistant.short}
          </button>
        </div>
        <button type="button" className="btn-primary mt-2" onClick={onLead}>
          {t.tg.openLead}
        </button>
      </nav>
    </div>
  );
}
