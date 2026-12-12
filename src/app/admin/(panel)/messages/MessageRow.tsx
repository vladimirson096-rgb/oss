"use client";

import { useActionState, useEffect, useState } from "react";
import { deleteMessage, saveMessage } from "../../actions";
import { Badge, Collapse, DeleteButton, Field, Notice, SubmitButton, inputCls } from "@/components/admin/ui";
import { formatDateTime } from "@/lib/dates";

type Msg = {
  id: number;
  sessionId: string;
  question: string;
  answer: string;
  source: "kb" | "ai" | "fallback";
  kbEntryId: number | null;
  channel: "web" | "telegram";
  locale?: string;
  createdAt: string;
};

const SOURCE = {
  kb: { tone: "ok", label: "Из базы знаний" },
  ai: { tone: "cobalt", label: "Ответ AI" },
  fallback: { tone: "danger", label: "Без ответа" },
} as const;

export function MessageRow({ m }: { m: Msg }) {
  const [editing, setEditing] = useState(false);
  const [state, action] = useActionState(saveMessage, null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- close editor after a successful save
    if (state?.ok) setEditing(false);
  }, [state]);

  return (
    <li className="py-5" data-testid={`message-${m.id}`}>
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <Badge tone={SOURCE[m.source].tone}>{SOURCE[m.source].label}</Badge>
        <Badge tone="muted">{m.channel === "telegram" ? "Telegram" : "Сайт"}</Badge>
        {m.locale && m.locale !== "ru" && <Badge tone="muted">{m.locale.toUpperCase()}</Badge>}
        <span className="text-titanium">{formatDateTime(m.createdAt)}</span>
        <span className="text-titanium">сессия {m.sessionId.slice(0, 8)}</span>
      </div>
      {!editing && (
        <div className="mt-3 grid gap-2">
          <p className="font-medium">{m.question}</p>
          <p className="text-ink-soft max-w-[80ch] whitespace-pre-wrap">{m.answer}</p>
        </div>
      )}
      <Collapse open={editing}>
        <form action={action} className="mt-3 grid max-w-[760px] gap-3">
          <input type="hidden" name="id" value={m.id} />
          <Field label="Вопрос пользователя">
            <input className={inputCls} name="question" defaultValue={m.question} required />
          </Field>
          <Field label="Ответ">
            <textarea className={`${inputCls} min-h-32`} name="answer" defaultValue={m.answer} required />
          </Field>
          {m.kbEntryId && (
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="syncKb" defaultChecked />
              Обновить ответ в базе знаний и отметить как проверенный
            </label>
          )}
          <div className="flex items-center gap-4">
            <SubmitButton>Сохранить</SubmitButton>
            <button type="button" className="text-ink-soft text-sm" onClick={() => setEditing(false)}>
              Отмена
            </button>
          </div>
        </form>
      </Collapse>
      <div className="mt-3 flex items-center gap-5">
        {!editing && (
          <button type="button" onClick={() => setEditing(true)} className="text-cobalt text-sm font-medium">
            Изменить
          </button>
        )}
        <DeleteButton action={deleteMessage} id={m.id} />
        <Notice state={state} />
      </div>
    </li>
  );
}
