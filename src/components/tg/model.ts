import { spec, type Product } from "@/lib/types";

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

/** "7, 8.5, 10 мм" -> ["7", "8.5", "10"]. Works for any language of the spec key. */
export function lengthsOf(p: Product): string[] {
  const raw = spec(p, "lengths") ?? "";
  return raw.match(/\d+(?:[.,]\d+)?/g)?.map((v) => v.replace(",", ".")) ?? [];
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
