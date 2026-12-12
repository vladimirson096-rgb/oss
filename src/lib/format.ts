const NBSP = " ";

const CURRENCY: Record<string, string> = { ru: "сум", uz: "soʻm" };

/** 12500000 -> "12 500 000" with non-breaking spaces. */
export function formatAmount(amount: number): string {
  const n = Math.round(Math.abs(amount));
  const grouped = String(n).replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
  return `${amount < 0 ? "-" : ""}${grouped}`;
}

/** 12500000 -> "12 500 000 сум" ("soʻm") with non-breaking spaces. */
export function formatUzs(amount: number, lang: string = "ru"): string {
  return `${formatAmount(amount)}${NBSP}${CURRENCY[lang] ?? CURRENCY.ru}`;
}

/** Mobile operators plus regional landline codes (71 Tashkent, 66 Samarkand, ...). */
export const UZ_OPERATOR_CODES = [
  "20",
  "33",
  "50",
  "55",
  "77",
  "88",
  "90",
  "91",
  "93",
  "94",
  "95",
  "97",
  "98",
  "99",
  "61",
  "62",
  "65",
  "66",
  "67",
  "69",
  "71",
  "72",
  "73",
  "74",
  "75",
  "76",
  "79",
] as const;

/** Keeps the 9 national digits: "+998 (90) 123-45-67" -> "901234567". */
export function nationalDigits(input: string): string {
  let d = input.replace(/\D/g, "");
  // "+998 (9" from the mask, or a pasted "998901234567".
  if (input.trim().startsWith("+998") || (d.startsWith("998") && d.length > 9)) d = d.slice(3);
  return d.slice(0, 9);
}

/** Returns "998901234567" or null when the number is not a valid Uzbek mobile/landline. */
export function normalizeUzPhone(input: string): string | null {
  const raw = input.replace(/\D/g, "");
  // Exactly 9 national digits, or 998 + 9 digits. Anything else is a foreign or broken number.
  if (!(raw.length === 9 || (raw.length === 12 && raw.startsWith("998")))) return null;
  const d = raw.slice(-9);
  if (!(UZ_OPERATOR_CODES as readonly string[]).includes(d.slice(0, 2))) return null;
  return `998${d}`;
}

export function isValidUzPhone(input: string): boolean {
  return normalizeUzPhone(input) !== null;
}

/** Formats partial or full input as "+998 (90) 123-45-67". Used as an input mask. */
export function formatUzPhone(input: string): string {
  const d = nationalDigits(input);
  if (d.length === 0) return "";
  let out = "+998 (" + d.slice(0, 2);
  if (d.length >= 2) out += ")";
  if (d.length > 2) out += " " + d.slice(2, 5);
  if (d.length > 5) out += "-" + d.slice(5, 7);
  if (d.length > 7) out += "-" + d.slice(7, 9);
  return out;
}

/** "998901234567" -> "tel:+998901234567" */
export function telHref(phone: string): string {
  const n = normalizeUzPhone(phone);
  return n ? `tel:+${n}` : "#";
}

/**
 * Opens the bot's main Mini App directly (enabled in @BotFather → Configure Mini App).
 * The payload arrives in initData as start_param and tells where the visitor came from.
 */
export function telegramBotLink(username: string, payload = "site"): string {
  return `https://t.me/${username.replace(/^@/, "")}?startapp=${encodeURIComponent(payload)}`;
}
