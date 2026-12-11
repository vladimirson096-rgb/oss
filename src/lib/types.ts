export type ProductCategory = "implant" | "instrument" | "equipment";

export type Product = {
  id: number;
  slug: string;
  category: ProductCategory;
  name: string;
  brand: string;
  description: string;
  specs: Record<string, string>;
  priceUzs: number;
  diameterMm: number | null;
  inStock: boolean;
  sort: number;
};

export type SiteContent = {
  heroTitle: string;
  heroLead: string;
  heroNote: string;
  phone: string;
  telegram: string;
  email: string;
  address: string;
  hours: string;
  steps: { title: string; text: string }[];
};

export type FaqItem = { id: number; question: string; answer: string };

export type AssistantSource = "kb" | "ai" | "fallback";

export const CATEGORY_LABEL: Record<ProductCategory, string> = {
  implant: "Импланты",
  instrument: "Инструменты",
  equipment: "Оборудование",
};

/** Anodized colour per implant diameter, same coding as on the abutments. */
export function diameterColor(d: number | null): string {
  if (d == null) return "var(--color-titanium)";
  if (d <= 3.5) return "var(--color-violet)";
  if (d <= 4.0) return "var(--color-gold)";
  if (d <= 4.5) return "var(--color-cobalt)";
  return "var(--color-cobalt-deep)";
}
