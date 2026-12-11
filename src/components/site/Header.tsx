"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { formatUzPhone, telHref } from "@/lib/format";
import { Logo } from "./Logo";

const NAV = [
  { href: "#catalog", label: "Каталог" },
  { href: "#order", label: "Как заказать" },
  { href: "#faq", label: "Вопросы" },
  { href: "#contact", label: "Контакты" },
];

export function Header({ phone }: { phone: string }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-[background-color,box-shadow] duration-300 ${
        scrolled ? "bg-paper/90 shadow-[0_1px_0_rgba(16,42,58,0.08)] backdrop-blur" : ""
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between gap-6 px-5 md:px-8">
        <a href="#top" aria-label="Dentaplant, на главную">
          <Logo />
        </a>
        <nav aria-label="Основная навигация" className="hidden md:block">
          <ul className="flex gap-7 text-[15px]">
            {NAV.map((n) => (
              <li key={n.href}>
                <a className="text-ink-soft hover:text-ink transition-colors" href={n.href}>
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <a
          href={telHref(phone)}
          className="tabular text-ink hidden font-medium whitespace-nowrap lg:block"
        >
          {formatUzPhone(phone)}
        </a>
        <button
          type="button"
          className="text-ink -mr-2 p-2 md:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((v) => !v)}
        >
          <span className="sr-only">{open ? "Закрыть меню" : "Открыть меню"}</span>
          <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden>
            <motion.path
              d="M4 8 H22"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              animate={open ? { d: "M6 6 L20 20" } : { d: "M4 8 H22" }}
            />
            <motion.path
              d="M4 18 H22"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              animate={open ? { d: "M6 20 L20 6" } : { d: "M4 18 H22" }}
            />
          </svg>
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobile-menu"
            aria-label="Мобильная навигация"
            className="bg-paper border-ink/10 border-t md:hidden"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.2, 0.8, 0.2, 1] }}
          >
            <ul className="flex flex-col px-5 py-3">
              {NAV.map((n) => (
                <li key={n.href}>
                  <a
                    className="font-display block py-3 text-lg"
                    href={n.href}
                    onClick={() => setOpen(false)}
                  >
                    {n.label}
                  </a>
                </li>
              ))}
              <li>
                <a href={telHref(phone)} className="tabular text-ink-soft block py-3">
                  {formatUzPhone(phone)}
                </a>
              </li>
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
