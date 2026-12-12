"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { saveKbEntry } from "../../actions";
import { Collapse, Field, Notice, SubmitButton, inputCls } from "@/components/admin/ui";

export type KbValues = {
  id?: number;
  question: string;
  answer: string;
  status: "verified" | "unverified";
  showInFaq: boolean;
  locale?: "ru" | "uz";
};

export function KbForm({ initial, onDone }: { initial?: KbValues; onDone?: () => void }) {
  const [state, action] = useActionState(saveKbEntry, null);
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.ok) {
      if (!initial) formRef.current?.reset();
      onDone?.();
    }
  }, [state, initial, onDone]);

  return (
    <form ref={formRef} action={action} className="grid max-w-[760px] gap-4">
      {initial?.id && <input type="hidden" name="id" value={initial.id} />}
      <Field label="Вопрос" hint="Пишите так, как спрашивает клиент. По этой формулировке идёт поиск.">
        <input className={inputCls} name="question" defaultValue={initial?.question} required />
      </Field>
      <Field label="Ответ">
        <textarea className={`${inputCls} min-h-32`} name="answer" defaultValue={initial?.answer} required />
      </Field>
      <div className="flex flex-wrap gap-6 text-sm">
        <label className="flex items-center gap-2">
          <input type="checkbox" name="showInFaq" defaultChecked={initial?.showInFaq} />
          Показывать в FAQ на сайте
        </label>
        <label className="flex items-center gap-2">
          <span className="text-ink-soft">Язык</span>
          <select
            name="locale"
            defaultValue={initial?.locale ?? "ru"}
            className="border-ink/20 rounded-full border bg-white px-3 py-1"
          >
            <option value="ru">Русский</option>
            <option value="uz">Oʻzbekcha</option>
          </select>
        </label>
        <label className="flex items-center gap-2">
          <span className="text-ink-soft">Статус</span>
          <select
            name="status"
            defaultValue={initial?.status ?? "verified"}
            className="border-ink/20 rounded-full border bg-white px-3 py-1"
          >
            <option value="verified">Проверен</option>
            <option value="unverified">Ждёт проверки</option>
          </select>
        </label>
      </div>
      <div className="flex items-center gap-4">
        <SubmitButton>{initial?.id ? "Сохранить" : "Добавить запись"}</SubmitButton>
        <Notice state={state} />
      </div>
    </form>
  );
}

export function KbEditor() {
  const [open, setOpen] = useState(false);
  return (
    <section className="bg-paper-deep/70 rounded-[var(--radius-m)] p-5">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="font-display text-[17px] font-medium"
      >
        {open ? "Скрыть форму" : "Добавить вопрос и ответ"}
      </button>
      <Collapse open={open}>
        <div className="pt-5">
          <KbForm />
        </div>
      </Collapse>
    </section>
  );
}
