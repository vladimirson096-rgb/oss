import { describe, expect, it } from "vitest";
import {
  formatUzPhone,
  formatUzs,
  isValidUzPhone,
  nationalDigits,
  normalizeUzPhone,
  telHref,
} from "@/lib/format";

const NBSP = " ";

describe("formatUzs", () => {
  it("groups thousands with non-breaking spaces and adds сум", () => {
    expect(formatUzs(12_500_000)).toBe(`12${NBSP}500${NBSP}000${NBSP}сум`);
    expect(formatUzs(950)).toBe(`950${NBSP}сум`);
    expect(formatUzs(0)).toBe(`0${NBSP}сум`);
    expect(formatUzs(1_150_000_000)).toBe(`1${NBSP}150${NBSP}000${NBSP}000${NBSP}сум`);
  });
  it("rounds to whole sums", () => {
    expect(formatUzs(1999.6)).toBe(`2${NBSP}000${NBSP}сум`);
  });
});

describe("Uzbek phone numbers", () => {
  it.each([
    ["+998 (90) 123-45-67", "998901234567"],
    ["998901234567", "998901234567"],
    ["90 123 45 67", "998901234567"],
    ["+998 (71) 200-50-50", "998712005050"],
  ])("normalizes %s", (input, expected) => {
    expect(normalizeUzPhone(input)).toBe(expected);
  });

  it("rejects wrong length and unknown operator codes", () => {
    expect(isValidUzPhone("90123456")).toBe(false);
    expect(isValidUzPhone("+998 (11) 123-45-67")).toBe(false);
    expect(isValidUzPhone("+7 912 345 67 89")).toBe(false);
  });

  it("formats progressively as an input mask", () => {
    expect(formatUzPhone("")).toBe("");
    expect(formatUzPhone("9")).toBe("+998 (9");
    expect(formatUzPhone("90")).toBe("+998 (90)");
    expect(formatUzPhone("90123")).toBe("+998 (90) 123");
    expect(formatUzPhone("9012345")).toBe("+998 (90) 123-45");
    expect(formatUzPhone("901234567")).toBe("+998 (90) 123-45-67");
    expect(formatUzPhone("+998 (90) 123-45-6789")).toBe("+998 (90) 123-45-67");
  });

  it("survives typing digit by digit through the mask", () => {
    let value = "";
    for (const ch of "901234567") value = formatUzPhone(value + ch);
    expect(value).toBe("+998 (90) 123-45-67");
    value = "";
    for (const ch of "1112233") value = formatUzPhone(value + ch);
    expect(value).toBe("+998 (11) 122-33");
  });

  it("keeps 9 national digits", () => {
    expect(nationalDigits("+998 (93) 555-44-33")).toBe("935554433");
  });

  it("builds tel links", () => {
    expect(telHref("901234567")).toBe("tel:+998901234567");
    expect(telHref("123")).toBe("#");
  });
});
