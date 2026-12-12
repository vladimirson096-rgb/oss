"use client";

import { useCallback, useState } from "react";
import { deleteKbEntry, verifyKbEntry } from "../../actions";
import { Badge, Collapse, DeleteButton } from "@/components/admin/ui";
import { KbForm, type KbValues } from "./KbEditor";
import { LANG_LABEL, toLang } from "@/i18n/config";

type Entry = KbValues & { id: number; source: "admin" | "ai"; hits: number; locale: string };

export function KbRow({ e }: { e: Entry }) {
  const [editing, setEditing] = useState(false);
  const close = useCallback(() => setEditing(false), []);
  return (
    <li className="py-5" data-testid={`kb-${e.id}`}>
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone="muted">{LANG_LABEL[toLang(e.locale)].short}</Badge>
        <Badge tone={e.source === "ai" ? "cobalt" : "muted"}>{e.source === "ai" ? "AI" : "Менеджер"}</Badge>
        {e.status === "unverified" ? (
          <Badge tone="gold">Ждёт проверки</Badge>
        ) : (
          <Badge tone="ok">Проверен</Badge>
        )}
        {e.showInFaq && <Badge tone="muted">FAQ</Badge>}
        <span className="tabular text-titanium text-xs">ответов: {e.hits}</span>
      </div>
      {!editing && (
        <div className="mt-3">
          <p className="font-medium">{e.question}</p>
          <p className="text-ink-soft mt-1 max-w-[80ch] whitespace-pre-wrap">{e.answer}</p>
        </div>
      )}
      <Collapse open={editing}>
        <div className="pt-4">
          <KbForm initial={{ ...e, locale: toLang(e.locale) }} onDone={close} />
        </div>
      </Collapse>
      <div className="mt-3 flex items-center gap-5">
        <button
          type="button"
          onClick={() => setEditing((v) => !v)}
          className="text-cobalt text-sm font-medium"
        >
          {editing ? "Отмена" : "Изменить"}
        </button>
        {e.status === "unverified" && !editing && (
          <form action={verifyKbEntry}>
            <input type="hidden" name="id" value={e.id} />
            <button type="submit" className="text-ok text-sm font-medium">
              Отметить проверенным
            </button>
          </form>
        )}
        <DeleteButton action={deleteKbEntry} id={e.id} />
      </div>
    </li>
  );
}
