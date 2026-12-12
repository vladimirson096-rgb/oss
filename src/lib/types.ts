export type ProductCategory = "implant" | "instrument" | "equipment";

/** Translations of the editable product texts. Russian is the base row; missing fields fall back to it. */
export type ProductTranslation = { name?: string; description?: string; specs?: Record<string, string> };
export type ProductI18n = Partial<Record<"uz", ProductTranslation>>;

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

/** Spec keys differ per language; these are the names a key may have. */
const SPEC_ALIASES = {
  lengths: ["Длины", "Длина", "Uzunliklar", "Uzunlik", "Lengths", "Length"],
  surface: ["Поверхность", "Sirt", "Surface"],
  material: ["Материал", "Material"],
} as const;

export function spec(p: Pick<Product, "specs">, key: keyof typeof SPEC_ALIASES): string | undefined {
  for (const k of SPEC_ALIASES[key]) if (p.specs[k]) return p.specs[k];
  return undefined;
}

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

/** Same in every language, edited once on the Russian tab. */
export const SHARED_CONTENT_KEYS = ["phone", "telegram", "email"] as const;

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
