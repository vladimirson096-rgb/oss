"use client";

import { useEffect, useState } from "react";
import { useFormStatus } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import type { ActionState } from "@/app/admin/actions";

export const inputCls =
  "w-full rounded-[var(--radius-s)] border border-ink/20 bg-white px-3 py-2.5 text-[15px] outline-none transition-colors focus:border-cobalt";

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="grid gap-1.5">
      <span className="text-ink-soft text-sm">{label}</span>
      {children}
      {hint && <span className="text-titanium text-xs">{hint}</span>}
    </label>
  );
}

export function SubmitButton({
  children,
  pendingText = "Сохраняем…",
}: {
  children: React.ReactNode;
  pendingText?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="bg-ink text-paper hover:bg-cobalt-deep h-10 rounded-full px-5 text-sm font-semibold transition-colors disabled:opacity-60"
    >
      {pending ? pendingText : children}
    </button>
  );
}

/** Inline result of a server action. Success hides after 4 s. */
export function Notice({ state }: { state: ActionState }) {
  const [visible, setVisible] = useState<ActionState>(null);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- mirror action result
    setVisible(state);
    if (state?.ok) {
      const t = setTimeout(() => setVisible(null), 4000);
      return () => clearTimeout(t);
    }
  }, [state]);
  return (
    <AnimatePresence>
      {visible && (
        <motion.p
          role={visible.ok ? "status" : "alert"}
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className={`text-sm ${visible.ok ? "text-ok" : "text-danger"}`}
        >
          {visible.message}
        </motion.p>
      )}
    </AnimatePresence>
  );
}

/** Two-step delete: first click arms the button, second submits. No browser dialog. */
export function DeleteButton({
  action,
  id,
  label = "Удалить",
}: {
  action: (form: FormData) => Promise<void>;
  id: number;
  label?: string;
}) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const t = setTimeout(() => setArmed(false), 3500);
    return () => clearTimeout(t);
  }, [armed]);
  return (
    <form action={action}>
      <input type="hidden" name="id" value={id} />
      {/* Distinct keys: reusing one <button> node would flip type to "submit" during the arming click and submit at once. */}
      {armed ? (
        <button key="confirm" type="submit" className="text-danger text-sm font-semibold">
          Точно удалить?
        </button>
      ) : (
        <button
          key="arm"
          type="button"
          onClick={() => setArmed(true)}
          className="text-ink-soft hover:text-danger text-sm"
        >
          {label}
        </button>
      )}
    </form>
  );
}

export function Badge({
  tone,
  children,
}: {
  tone: "gold" | "cobalt" | "ok" | "muted" | "danger";
  children: React.ReactNode;
}) {
  const map = {
    gold: "bg-gold/20 text-gold-deep",
    cobalt: "bg-cobalt/12 text-cobalt-deep",
    ok: "bg-ok/12 text-ok",
    muted: "bg-ink/8 text-ink-soft",
    danger: "bg-danger/12 text-danger",
  } as const;
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${map[tone]}`}
    >
      {children}
    </span>
  );
}

export function Collapse({ open, children }: { open: boolean; children: React.ReactNode }) {
  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
          className="overflow-hidden"
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
