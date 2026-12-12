"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { formatUzPhone, formatUzs, isValidUzPhone } from "@/lib/format";
import type { Product } from "@/lib/types";
import { IconBack, IconCheck } from "./icons";
import { collarColor } from "./model";
import { Collar } from "./Price";
import { useDict, useLang } from "@/i18n/client";

type Props = {
  product: Product | null;
  length: string | null;
  initData: string;
  inTelegram: boolean;
  defaultName: string;
  showBack: boolean;
  onBack: () => void;
  onSent: () => void;
  onCatalog: () => void;
};

export function LeadScreen({
  product,
  length,
  initData,
  inTelegram,
  defaultName,
  showBack,
  onBack,
  onSent,
  onCatalog,
}: Props) {
  const [name, setName] = useState(defaultName);
  const [phone, setPhone] = useState("");
  const [comment, setComment] = useState("");
  const [touched, setTouched] = useState(false);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState<string | null>(null);
  const t = useDict();
  const lang = useLang();

  const title = product ? `${product.name}${length ? ` · ${length} ${t.tech.mm}` : ""}` : null;
  const phoneBad = touched && phone.length > 0 && !isValidUzPhone(phone);

  async function submit(e?: React.FormEvent) {
    e?.preventDefault();
    setTouched(true);
    if (name.trim().length < 2 || !isValidUzPhone(phone)) {
      setError(t.lead.invalid);
      return;
    }
    setStatus("sending");
    setError(null);
    try {
      // Written for the manager, who reads the admin in Russian.
      const message = [length ? `Длина ${length} мм` : null, comment.trim() || null]
        .filter(Boolean)
        .join(". ");
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          message,
          product: product?.slug ?? null,
          channel: inTelegram ? "telegram" : "web",
          initData: inTelegram ? initData : undefined,
          lang,
        }),
      });
      if (!res.ok) {
        const d = (await res.json().catch(() => null)) as { error?: string } | null;
        throw new Error(d?.error ?? t.lead.rejected);
      }
      setStatus("sent");
      onSent();
    } catch (err) {
      setStatus("error");
      setError(`${err instanceof Error ? err.message : t.lead.notSent} ${t.lead.retry}`);
    }
  }

  const productCard = product && (
    <div className="group">
      <div className="row">
        <Collar color={collarColor(product.diameterMm)} />
        <div className="min-w-0 flex-1">
          <div className="row-title tnum">{title}</div>
          <div className="row-sub tnum">
            1 {t.tg.unit} · {formatUzs(product.priceUzs, lang)}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="pb-28">
      <header className="flex min-h-12 items-center gap-2 px-2 pt-2 pb-1">
        {showBack && (
          <button
            type="button"
            onClick={onBack}
            className="flex h-12 w-12 items-center justify-center"
            aria-label={t.tg.back}
          >
            <IconBack />
          </button>
        )}
        <span className={`muted text-[13px] ${showBack ? "" : "pl-2"}`}>
          {product ? t.tg.productCard : t.tg.catalog}
        </span>
      </header>

      <AnimatePresence mode="wait" initial={false}>
        {status === "sent" ? (
          <motion.section
            key="done"
            role="status"
            className="px-4 pt-16 text-center"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border-[1.5px] border-current">
              <IconCheck />
            </div>
            <h1 className="heading pt-5 text-[28px] font-extrabold tracking-[-0.02em]">{t.lead.sent}</h1>
            <p className="pt-2 text-[15px] leading-relaxed">
              {t.lead.callback[0]}
              <span className="tnum whitespace-nowrap">{formatUzPhone(phone)}</span>
              {t.lead.callback[1]}
            </p>
            {product && <div className="mt-6 text-left">{productCard}</div>}
          </motion.section>
        ) : (
          <motion.form
            key="form"
            id="tg-lead-form"
            noValidate
            onSubmit={submit}
            className="px-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <h1 className="heading pt-2 pb-5 text-[28px] leading-tight font-extrabold tracking-[-0.02em]">
              {t.tg.leadTitle}
            </h1>
            {product && (
              <>
                <h2 className="group-title px-1 pb-2">{t.lead.product}</h2>
                {productCard}
              </>
            )}
            <div className="flex flex-col gap-4 pt-5">
              <div>
                <label htmlFor="tg-name" className="muted block px-1 pb-1.5 text-[12px]">
                  {t.lead.name}
                </label>
                <input
                  id="tg-name"
                  className="field"
                  autoComplete="organization"
                  maxLength={120}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="tg-phone" className="muted block px-1 pb-1.5 text-[12px]">
                  {t.lead.phone}
                </label>
                <input
                  id="tg-phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  className="field tnum"
                  placeholder="+998 (90) 123-45-67"
                  aria-invalid={phoneBad}
                  value={phone}
                  onChange={(e) => setPhone(formatUzPhone(e.target.value))}
                  onBlur={() => setTouched(true)}
                />
                {phoneBad && <p className="px-1 pt-1 text-[12px] text-[#e3051b]">{t.lead.phoneHintShort}</p>}
              </div>
              <div>
                <label htmlFor="tg-comment" className="muted block px-1 pb-1.5 text-[12px]">
                  {t.lead.comment}
                </label>
                <textarea
                  id="tg-comment"
                  rows={3}
                  maxLength={900}
                  className="field resize-none"
                  placeholder={t.lead.commentPlaceholderTg}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                />
              </div>
              {error && (
                <p role="alert" className="px-1 text-[13px] text-[#e3051b]">
                  {error}
                </p>
              )}
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      <nav className="bottom-bar">
        {status === "sent" ? (
          <button type="button" className="btn-primary" onClick={onCatalog}>
            {t.tg.backToCatalog}
          </button>
        ) : (
          <button type="submit" form="tg-lead-form" className="btn-primary" disabled={status === "sending"}>
            {status === "sending" ? t.lead.sending : t.lead.submit}
          </button>
        )}
      </nav>
    </div>
  );
}
