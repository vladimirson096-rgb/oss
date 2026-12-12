import { describe, expect, it } from "vitest";
import { LOCALES, pickFromAcceptLanguage, toLang } from "@/i18n/config";
import { getDict } from "@/i18n";
import { formatUzs } from "@/lib/format";
import { detectQuestionLang } from "@/lib/assistant/lang";

describe("pickFromAcceptLanguage", () => {
  it("picks the highest-ranked supported language", () => {
    expect(pickFromAcceptLanguage("uz-UZ,uz;q=0.9,ru;q=0.8")).toBe("uz");
    expect(pickFromAcceptLanguage("en-US,en;q=0.9,ru;q=0.8")).toBe("ru");
    expect(pickFromAcceptLanguage("ru-RU,ru;q=0.9,en-US;q=0.8")).toBe("ru");
    expect(pickFromAcceptLanguage("de-DE,de;q=0.9,uz;q=0.5")).toBe("uz");
    expect(pickFromAcceptLanguage("ru;q=0.3,uz;q=0.7")).toBe("uz");
  });
  it("returns null without a supported language", () => {
    expect(pickFromAcceptLanguage("de-DE,fr;q=0.8")).toBeNull();
    expect(pickFromAcceptLanguage("en-US,en;q=0.9")).toBeNull();
    expect(pickFromAcceptLanguage("")).toBeNull();
    expect(pickFromAcceptLanguage(null)).toBeNull();
  });
});

describe("toLang", () => {
  it("falls back to Russian", () => {
    expect(toLang("uz")).toBe("uz");
    expect(toLang("de")).toBe("ru");
    expect(toLang(undefined)).toBe("ru");
  });
});

describe("dictionaries", () => {
  const shape = (v: unknown): unknown =>
    typeof v === "function"
      ? "fn"
      : Array.isArray(v)
        ? v.map(shape)
        : v && typeof v === "object"
          ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, shape(x)]))
          : typeof v;

  it("all languages have the same keys and no empty strings", () => {
    const ru = shape(getDict("ru"));
    for (const l of LOCALES) {
      expect(shape(getDict(l))).toEqual(ru);
      const empty = JSON.stringify(getDict(l)).match(/:""/g);
      expect(empty).toBeNull();
    }
  });

  it("Uzbek uses the modifier letter for oʻ and gʻ, not ASCII apostrophes", () => {
    const text = JSON.stringify(getDict("uz"));
    expect(text).not.toMatch(/[og]['’‘`]/i);
  });
});

describe("formatUzs per language", () => {
  it("uses the local currency name", () => {
    expect(formatUzs(1_150_000, "ru")).toBe("1\u00a0150\u00a0000\u00a0сум");
    expect(formatUzs(1_150_000, "uz")).toBe("1\u00a0150\u00a0000\u00a0soʻm");
    expect(formatUzs(1_150_000)).toBe("1\u00a0150\u00a0000\u00a0сум");
  });
});

describe("detectQuestionLang", () => {
  it("recognises Russian and Uzbek", () => {
    expect(detectQuestionLang("Сколько стоит имплант?")).toBe("ru");
    expect(detectQuestionLang("Implant qancha turadi?")).toBe("uz");
    expect(detectQuestionLang("Samarqandga yetkazib berish bormi?")).toBe("uz");
    expect(detectQuestionLang("Toʻlov kartasi bilan boʻladimi?")).toBe("uz");
    // English is not a site language: the page language decides.
    expect(detectQuestionLang("How much does an implant cost?")).toBeNull();
  });
  it("is unsure on bare model names", () => {
    expect(detectQuestionLang("DP-U5")).toBeNull();
    expect(detectQuestionLang("4.0")).toBeNull();
  });
});
