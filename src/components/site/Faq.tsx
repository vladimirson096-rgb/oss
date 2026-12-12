"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { FaqItem } from "@/lib/types";
import { openAssistant } from "@/lib/events";

export function Faq({ items }: { items: FaqItem[] }) {
  const [open, setOpen] = useState<number | null>(items[0]?.id ?? null);

  return (
    <section id="faq" aria-labelledby="faq-title" className="bg-night py-24 text-white md:py-32">
      <div className="mx-auto grid max-w-[1240px] gap-12 px-5 md:grid-cols-[0.8fr_1.2fr] md:px-8">
        <div>
          <p className="t-eyebrow">FAQ</p>
          <h2 id="faq-title" className="t-h2 mt-3 max-w-[14ch]">
            Частые вопросы
          </h2>
          <p className="text-titanium-light mt-5 max-w-[40ch]">
            Не нашли ответ? Спросите ассистента, он знает каталог и условия поставки.
          </p>
          <button
            type="button"
            onClick={() => openAssistant()}
            className="press bg-brand hover:bg-brand-deep mt-7 h-12 rounded-full px-6 font-semibold transition-colors"
          >
            Спросить ассистента
          </button>
        </div>

        <ul className="border-paper/15 border-t">
          {items.map((item) => {
            const isOpen = open === item.id;
            return (
              <li key={item.id} className="border-paper/15 border-b">
                <h3>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`faq-${item.id}`}
                    onClick={() => setOpen(isOpen ? null : item.id)}
                    className="flex w-full items-center justify-between gap-6 py-6 text-left text-lg font-medium"
                  >
                    {item.question}
                    <motion.svg
                      width="20"
                      height="20"
                      viewBox="0 0 20 20"
                      animate={{ rotate: isOpen ? 45 : 0 }}
                      transition={{ duration: 0.2 }}
                      className="text-brand shrink-0"
                      aria-hidden
                    >
                      <path
                        d="M10 3 V17 M3 10 H17"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                    </motion.svg>
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={`faq-${item.id}`}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: [0.2, 0.8, 0.2, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="text-titanium-light max-w-[62ch] pb-6 leading-relaxed">{item.answer}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
