"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { AssistantSource } from "@/lib/types";
import { IconBack, IconSend } from "./icons";

type Msg = { id: string; role: "user" | "assistant"; text: string; source?: AssistantSource };

const SUGGESTIONS = [
  "Сколько стоит имплант 4.0?",
  "Какие импланты есть на складе?",
  "Как работает доставка по Узбекистану?",
  "Какая гарантия на импланты?",
];
const KEY = "osstem-tg-assistant";

const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

type Props = { initData: string; inTelegram: boolean; showBack: boolean; onBack: () => void };

export function AssistantScreen({ initData, inTelegram, showBack, onBack }: Props) {
  const [sessionId, setSessionId] = useState("");
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let state = { sessionId: uid(), messages: [] as Msg[] };
    try {
      const raw = sessionStorage.getItem(KEY);
      if (raw) state = JSON.parse(raw);
    } catch {
      // storage unavailable
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate from sessionStorage once
    setSessionId(state.sessionId);
    setMessages(state.messages);
  }, []);

  useEffect(() => {
    if (!sessionId) return;
    try {
      sessionStorage.setItem(KEY, JSON.stringify({ sessionId, messages }));
    } catch {
      // ignore
    }
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, sessionId, busy]);

  async function ask(text: string) {
    const q = text.trim();
    if (q.length < 2 || busy || !sessionId) return;
    setInput("");
    setError(null);
    setMessages((m) => [...m, { id: uid(), role: "user", text: q }]);
    setBusy(true);
    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          message: q,
          channel: inTelegram ? "telegram" : "web",
          initData: inTelegram ? initData : undefined,
        }),
      });
      const d = (await res.json().catch(() => null)) as {
        answer?: string;
        source?: AssistantSource;
        error?: string;
      } | null;
      if (!res.ok || !d?.answer) throw new Error(d?.error ?? "Ассистент не ответил.");
      setMessages((m) => [...m, { id: uid(), role: "assistant", text: d.answer!, source: d.source }]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Ассистент не ответил.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col pb-28">
      <header className="flex items-center justify-between px-2 pt-2 pb-2">
        <div className="flex items-center gap-1">
          {showBack && (
            <button
              type="button"
              onClick={onBack}
              className="flex h-12 w-12 items-center justify-center"
              aria-label="Назад"
            >
              <IconBack />
            </button>
          )}
          <h1 className={`heading text-[22px] font-extrabold tracking-[-0.02em] ${showBack ? "" : "pl-2"}`}>
            AI-ассистент
          </h1>
        </div>
        <span className="wordmark muted pr-2 text-[14px]">OSSTEM</span>
      </header>

      <section className="px-4 pb-4">
        <div className="group p-4">
          <p className="text-[15px] leading-relaxed">
            Отвечаю на вопросы о каталоге, ценах, доставке и гарантии
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {SUGGESTIONS.map((s) => (
              <button key={s} type="button" className="chip" onClick={() => ask(s)} disabled={busy}>
                {s}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="flex flex-1 flex-col gap-4 px-4" aria-live="polite">
        <AnimatePresence initial={false}>
          {messages.map((m) =>
            m.role === "user" ? (
              <motion.div
                key={m.id}
                className="flex justify-end"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <div className="bubble-user max-w-[80%] px-4 py-3 text-[15px] leading-snug whitespace-pre-wrap">
                  {m.text}
                </div>
              </motion.div>
            ) : (
              <motion.div
                key={m.id}
                className="flex max-w-[86%] flex-col items-start"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <div
                  data-role="assistant"
                  className="bubble-ai px-4 py-3 text-[15px] leading-relaxed whitespace-pre-wrap"
                >
                  {m.text}
                </div>
                {m.source === "ai" && (
                  <p className="muted mt-1.5 px-1 text-[12px] leading-snug">
                    Ответ сгенерирован AI. Цены и наличие подтвердит менеджер
                  </p>
                )}
              </motion.div>
            ),
          )}
        </AnimatePresence>
        {busy && (
          <div className="bubble-ai flex w-fit gap-1.5 px-4 py-3.5" aria-label="Ассистент печатает">
            {[0, 1, 2].map((i) => (
              <motion.span
                key={i}
                className="block h-2 w-2 rounded-full bg-current opacity-40"
                animate={{ opacity: [0.25, 0.8, 0.25] }}
                transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }}
              />
            ))}
          </div>
        )}
        {error && (
          <p role="alert" className="text-[13px] text-[#e3051b]">
            {error} Попробуйте ещё раз.
          </p>
        )}
        <div ref={endRef} />
      </section>

      <nav className="bottom-bar">
        <form
          className="flex items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            void ask(input);
          }}
        >
          <label htmlFor="tg-ask" className="sr-only">
            Ваш вопрос
          </label>
          <input
            id="tg-ask"
            className="field flex-1"
            placeholder="Спросите о позиции или цене"
            maxLength={500}
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button
            type="submit"
            disabled={busy || input.trim().length < 2}
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px] bg-[#e3051b] text-white disabled:opacity-50"
            aria-label="Отправить"
          >
            <IconSend />
          </button>
        </form>
      </nav>
    </div>
  );
}
