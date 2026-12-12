"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "motion/react";
import { formatUzs } from "@/lib/format";
import { requestQuote } from "@/lib/events";
import { useDict, useLang } from "@/i18n/client";
import { diameterColor, type Product } from "@/lib/types";

export function ProductModal({ product, onClose }: { product: Product | null; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const t = useDict();
  const lang = useLang();

  useEffect(() => {
    if (!product) return;
    const prev = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      prev?.focus();
    };
  }, [product, onClose]);

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          className="fixed inset-0 z-[60] flex items-end justify-center md:items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <button
            type="button"
            aria-label={t.catalog.close}
            tabIndex={-1}
            className="bg-ink/45 absolute inset-0 cursor-default"
            onClick={onClose}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-title"
            className="bg-paper relative max-h-[90svh] w-full max-w-[640px] overflow-y-auto rounded-t-[var(--radius-l)] p-6 md:rounded-[var(--radius-l)] md:p-9"
            initial={{ y: 40, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 30, opacity: 0 }}
            transition={{ type: "spring", stiffness: 380, damping: 34 }}
          >
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              className="text-ink-soft hover:text-ink absolute top-5 right-5 p-1"
              aria-label={t.catalog.closeCard}
            >
              <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden>
                <path
                  d="M5 5 L17 17 M17 5 L5 17"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </button>

            <p className="text-ink-soft flex items-center gap-2 text-sm">
              {product.diameterMm != null && (
                <span
                  className="inline-block h-3 w-3 rounded-full"
                  style={{ background: diameterColor(product.diameterMm) }}
                  aria-hidden
                />
              )}
              {t.catalog.categories[product.category]}
            </p>
            <h3
              id="product-title"
              className="t-h2 mt-2 pr-8 break-words hyphens-auto text-[clamp(1.5rem,1.2rem+1.2vw,2.1rem)]"
            >
              {product.name}
            </h3>
            <p className="text-ink-soft mt-4 max-w-[58ch]">{product.description}</p>

            <dl className="border-ink/10 mt-7 divide-y divide-[color:rgb(16_42_58/0.08)] border-y">
              {Object.entries(product.specs).map(([k, v]) => (
                <div key={k} className="grid grid-cols-[minmax(120px,40%)_1fr] gap-4 py-3 text-[15px]">
                  <dt className="text-ink-soft">{k}</dt>
                  <dd className="tabular">{v}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="tabular font-display text-2xl font-semibold">
                  {formatUzs(product.priceUzs, lang)}
                </p>
                <p className={`mt-1 text-sm ${product.inStock ? "text-ok" : "text-titanium"}`}>
                  {product.inStock ? t.catalog.inStockWarehouse : t.catalog.onOrder}
                </p>
              </div>
              <button
                type="button"
                className="press bg-brand hover:bg-brand-deep h-12 text-white rounded-full px-7 font-semibold transition-colors"
                onClick={() => {
                  onClose();
                  requestQuote(product.slug);
                }}
              >
                {t.catalog.quote}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
