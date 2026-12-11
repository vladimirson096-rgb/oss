import { afterEach, describe, expect, it } from "vitest";
import { buildPrompt, directThreshold } from "@/lib/assistant/assistant";
import { parseDecision, providerChain, runAgent } from "@/lib/assistant/llm";
import { rateLimit } from "@/lib/rate-limit";

const env = { ...process.env };
afterEach(() => {
  process.env = { ...env };
});

describe("parseDecision", () => {
  it("reads a KB match", () => {
    expect(parseDecision('{"match_id": 3, "answer": null, "store": true}')).toEqual({
      matchId: 3,
      answer: null,
      store: true,
    });
  });
  it("reads a new answer and strips code fences", () => {
    expect(parseDecision('```json\n{"match_id": null, "answer": " Да ", "store": false}\n```')).toEqual({
      matchId: null,
      answer: "Да",
      store: false,
    });
  });
  it("throws on empty decisions", () => {
    expect(() => parseDecision('{"match_id": null, "answer": ""}')).toThrow();
  });
});

describe("providerChain", () => {
  it("uses mock alone", () => {
    process.env.LLM_PROVIDER = "mock";
    expect(providerChain()).toEqual(["mock"]);
  });
  it("adds Groq as fallback only when its key is set", () => {
    process.env.LLM_PROVIDER = "gemini";
    delete process.env.GROQ_API_KEY;
    expect(providerChain()).toEqual(["gemini"]);
    process.env.GROQ_API_KEY = "x";
    expect(providerChain()).toEqual(["gemini", "groq"]);
  });
});

describe("mock agent", () => {
  it("matches a KB candidate above 0.3 and answers otherwise", async () => {
    process.env.LLM_PROVIDER = "mock";
    const withMatch = buildPrompt("Цена импланта?", [
      { id: 5, question: "Сколько стоит имплант?", answer: "...", score: 0.5 },
    ]);
    expect((await runAgent({ system: "", prompt: withMatch })).decision.matchId).toBe(5);
    const noMatch = buildPrompt("Есть ли пьезохирургия?", []);
    expect((await runAgent({ system: "", prompt: noMatch })).decision.answer).toContain(
      "Есть ли пьезохирургия?",
    );
  });
  it("does not store greetings", async () => {
    process.env.LLM_PROVIDER = "mock";
    const { decision } = await runAgent({ system: "", prompt: buildPrompt("Привет!", []) });
    expect(decision.store).toBe(false);
  });
});

describe("threshold and rate limit", () => {
  it("defaults to 0.6 and accepts valid overrides", () => {
    delete process.env.KB_MATCH_THRESHOLD;
    expect(directThreshold()).toBe(0.6);
    process.env.KB_MATCH_THRESHOLD = "0.7";
    expect(directThreshold()).toBe(0.7);
    process.env.KB_MATCH_THRESHOLD = "abc";
    expect(directThreshold()).toBe(0.6);
  });
  it("limits per window", () => {
    const t = 1000;
    for (let i = 0; i < 3; i++) expect(rateLimit("k", 3, 60_000, t)).toBe(true);
    expect(rateLimit("k", 3, 60_000, t)).toBe(false);
    expect(rateLimit("k", 3, 60_000, t + 60_001)).toBe(true);
  });
});
