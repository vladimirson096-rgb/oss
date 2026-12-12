"use client";

import { formatAmount } from "@/lib/format";
import { useDict } from "@/i18n/client";

/** "1 150 000" set large, the currency small, as in the Sleek design. */
export function Price({ value, className = "" }: { value: number; className?: string }) {
  const t = useDict();
  return (
    <span className={`whitespace-nowrap ${className}`}>
      <span className="price">{formatAmount(value)}</span>
      <span className="price-unit">{t.currency}</span>
    </span>
  );
}

export function Stock({ inStock }: { inStock: boolean }) {
  const t = useDict();
  return (
    <span className="stock">
      <span className={inStock ? "stock-dot" : "stock-ring"} aria-hidden />
      {inStock ? t.catalog.inStock : t.catalog.onOrder}
    </span>
  );
}

export function Collar({ color, ring = false }: { color: string; ring?: boolean }) {
  const style = { ["--collar" as string]: color };
  return ring ? (
    <span className="collar-ring" style={style} aria-hidden>
      <span />
    </span>
  ) : (
    <span className="collar" style={style} aria-hidden />
  );
}
