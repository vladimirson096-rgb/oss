import type { Product } from "@/lib/types";

const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

/** Line drawings per product kind. Matched by slug, falls back to category. */
export function ProductGlyph({ product, className = "" }: { product: Product; className?: string }) {
  const s = product.slug;
  let body: React.ReactNode;

  if (s.includes("unit")) {
    body = (
      <>
        <path {...stroke} d="M10 50 Q14 34 30 32 L46 30 Q52 30 52 36 L52 40 L24 44 Q18 46 16 52 Z" />
        <path {...stroke} d="M30 52 V58 M20 58 H44" />
        <path {...stroke} d="M44 30 V14 Q44 10 48 10 H56" />
        <circle {...stroke} cx="58" cy="12" r="4" />
      </>
    );
  } else if (s.includes("autoclave")) {
    body = (
      <>
        <rect {...stroke} x="8" y="16" width="48" height="38" rx="5" />
        <circle {...stroke} cx="28" cy="35" r="11" />
        <path {...stroke} d="M46 24 H50 M46 30 H50 M46 36 H50" />
      </>
    );
  } else if (s.includes("physio")) {
    body = (
      <>
        <rect {...stroke} x="6" y="28" width="34" height="24" rx="4" />
        <path {...stroke} d="M12 36 H26 M12 42 H20" />
        <path {...stroke} d="M40 40 Q52 40 54 28 L58 12" />
        <path {...stroke} d="M55 10 L61 14" />
      </>
    );
  } else if (s.includes("cbct")) {
    body = (
      <>
        <path {...stroke} d="M14 56 V12 H22 V56" />
        <path {...stroke} d="M22 18 H50 Q56 18 56 24 V30 M22 30 H42" />
        <path {...stroke} d="M36 30 Q30 40 36 48 M50 30 Q56 40 50 48" />
        <path {...stroke} d="M8 56 H30" />
      </>
    );
  } else if (s.includes("torque")) {
    body = (
      <>
        <circle {...stroke} cx="22" cy="22" r="10" />
        <path {...stroke} d="M29 29 L54 54" />
        <path {...stroke} d="M18 22 H26 M22 18 V26" />
      </>
    );
  } else if (s.includes("sinus")) {
    body = (
      <>
        <path {...stroke} d="M10 54 L40 24 Q46 18 52 12" />
        <path {...stroke} d="M18 54 L46 26" />
        <path {...stroke} d="M50 8 Q58 12 54 18" />
      </>
    );
  } else {
    body = (
      <>
        <rect {...stroke} x="8" y="14" width="48" height="36" rx="4" />
        <path {...stroke} d="M16 24 V40 M24 22 V42 M32 26 V38 M40 22 V42 M48 24 V40" />
      </>
    );
  }

  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      {body}
    </svg>
  );
}
