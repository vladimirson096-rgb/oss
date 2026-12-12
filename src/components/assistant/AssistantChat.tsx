"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { AssistantSource } from "@/lib/types";
import { useDict, useLang } from "@/i18n/client";

export type ChatMsg = { id: string; role: "user" | "assistant"; text: string; source?: AssistantSource };

const STORAGE_KEY = "dp-assistant";

function uid() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

function loadState(key: string): { sessionId: string; messages: ChatMsg[] } {
  try {
    const raw = window.sessionStorage.getItem(key);
    if (raw) return JSON.parse(raw);
  } catch {
    // storage unavailable: start fresh
  }
  return { sessionId: uid(), messages: [] };
}

function saveState(key: string, state: { sessionId: string; messages: ChatMsg[] }) {
  try {
    window.sessionStorage.setItem(key, JSON.stringify(state));
  } catch {
    // ignore
  }
}

type Props = {
  channel?: "web" | "telegram";
  initData?: string;
  pendingQuestion?: string | null;
  onPendingConsumed?: () => void;
  autoFocus?: boolean;
};

export function AssistantChat({
  channel = "web",
  initData,
  pendingQuestion,
  onPendingConsumed,
  autoFocus,
}: Props) {
  const [sessionId, setSessionId] = useState<string>("");
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const t = useDict();
  const lang = useLang();
  // One conversation per language: switching language starts a clean chat.
  const storageKey = `${STORAGE_KEY}-${lang}`;
  const SUGGESTIONS = t.assistant.suggestions;

  useEffect(() => {
    const s = loadState(storageKey);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate from sessionStorage once on mount
    setSessionId(s.sessionId);
    setMessages(s.messages);
  }, [storageKey]);

  useEffect(() => {
    if (sessionId) saveState(storageKey, { sessionId, messages });
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, sessionId, busy, storageKey]);

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus();
  }, [autoFocus]);

  async function ask(text: string) {
    const q = text.trim();
    if (q.length < 2 || busy || !sessionId) return;
    setError(null);
    setInput("");
    setMessages((m) => [...m, { id: uid(), role: "user", text: q }]);
    setBusy(true);
    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, message: q, channel, initData, lang }),
      });
      const data = (await res.json().catch(() => null)) as {
        answer?: string;
        source?: AssistantSource;
        error?: string;
      } | null;
      if (!res.ok || !data?.answer) throw new Error(data?.error ?? t.assistant.noAnswer);
      setMessages((m) => [...m, { id: uid(), role: "assistant", text: data.answer!, source: data.source }]);
    } catch (e) {
      setError(e instanceof Error ? e.message : t.assistant.noAnswer);
    } finally {
      setBusy(false);
    }
  }

  // Questions passed from elsewhere on the page (FAQ button, catalog).
  useEffect(() => {
    if (pendingQuestion && sessionId) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- external trigger
      void ask(pendingQuestion);
      onPendingConsumed?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingQuestion, sessionId]);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div ref={listRef} className="min-h-0 flex-1 overflow-y-auto px-4 py-4" aria-live="polite">
        {messages.length === 0 && (
          <div className="pt-2">
            <p className="text-[15px] opacity-80">{t.assistant.intro}</p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {SUGGESTIONS.map((s) => (
                <li key={s}>
                  <button
                    type="button"
                    onClick={() => ask(s)}
                    className="border-current/20 hover:border-current/60 rounded-full border px-3.5 py-2 text-left text-sm transition-colors"
                  >
                    {s}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        <ul className="flex flex-col gap-3">
          <AnimatePresence initial={false}>
            {messages.map((m) => (
              <motion.li
                key={m.id}
                layout
                initial={{ opacity: 0, y: 8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: "spring", stiffness: 500, damping: 36 }}
                className={m.role === "user" ? "flex justify-end" : "flex justify-start"}
              >
                <div
                  data-role={m.role}
                  className={
                    m.role === "user"
                      ? "bg-ink text-paper max-w-[85%] rounded-[18px] rounded-br-[6px] px-4 py-2.5 text-[15px] whitespace-pre-wrap"
                      : "bg-paper-deep text-ink max-w-[90%] rounded-[18px] rounded-bl-[6px] px-4 py-2.5 text-[15px] whitespace-pre-wrap"
                  }
                >
                  {m.text}
                  {m.role === "assistant" && m.source === "ai" && (
                    <span className="text-titanium mt-1.5 block text-xs">{t.assistant.aiNote}</span>
                  )}
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
          {busy && (
            <li className="flex justify-start" aria-label={t.assistant.typing}>
              <div className="bg-paper-deep flex gap-1.5 rounded-[18px] rounded-bl-[6px] px-4 py-3.5">
                {[0, 1, 2].map((i) => (
                  <motion.span
                    key={i}
                    className="bg-titanium block h-2 w-2 rounded-full"
                    animate={{ y: [0, -4, 0], opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }}
                  />
                ))}
              </div>
            </li>
          )}
        </ul>
        {error && (
          <p role="alert" className="text-danger mt-3 text-sm">
            {error} {t.assistant.retryOrCall}
          </p>
        )}
      </div>

      <form
        className="border-ink/10 flex items-end gap-2 border-t p-3"
        onSubmit={(e) => {
          e.preventDefault();
          void ask(input);
        }}
      >
        <label className="sr-only" htmlFor="assistant-input">
          {t.assistant.yourQuestion}
        </label>
        <textarea
          ref={inputRef}
          id="assistant-input"
          rows={1}
          maxLength={500}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              void ask(input);
            }
          }}
          placeholder={t.assistant.placeholder}
          className="bg-paper border-ink/15 focus:border-cobalt max-h-32 min-h-11 flex-1 resize-none rounded-[14px] border px-3.5 py-2.5 text-[16px] outline-none"
        />
        <button
          type="submit"
          disabled={busy || input.trim().length < 2}
          className="bg-brand flex h-11 w-11 text-white shrink-0 items-center justify-center rounded-full transition-opacity disabled:opacity-40"
          aria-label={t.assistant.send}
        >
          <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden>
            <path
              d="M4 10 H15 M10 5 L15 10 L10 15"
              stroke="currentColor"
              strokeWidth="2"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </form>
    </div>
  );
}
