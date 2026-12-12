"use client";

import { useActionState } from "react";
import { saveContent } from "../../actions";
import { Field, Notice, SubmitButton, inputCls } from "@/components/admin/ui";
import { formatUzPhone } from "@/lib/format";
import type { SiteContent } from "@/lib/types";
import type { Lang } from "@/i18n/config";

export function ContentForm({ c, lang }: { c: SiteContent; lang: Lang }) {
  const shared = lang === "ru";
  const [state, action] = useActionState(saveContent, null);
  const steps = [...c.steps, ...Array(Math.max(0, 4 - c.steps.length)).fill({ title: "", text: "" })].slice(
    0,
    4,
  );
  return (
    <form action={action} className="grid max-w-[860px] gap-10" lang={lang === "uz" ? "uz-Latn" : lang}>
      <input type="hidden" name="lang" value={lang} />
      <fieldset className="grid gap-4">
        <legend className="t-h3 mb-2">Первый экран</legend>
        <Field label="Заголовок">
          <input className={inputCls} name="heroTitle" defaultValue={c.heroTitle} required />
        </Field>
        <Field label="Подзаголовок">
          <textarea className={`${inputCls} min-h-24`} name="heroLead" defaultValue={c.heroLead} required />
        </Field>
        <Field label="Подпись под иллюстрацией">
          <input className={inputCls} name="heroNote" defaultValue={c.heroNote} />
        </Field>
      </fieldset>

      <fieldset className="grid gap-4 md:grid-cols-2">
        <legend className="t-h3 mb-2">Контакты</legend>
        {shared ? (
          <>
            <Field label="Телефон">
              <input
                className={`${inputCls} tabular`}
                name="phone"
                defaultValue={formatUzPhone(c.phone)}
                required
              />
            </Field>
            <Field label="Telegram, без @">
              <input className={inputCls} name="telegram" defaultValue={c.telegram} required />
            </Field>
            <Field label="Email">
              <input className={inputCls} name="email" type="email" defaultValue={c.email} required />
            </Field>
          </>
        ) : (
          <p className="text-ink-soft text-sm md:col-span-2">
            Телефон {formatUzPhone(c.phone)}, Telegram @{c.telegram} и {c.email} общие для всех языков, их
            меняют на вкладке RU.
          </p>
        )}
        <Field label="Часы работы">
          <input className={inputCls} name="hours" defaultValue={c.hours} required />
        </Field>
        <div className="md:col-span-2">
          <Field label="Адрес">
            <input className={inputCls} name="address" defaultValue={c.address} required />
          </Field>
        </div>
      </fieldset>

      <fieldset className="grid gap-5">
        <legend className="t-h3 mb-2">Как заказать</legend>
        {steps.map((s, i) => (
          <div key={i} className="grid gap-3 md:grid-cols-[1fr_2fr]">
            <Field label={`Шаг ${i + 1}, заголовок`}>
              <input className={inputCls} name={`step${i}Title`} defaultValue={s.title} />
            </Field>
            <Field label="Текст">
              <textarea className={`${inputCls} min-h-[46px]`} name={`step${i}Text`} defaultValue={s.text} />
            </Field>
          </div>
        ))}
      </fieldset>

      <div className="bg-paper/90 sticky bottom-0 flex items-center gap-4 py-4 backdrop-blur">
        <SubmitButton>Сохранить и опубликовать</SubmitButton>
        <Notice state={state} />
      </div>
    </form>
  );
}
