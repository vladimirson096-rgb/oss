"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { formatUzPhone, isValidUzPhone } from "@/lib/format";
import { SELECT_PRODUCT_EVENT } from "@/lib/events";
import { useDict, useLang } from "@/i18n/client";

type Option = { slug: string; name: string };
type Status = "idle" | "sending" | "sent" | "error";

type Props = {
  products: Option[];
  /** Telegram Mini App initData, sent for server-side signature check. */
  initData?: string;
  channel?: "web" | "telegram";
  tone?: "light" | "telegram";
  initialProduct?: string;
  onSent?: () => void;
};

export function LeadForm({
  products,
  initData,
  channel = "web",
  tone = "light",
  initialProduct = "",
  onSent,
}: Props) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [product, setProduct] = useState(initialProduct);
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const [phoneTouched, setPhoneTouched] = useState(false);
  const t = useDict();
  const lang = useLang();

  useEffect(() => {
    const onSelect = (e: Event) => setProduct((e as CustomEvent<string>).detail);
    window.addEventListener(SELECT_PRODUCT_EVENT, onSelect);
    return () => window.removeEventListener(SELECT_PRODUCT_EVENT, onSelect);
  }, []);

  const phoneInvalid = phoneTouched && phone.length > 0 && !isValidUzPhone(phone);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPhoneTouched(true);
    if (!name.trim() || !isValidUzPhone(phone)) {
      setError(t.lead.invalid);
      return;
    }
    setStatus("sending");
    setError(null);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, message, product: product || null, channel, initData, lang }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        throw new Error(data?.error ?? t.lead.rejected);
      }
      setStatus("sent");
      onSent?.();
    } catch (err) {
      setStatus("error");
      setError(
        err instanceof Error
          ? `${err.message} ${t.lead.callOrRetry}`
          : `${t.lead.notSent} ${t.lead.callOrRetry}`,
      );
    }
  }

  const field =
    tone === "telegram"
      ? "w-full rounded-[10px] border border-[var(--tg-theme-hint-color,#999)]/40 bg-[var(--tg-theme-secondary-bg-color,#f2f2f2)] px-4 py-3 text-[16px] text-[var(--tg-theme-text-color,#000)] outline-none focus:border-[var(--tg-theme-button-color,#2c6fb7)]"
      : "border-ink/20 bg-paper focus:border-cobalt w-full rounded-[var(--radius-s)] border px-4 py-3.5 text-[16px] outline-none transition-colors";

  return (
    <AnimatePresence mode="wait" initial={false}>
      {status === "sent" ? (
        <motion.div
          key="sent"
          role="status"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="py-10"
        >
          <p className="font-display text-2xl">{t.lead.sent}</p>
          <p className="mt-3 max-w-[44ch] opacity-75">
            {t.lead.callback[0]}
            <span className="tabular whitespace-nowrap">{formatUzPhone(phone)}</span>
            {t.lead.callback[1]}
          </p>
          <button
            type="button"
            className="mt-6 font-medium underline underline-offset-4"
            onClick={() => {
              setStatus("idle");
              setMessage("");
            }}
          >
            {t.lead.another}
          </button>
        </motion.div>
      ) : (
        <motion.form
          key="form"
          noValidate
          onSubmit={onSubmit}
          className="grid gap-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          aria-describedby={error ? "lead-error" : undefined}
        >
          <label className="grid gap-1.5">
            <span className="text-sm opacity-75">{t.lead.name}</span>
            <input
              className={field}
              name="name"
              autoComplete="name"
              required
              maxLength={120}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <label className="grid gap-1.5">
            <span className="text-sm opacity-75">{t.lead.phone}</span>
            <input
              className={`${field} tabular ${phoneInvalid ? "!border-danger" : ""}`}
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="+998 (90) 123-45-67"
              required
              aria-invalid={phoneInvalid}
              value={phone}
              onChange={(e) => setPhone(formatUzPhone(e.target.value))}
              onBlur={() => setPhoneTouched(true)}
            />
            {phoneInvalid && <span className="text-danger text-sm">{t.lead.phoneHint}</span>}
          </label>
          <label className="grid gap-1.5">
            <span className="text-sm opacity-75">{t.lead.product}</span>
            <select
              className={field}
              name="product"
              value={product}
              onChange={(e) => setProduct(e.target.value)}
            >
              <option value="">{t.lead.noProduct}</option>
              {products.map((p) => (
                <option key={p.slug} value={p.slug}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-1.5">
            <span className="text-sm opacity-75">{t.lead.comment}</span>
            <textarea
              className={`${field} min-h-28 resize-y`}
              name="message"
              maxLength={1000}
              placeholder={t.lead.commentPlaceholder}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </label>
          {error && (
            <p id="lead-error" role="alert" className="text-danger text-sm">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={status === "sending"}
            className={
              tone === "telegram"
                ? "h-12 rounded-[10px] bg-[var(--tg-theme-button-color,#2c6fb7)] font-semibold text-[var(--tg-theme-button-text-color,#fff)] disabled:opacity-60"
                : "press bg-brand hover:bg-brand-deep h-13 text-white rounded-full px-8 font-semibold transition-colors disabled:opacity-60 md:justify-self-start"
            }
          >
            {status === "sending" ? t.lead.sending : t.lead.submit}
          </button>
        </motion.form>
      )}
    </AnimatePresence>
  );
}
