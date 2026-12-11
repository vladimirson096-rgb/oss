import "server-only";
import { seedContent, seedKb, seedProducts } from "@/data/seed";
import type { FaqItem, Product, SiteContent } from "@/lib/types";

// Stage 2: static data. Replaced by Neon queries in stage 5.

export async function getSiteContent(): Promise<SiteContent> {
  return seedContent;
}

export async function getProducts(): Promise<Product[]> {
  return seedProducts.map((p, i) => ({ ...p, id: i + 1 }));
}

export async function getFaq(): Promise<FaqItem[]> {
  return seedKb
    .filter((k) => k.showInFaq)
    .map((k, i) => ({ id: i + 1, question: k.question, answer: k.answer }));
}
