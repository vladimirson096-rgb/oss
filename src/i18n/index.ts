import type { Lang } from "./config";
import { ru, type Dict } from "./dict/ru";
import { uz } from "./dict/uz";

export type { Dict };
export * from "./config";

const DICTS: Record<Lang, Dict> = { ru, uz };

export function getDict(lang: Lang): Dict {
  return DICTS[lang];
}
