import type { Product } from "@/lib/types";

/** Diameter colours from the Sleek design (anodized collar). */
export function collarColor(d: number | null): string {
  if (d == null) return "#5b6470";
  if (d <= 3.5) return "#8b5cf6";
  if (d <= 4.0) return "#d9a21b";
  if (d <= 4.5) return "#2f6fe4";
  return "#1b3a9e";
}

/** "TS III SA Ø 4.0" and "DP Conical 4.0" -> "TS III SA" / "DP Conical". */
export function familyOf(p: Product): string {
  if (p.category !== "implant") return p.name;
  return (
    p.name.replace(/\s*(?:Ø\s*)?\d+(?:[.,]\d+)?(?:\s*[×x]\s*\d+(?:[.,]\d+)?)?\s*$/u, "").trim() || p.name
  );
}

/** "7, 8.5, 10 мм" -> ["7", "8.5", "10"]. */
export function lengthsOf(p: Product): string[] {
  const raw = p.specs["Длины"] ?? p.specs["Длина"] ?? "";
  return raw.match(/\d+(?:[.,]\d+)?/g)?.map((v) => v.replace(",", ".")) ?? [];
}

export function positionsLabel(n: number): string {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return `${n} позиция`;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return `${n} позиции`;
  return `${n} позиций`;
}

export function groupByFamily(items: Product[]): { family: string; items: Product[] }[] {
  const map = new Map<string, Product[]>();
  for (const p of items) {
    const f = familyOf(p);
    map.set(f, [...(map.get(f) ?? []), p]);
  }
  return [...map.entries()].map(([family, list]) => ({
    family,
    items: list.sort((a, b) => (a.diameterMm ?? 0) - (b.diameterMm ?? 0) || a.sort - b.sort),
  }));
}
