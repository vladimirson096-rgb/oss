"use client";

import { useActionState, useEffect, useState } from "react";
import { deleteProduct, saveProduct } from "../../actions";
import { Badge, Collapse, DeleteButton, Field, Notice, SubmitButton, inputCls } from "@/components/admin/ui";
import { formatUzs } from "@/lib/format";
import { CATEGORY_LABEL, diameterColor } from "@/lib/types";
import type { AdminProduct } from "@/lib/admin-data";

const specsText = (specs?: Record<string, string>) =>
  specs
    ? Object.entries(specs)
        .map(([k, v]) => `${k}: ${v}`)
        .join("\n")
    : "";

function ProductForm({ p, onDone }: { p?: AdminProduct; onDone: () => void }) {
  const [state, action] = useActionState(saveProduct, null);
  useEffect(() => {
    if (state?.ok) onDone();
  }, [state, onDone]);
  const specs = specsText(p?.specs);
  return (
    <form action={action} className="grid gap-4 py-4 md:grid-cols-2">
      {p && <input type="hidden" name="id" value={p.id} />}
      <Field label="Название, RU">
        <input className={inputCls} name="name" defaultValue={p?.name} required />
      </Field>
      <Field label="Slug" hint="Латиница и дефис, используется в заявках">
        <input className={inputCls} name="slug" defaultValue={p?.slug} required pattern="[a-z0-9-]{3,60}" />
      </Field>
      <Field label="Категория">
        <select className={inputCls} name="category" defaultValue={p?.category ?? "implant"}>
          {Object.entries(CATEGORY_LABEL).map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Цена, сум">
        <input
          className={`${inputCls} tabular`}
          name="priceUzs"
          inputMode="numeric"
          defaultValue={p?.priceUzs}
          required
        />
      </Field>
      <Field label="Диаметр импланта, мм" hint="Только для имплантов, задаёт цвет метки">
        <input
          className={inputCls}
          name="diameterMm"
          inputMode="decimal"
          defaultValue={p?.diameterMm ?? ""}
        />
      </Field>
      <Field label="Порядок в списке">
        <input className={inputCls} name="sort" type="number" defaultValue={p?.sort ?? 0} />
      </Field>
      <Field label="Бренд">
        <input className={inputCls} name="brand" defaultValue={p?.brand ?? "Osstem"} />
      </Field>
      <label className="flex items-center gap-2 self-end pb-2 text-sm">
        <input type="checkbox" name="inStock" defaultChecked={p?.inStock ?? true} /> В наличии
      </label>
      <div className="md:col-span-2">
        <Field label="Описание, RU">
          <textarea className={`${inputCls} min-h-20`} name="description" defaultValue={p?.description} />
        </Field>
      </div>
      <div className="md:col-span-2">
        <Field label="Характеристики, RU" hint="По одной на строку: Название: значение">
          <textarea className={`${inputCls} min-h-28 font-mono text-sm`} name="specs" defaultValue={specs} />
        </Field>
      </div>
      {(["uz"] as const).map((l) => (
        <fieldset
          key={l}
          className="grid gap-3 md:col-span-2 md:grid-cols-2"
          lang={l === "uz" ? "uz-Latn" : l}
        >
          <legend className="mb-1 text-sm font-semibold">
            Перевод {l.toUpperCase()}{" "}
            <span className="text-ink-soft font-normal">· пустое поле берётся из русского</span>
          </legend>
          <Field label={`Название, ${l.toUpperCase()}`}>
            <input className={inputCls} name={`name_${l}`} defaultValue={p?.i18n[l]?.name ?? ""} />
          </Field>
          <Field label={`Описание, ${l.toUpperCase()}`}>
            <textarea
              className={`${inputCls} min-h-[46px]`}
              name={`description_${l}`}
              defaultValue={p?.i18n[l]?.description ?? ""}
            />
          </Field>
          <div className="md:col-span-2">
            <Field label={`Характеристики, ${l.toUpperCase()}`} hint="По одной на строку: Название: значение">
              <textarea
                className={`${inputCls} min-h-24 font-mono text-sm`}
                name={`specs_${l}`}
                defaultValue={specsText(p?.i18n[l]?.specs)}
              />
            </Field>
          </div>
        </fieldset>
      ))}
      <div className="flex items-center gap-4 md:col-span-2">
        <SubmitButton>{p ? "Сохранить" : "Добавить товар"}</SubmitButton>
        <button type="button" className="text-ink-soft text-sm" onClick={onDone}>
          Отмена
        </button>
        <Notice state={state} />
      </div>
    </form>
  );
}

export function ProductsManager({ products }: { products: AdminProduct[] }) {
  const [editing, setEditing] = useState<number | "new" | null>(null);
  const close = () => setEditing(null);
  return (
    <>
      <button
        type="button"
        onClick={() => setEditing(editing === "new" ? null : "new")}
        className="bg-brand h-10 rounded-full text-white px-5 text-sm font-semibold"
      >
        Добавить товар
      </button>
      <Collapse open={editing === "new"}>
        <div className="bg-paper-deep/70 mt-4 rounded-[var(--radius-m)] px-5">
          <ProductForm onDone={close} />
        </div>
      </Collapse>

      <ul className="divide-ink/10 border-ink/10 mt-8 divide-y border-y">
        {products.map((p) => (
          <li key={p.id} className="py-4">
            <div className="grid items-center gap-3 md:grid-cols-[1fr_160px_auto]">
              <div className="flex items-center gap-3">
                {p.diameterMm != null && (
                  <span
                    className="h-3 w-3 shrink-0 rounded-full"
                    style={{ background: diameterColor(p.diameterMm) }}
                    aria-hidden
                  />
                )}
                <span className="font-medium">{p.name}</span>
                <Badge tone="muted">{CATEGORY_LABEL[p.category]}</Badge>
                {!p.inStock && <Badge tone="gold">Под заказ</Badge>}
                {!p.i18n.uz && <Badge tone="danger">Нет перевода UZ</Badge>}
              </div>
              <span className="tabular font-semibold md:text-right">{formatUzs(p.priceUzs)}</span>
              <div className="flex items-center gap-5 md:justify-end">
                <button
                  type="button"
                  onClick={() => setEditing(editing === p.id ? null : p.id)}
                  className="text-cobalt text-sm font-medium"
                >
                  {editing === p.id ? "Свернуть" : "Изменить"}
                </button>
                <DeleteButton action={deleteProduct} id={p.id} />
              </div>
            </div>
            <Collapse open={editing === p.id}>
              <ProductForm p={p} onDone={close} />
            </Collapse>
          </li>
        ))}
      </ul>
    </>
  );
}
