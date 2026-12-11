import "server-only";
import { GoogleGenAI, Type } from "@google/genai";

/** What the agent returns: either a pointer to an existing KB entry or a new answer. */
export type AgentDecision = {
  matchId: number | null;
  answer: string | null;
  /** false for greetings and off-topic messages: they are not stored in the KB. */
  store: boolean;
};

export type AgentInput = { system: string; prompt: string };

type Provider = "gemini" | "groq" | "mock";

const TIMEOUT_MS = 15_000;

export function parseDecision(raw: string): AgentDecision {
  const text = raw.trim().replace(/^```(?:json)?\s*|\s*```$/g, "");
  const j = JSON.parse(text) as { match_id?: unknown; answer?: unknown; store?: unknown };
  const matchId = typeof j.match_id === "number" && Number.isInteger(j.match_id) ? j.match_id : null;
  const answer = typeof j.answer === "string" && j.answer.trim() ? j.answer.trim() : null;
  if (matchId == null && answer == null) throw new Error("LLM returned neither match_id nor answer");
  return { matchId, answer, store: j.store !== false };
}

async function gemini({ system, prompt }: AgentInput): Promise<AgentDecision> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY is not set");
  const ai = new GoogleGenAI({ apiKey });
  const res = await ai.models.generateContent({
    model: process.env.GEMINI_MODEL || "gemini-3.1-flash-lite",
    contents: prompt,
    config: {
      systemInstruction: system,
      temperature: 0.3,
      maxOutputTokens: 800,
      abortSignal: AbortSignal.timeout(TIMEOUT_MS),
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          match_id: { type: Type.INTEGER, nullable: true },
          answer: { type: Type.STRING, nullable: true },
          store: { type: Type.BOOLEAN },
        },
        required: ["match_id", "answer", "store"],
      },
    },
  });
  return parseDecision(res.text ?? "");
}

async function groq({ system, prompt }: AgentInput): Promise<AgentDecision> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new Error("GROQ_API_KEY is not set");
  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    signal: AbortSignal.timeout(TIMEOUT_MS),
    body: JSON.stringify({
      model: process.env.GROQ_MODEL || "openai/gpt-oss-120b",
      temperature: 0.3,
      max_completion_tokens: 800,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: system },
        { role: "user", content: prompt },
      ],
    }),
  });
  if (!res.ok) throw new Error(`Groq ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
  return parseDecision(data.choices?.[0]?.message?.content ?? "");
}

/**
 * Offline provider for tests and local runs without keys.
 * Picks the first candidate whose id is listed with score >= 0.3, otherwise writes a stub answer.
 */
async function mock({ prompt }: AgentInput): Promise<AgentDecision> {
  const q = /ВОПРОС:\s*(.+)/.exec(prompt)?.[1]?.trim() ?? "";
  if (/^(привет|здравствуйте|салом|hi|hello)(?=$|[\s,.!?])/iu.test(q)) {
    return {
      matchId: null,
      answer: "Здравствуйте! Спросите о товарах, ценах, доставке или гарантии.",
      store: false,
    };
  }
  const m = /\[id=(\d+) score=(0\.[3-9]\d*|1(?:\.0+)?)\]/.exec(prompt);
  if (m) return { matchId: Number(m[1]), answer: null, store: true };
  return {
    matchId: null,
    answer: `Тестовый ответ ассистента на вопрос «${q}». Менеджер уточнит детали по телефону.`,
    store: true,
  };
}

const PROVIDERS: Record<Provider, (i: AgentInput) => Promise<AgentDecision>> = { gemini, groq, mock };

/** Primary provider from LLM_PROVIDER, then the other real provider if its key is set. */
export function providerChain(): Provider[] {
  const primary = (process.env.LLM_PROVIDER as Provider) || "gemini";
  if (primary === "mock") return ["mock"];
  const secondary: Provider = primary === "gemini" ? "groq" : "gemini";
  const keyOf = { gemini: "GEMINI_API_KEY", groq: "GROQ_API_KEY" } as const;
  return [primary, secondary].filter((p) => p === primary || process.env[keyOf[p as "gemini" | "groq"]]);
}

export async function runAgent(input: AgentInput): Promise<{ decision: AgentDecision; provider: Provider }> {
  let lastError: unknown;
  for (const p of providerChain()) {
    try {
      return { decision: await PROVIDERS[p](input), provider: p };
    } catch (e) {
      lastError = e;
      console.error(`[assistant] provider ${p} failed:`, e instanceof Error ? e.message : e);
    }
  }
  throw lastError ?? new Error("No LLM provider configured");
}
