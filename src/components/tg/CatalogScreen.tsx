"use client";

import { AnimatePresence, motion } from "motion/react";
import { formatUzPhone, telHref } from "@/lib/format";
import { CATEGORY_LABEL, type Product, type ProductCategory } from "@/lib/types";
import { IconBox, IconChat, IconSettings } from "./icons";
import { collarColor, groupByFamily, positionsLabel } from "./model";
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
};

export function CatalogScreen({ products, phone, tab, onTab, onOpen, onLead, onAssistant }: Props) {
  const items = products.filter((p) => p.category === tab);
  const groups =
    tab === "implant"
      ? groupByFamily(items)
      : [{ family: CATEGORY_LABEL[tab], items: [...items].sort((a, b) => a.sort - b.sort) }];

  return (
    <div className="pb-36">
      <header className="flex items-center justify-between px-4 pt-3 pb-3">
        <span className="wordmark text-[20px]">OSSTEM</span>
        <a href={telHref(phone)} className="tnum muted flex min-h-[44px] items-center text-[13px]">
          {formatUzPhone(phone)}
        </a>
      </header>

      <div className="px-4 pb-4">
        <div role="tablist" aria-label="Категории" className="seg-track">
          {TABS.map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === t}
              className="seg-item"
              onClick={() => onTab(t)}
            >
              {tab === t && (
                <motion.span
                  layoutId="tg-seg"
                  className="seg-pill"
                  transition={{ type: "spring", stiffness: 480, damping: 38 }}
                />
              )}
              <span className="relative">{CATEGORY_LABEL[t]}</span>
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
            <p className="muted px-5 pt-6 text-[15px]">В этой категории пока нет товаров.</p>
          ) : (
            groups.map((g, gi) => (
              <section key={g.family} className={`px-4 ${gi > 0 ? "pt-5" : ""}`}>
                <div className="flex items-baseline justify-between px-1 pb-2">
                  <h2 className="group-title">{g.family}</h2>
                  <span className="tnum muted text-[12px]">{positionsLabel(g.items.length)}</span>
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
                            {p.category === "implant" ? (p.specs["Длины"] ?? "") : p.description}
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

      <nav className="bottom-bar" aria-label="Действия">
        <div className="flex items-center justify-between gap-3">
          <span className="muted text-[12px]">Склад в Ташкенте</span>
          <button
            type="button"
            onClick={onAssistant}
            className="flex min-h-[36px] items-center gap-1.5 text-[13px] font-bold"
          >
            <IconChat size={18} />
            AI-ассистент
          </button>
        </div>
        <button type="button" className="btn-primary mt-2" onClick={onLead}>
          Открыть заявку на склад
        </button>
      </nav>
    </div>
  );
}
