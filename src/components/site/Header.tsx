"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { formatUzPhone, telHref, telegramBotLink } from "@/lib/format";
import { useDict } from "@/i18n/client";
import { LangSwitch } from "./LangSwitch";
import { Logo } from "./Logo";
import { TelegramIcon } from "./TelegramIcon";

export function Header({ phone, telegram }: { phone: string; telegram: string }) {
  const t = useDict();
  const NAV = [
    { href: "#catalog", label: t.nav.catalog },
    { href: "#order", label: t.nav.order },
    { href: "#faq", label: t.nav.faq },
    { href: "#contact", label: t.nav.contact },
  ];
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  // Over the video hero the header is transparent with white text.

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > window.innerHeight * 0.85);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-[background-color,box-shadow] duration-300 ${
        scrolled || open
          ? "bg-white/95 text-ink shadow-[0_1px_0_rgba(18,20,24,0.08)] backdrop-blur"
          : "text-white"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between gap-6 px-5 md:px-8">
        <a href="#top" aria-label={t.nav.home}>
          <Logo tone={scrolled || open ? "dark" : "light"} />
        </a>
        <nav aria-label={t.nav.main} className="hidden md:block">
          <ul className="flex gap-7 text-[15px]">
            {NAV.map((n) => (
              <li key={n.href}>
                <a className="font-medium opacity-80 transition-opacity hover:opacity-100" href={n.href}>
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="hidden items-center gap-4 md:flex">
          <LangSwitch />
          <a href={telHref(phone)} className="tabular hidden font-semibold whitespace-nowrap xl:block">
            {formatUzPhone(phone)}
          </a>
        </div>
        <a
          href={telegramBotLink(telegram, "header")}
          target="_blank"
          rel="noopener"
          className="press bg-brand hover:bg-brand-deep hidden h-10 items-center gap-2 rounded-full px-4 text-sm font-semibold text-white transition-colors md:inline-flex"
        >
          <TelegramIcon className="h-4 w-4" />
          Mini App
        </a>
        <button
          type="button"
          className="-mr-2 p-2 md:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((v) => !v)}
        >
          <span className="sr-only">{open ? t.nav.closeMenu : t.nav.openMenu}</span>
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
            aria-label={t.nav.mobile}
            className="border-ink/10 text-ink border-t bg-white md:hidden"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.2, 0.8, 0.2, 1] }}
          >
            <ul className="flex flex-col px-5 py-3">
              {NAV.map((n) => (
                <li key={n.href}>
                  <a className="font-display block py-3 text-lg" href={n.href} onClick={() => setOpen(false)}>
                    {n.label}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href={telegramBotLink(telegram, "menu")}
                  target="_blank"
                  rel="noopener"
                  className="text-brand flex items-center gap-2 py-3 font-semibold"
                >
                  <TelegramIcon className="h-5 w-5" />
                  {t.nav.tgCatalog}
                </a>
              </li>
              <li className="py-2">
                <LangSwitch />
              </li>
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
