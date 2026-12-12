"use client";

import { useMemo, useState } from "react";
import { LineReveal } from "./LineReveal";
import { AnimatePresence, motion } from "motion/react";
import { formatUzs } from "@/lib/format";
import { useDict, useLang } from "@/i18n/client";
import { diameterColor, spec, type Product, type ProductCategory } from "@/lib/types";
import { ProductGlyph } from "./ProductGlyph";
import { ProductModal } from "./ProductModal";

const TABS: ProductCategory[] = ["implant", "instrument", "equipment"];

function Stock({ inStock }: { inStock: boolean }) {
  const t = useDict();
  return (
    <span className={`text-sm ${inStock ? "text-ok" : "text-titanium"}`}>
      {inStock ? t.catalog.inStock : t.catalog.onOrder}
    </span>
  );
}

export function Catalog({ products }: { products: Product[] }) {
  const [tab, setTab] = useState<ProductCategory>("implant");
  const [selected, setSelected] = useState<Product | null>(null);
  const t = useDict();

  const items = useMemo(
    () => products.filter((p) => p.category === tab).sort((a, b) => a.sort - b.sort),
    [products, tab],
  );

  return (
    <section id="catalog" aria-labelledby="catalog-title" className="bg-paper-deep py-24 md:py-32">
      <div className="mx-auto max-w-[1240px] px-5 md:px-8">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <div>
            <p className="t-eyebrow">{t.catalog.eyebrow}</p>
            <LineReveal id="catalog-title" className="t-h2 mt-3 max-w-[18ch]">
              {t.catalog.title}
            </LineReveal>
            <p className="text-ink-soft mt-4 max-w-[56ch]">{t.catalog.lead}</p>
          </div>

          <div
            role="tablist"
            aria-label={t.catalog.tabs}
            className="flex rounded-full bg-white p-1 shadow-[0_1px_2px_rgba(18,20,24,0.06)]"
          >
            {TABS.map((tabId) => (
              <button
                key={tabId}
                role="tab"
                id={`tab-${tabId}`}
                aria-selected={tab === tabId}
                aria-controls="catalog-panel"
                onClick={() => setTab(tabId)}
                className={`relative rounded-full px-4 py-2.5 text-sm font-medium transition-colors md:px-5 ${
                  tab === tabId ? "text-white" : "text-ink-soft hover:text-ink"
                }`}
              >
                {tab === tabId && (
                  <motion.span
                    layoutId="catalog-tab"
                    className="bg-brand absolute inset-0 rounded-full"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  />
                )}
                <span className="relative">{t.catalog.categories[tabId]}</span>
              </button>
            ))}
          </div>
        </div>

        <div id="catalog-panel" role="tabpanel" aria-labelledby={`tab-${tab}`} className="mt-12">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22 }}
            >
              {tab === "implant" ? (
                <ImplantTable items={items} onOpen={setSelected} />
              ) : (
                <ProductRows items={items} onOpen={setSelected} />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <ProductModal product={selected} onClose={() => setSelected(null)} />
    </section>
  );
}

function ImplantTable({ items, onOpen }: { items: Product[]; onOpen: (p: Product) => void }) {
  const t = useDict();
  const lang = useLang();
  return (
    <div className="relative overflow-x-auto">
      <table className="w-full min-w-[640px] border-collapse text-left">
        <thead>
          <tr className="text-ink-soft border-ink/15 border-b text-sm">
            <th scope="col" className="py-3 pr-4 font-normal">
              {t.catalog.diameter}
            </th>
            <th scope="col" className="py-3 pr-4 font-normal">
              {t.catalog.model}
            </th>
            <th scope="col" className="py-3 pr-4 font-normal">
              {t.catalog.lengths}
            </th>
            <th scope="col" className="py-3 pr-4 font-normal">
              {t.catalog.stock}
            </th>
            <th scope="col" className="py-3 pr-4 text-right font-normal">
              {t.catalog.unitPrice}
            </th>
            <th scope="col" className="py-3">
              <span className="sr-only">{t.catalog.action}</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {items.map((p) => (
            <tr
              key={p.id}
              className="border-ink/10 hover:bg-paper/70 cursor-pointer border-b transition-colors"
              onClick={() => onOpen(p)}
            >
              <td className="py-5 pr-4">
                <span className="tabular inline-flex items-center gap-2.5 font-medium">
                  <span
                    className="inline-block h-4 w-4 rounded-full"
                    style={{ background: diameterColor(p.diameterMm) }}
                    aria-hidden
                  />
                  Ø {p.diameterMm?.toFixed(1)}
                </span>
              </td>
              <td className="py-5 pr-4">
                <span className="font-display text-[17px]">{p.name}</span>
              </td>
              <td className="tabular text-ink-soft py-5 pr-4">{spec(p, "lengths")}</td>
              <td className="py-5 pr-4">
                <Stock inStock={p.inStock} />
              </td>
              <td className="tabular py-5 pr-4 text-right text-lg font-semibold whitespace-nowrap">
                {formatUzs(p.priceUzs, lang)}
              </td>
              <td className="py-5 text-right">
                <button
                  type="button"
                  className="text-brand font-semibold underline-offset-4 hover:underline"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpen(p);
                  }}
                  aria-label={`${t.catalog.more}: ${p.name}`}
                >
                  {t.catalog.more}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ProductRows({ items, onOpen }: { items: Product[]; onOpen: (p: Product) => void }) {
  const lang = useLang();
  return (
    <ul className="divide-ink/10 border-ink/10 divide-y border-y">
      {items.map((p) => (
        <li key={p.id}>
          <button
            type="button"
            onClick={() => onOpen(p)}
            className="group grid w-full grid-cols-[56px_1fr] items-center gap-x-5 gap-y-3 py-6 text-left md:grid-cols-[72px_1fr_auto]"
          >
            <ProductGlyph
              product={p}
              className="text-ink-soft group-hover:text-ink h-14 w-14 transition-colors md:h-[72px] md:w-[72px]"
            />
            <span>
              <span className="font-display block text-[19px] leading-snug">{p.name}</span>
              <span className="text-ink-soft mt-1 block max-w-[60ch] text-[15px]">{p.description}</span>
              <span className="mt-2 block">
                <Stock inStock={p.inStock} />
              </span>
            </span>
            <span className="tabular col-start-2 text-xl font-semibold whitespace-nowrap md:col-start-3 md:text-right">
              {formatUzs(p.priceUzs, lang)}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
