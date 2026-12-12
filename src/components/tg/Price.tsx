import { formatUzs } from "@/lib/format";

/** "1 150 000" set large, "сум" small, as in the Sleek design. */
export function Price({ value, className = "" }: { value: number; className?: string }) {
  const number = formatUzs(value).replace(/ сум$/, "");
  return (
    <span className={`whitespace-nowrap ${className}`}>
      <span className="price">{number}</span>
      <span className="price-unit">сум</span>
    </span>
  );
}

export function Stock({ inStock }: { inStock: boolean }) {
  return (
    <span className="stock">
      <span className={inStock ? "stock-dot" : "stock-ring"} aria-hidden />
      {inStock ? "В наличии" : "Под заказ, 2–3 недели"}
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
