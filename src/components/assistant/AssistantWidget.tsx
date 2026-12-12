"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { OPEN_ASSISTANT_EVENT } from "@/lib/events";
import { AssistantChat } from "./AssistantChat";
import { useDict } from "@/i18n/client";

export function AssistantWidget() {
  const [open, setOpen] = useState(false);
  const t = useDict();
  const [pending, setPending] = useState<string | null>(null);

  useEffect(() => {
    const onOpen = (e: Event) => {
      setOpen(true);
      const q = (e as CustomEvent<string | undefined>).detail;
      if (q) setPending(q);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener(OPEN_ASSISTANT_EVENT, onOpen);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener(OPEN_ASSISTANT_EVENT, onOpen);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <div className="fixed right-4 bottom-4 z-50 md:right-6 md:bottom-6">
      <AnimatePresence>
        {open && (
          <motion.section
            id="assistant-panel"
            role="dialog"
            aria-label={t.assistant.dialog}
            className="bg-paper text-ink fixed inset-x-2 bottom-2 flex h-[min(620px,calc(100svh-16px))] flex-col overflow-hidden rounded-[var(--radius-l)] shadow-[0_24px_60px_-12px_rgba(16,42,58,0.35)] md:absolute md:inset-x-auto md:right-0 md:bottom-0 md:h-[min(620px,calc(100svh-48px))] md:w-[400px]"
            style={{ transformOrigin: "bottom right" }}
            initial={{ opacity: 0, scale: 0.6, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.7, y: 16 }}
            transition={{ type: "spring", stiffness: 420, damping: 32 }}
          >
            <header className="bg-brand text-white flex items-center justify-between gap-3 px-5 py-4">
              <div>
                <h2 className="font-display text-[17px] font-medium">{t.assistant.title}</h2>
                <p className="text-xs text-white/80">{t.assistant.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="-mr-1 p-1.5 text-white/80 hover:text-white"
                aria-label={t.assistant.collapse}
              >
                <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden>
                  <path
                    d="M5 8 L10 13 L15 8"
                    stroke="currentColor"
                    strokeWidth="2"
                    fill="none"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </header>
            <AssistantChat autoFocus pendingQuestion={pending} onPendingConsumed={() => setPending(null)} />
          </motion.section>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {!open && (
          <motion.button
            type="button"
            data-testid="assistant-toggle"
            onClick={() => setOpen(true)}
            aria-expanded={open}
            aria-controls="assistant-panel"
            className="bg-night text-white group flex h-14 items-center gap-3 rounded-full pr-2 pl-2 md:pr-5 shadow-[0_12px_32px_-8px_rgba(16,42,58,0.5)]"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6 }}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: "spring", stiffness: 500, damping: 30 }}
          >
            <span className="bg-brand relative flex h-10 w-10 items-center justify-center rounded-full">
              <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden>
                <path
                  d="M4 5 Q4 3 6 3 H14 Q16 3 16 5 V11 Q16 13 14 13 H9 L5 16.5 V13 Q4 13 4 11 Z"
                  fill="#fff"
                />
              </svg>
              <span
                className="bg-ok ring-ink absolute top-0 right-0 h-2.5 w-2.5 rounded-full ring-2"
                aria-hidden
              />
            </span>
            <span className="sr-only md:not-sr-only md:text-[15px] md:font-medium">{t.assistant.open}</span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
