"use client";

import { spec, type Product } from "@/lib/types";
import { useDict } from "@/i18n/client";
import { IconBack } from "./icons";
import { collarColor, familyOf, lengthsOf } from "./model";
import { Collar, Price, Stock } from "./Price";

type Props = {
  product: Product;
  family: Product[];
  length: string | null;
  onLength: (l: string) => void;
  onSwitch: (p: Product) => void;
  onBack: () => void;
  onOrder: () => void;
  showBack: boolean;
};

export function ProductScreen({
  product: p,
  family,
  length,
  onLength,
  onSwitch,
  onBack,
  onOrder,
  showBack,
}: Props) {
  const t = useDict();
  const lengths = lengthsOf(p);
  const subtitle =
    [spec(p, "surface")?.split(",")[0], spec(p, "material")].filter(Boolean).join(", ") || p.brand;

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
          {t.catalog.categories[p.category]}
          {p.category === "implant" ? ` · ${familyOf(p)}` : ""}
        </span>
      </header>

      <section className="px-4 pt-2 pb-5">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h1 className="heading tnum text-[28px] leading-tight font-extrabold tracking-[-0.02em]">
              {p.name}
            </h1>
            {subtitle && <p className="muted mt-1 text-[13px]">{subtitle}</p>}
          </div>
          {p.diameterMm != null && (
            <span className="mt-1">
              <Collar color={collarColor(p.diameterMm)} ring />
            </span>
          )}
        </div>
        <div className="mt-5 flex items-baseline">
          <Price value={p.priceUzs} className="[&_.price]:text-[28px]" />
          <span className="muted ml-2 text-[13px]">{t.tg.perUnit}</span>
        </div>
        <div className="mt-2">
          <Stock inStock={p.inStock} />
        </div>
      </section>

      {family.length > 1 && (
        <section className="px-4">
          <h2 className="group-title px-1 pb-2">{t.tg.diameter}</h2>
          <div
            className="group grid"
            style={{ gridTemplateColumns: `repeat(${family.length}, minmax(0, 1fr))` }}
          >
            {family.map((f) => {
              const active = f.id === p.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={active}
                  aria-label={t.tg.diameterLabel(f.diameterMm?.toFixed(1) ?? "")}
                  onClick={() => onSwitch(f)}
                  className="opt opt-diameter flex-col gap-1 py-2"
                  style={{ minHeight: 56 }}
                >
                  <Collar color={collarColor(f.diameterMm)} ring={active} />
                  <span className="tnum text-[13px] font-bold">{f.diameterMm?.toFixed(1)}</span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {lengths.length > 1 && (
        <section className="px-4 pt-5">
          <h2 className="group-title px-1 pb-2">{t.tg.lengthMm}</h2>
          <div
            className="group grid"
            style={{ gridTemplateColumns: `repeat(${lengths.length}, minmax(0, 1fr))` }}
          >
            {lengths.map((l) => (
              <button
                key={l}
                type="button"
                aria-pressed={length === l}
                onClick={() => onLength(l)}
                className="opt tnum"
              >
                {l}
              </button>
            ))}
          </div>
        </section>
      )}

      {p.description && (
        <section className="px-4 pt-5">
          <p className="text-[15px] leading-relaxed">{p.description}</p>
        </section>
      )}

      {Object.keys(p.specs).length > 0 && (
        <section className="px-4 pt-5">
          <h2 className="group-title px-1 pb-2">{t.tg.specs}</h2>
          <dl className="group">
            {Object.entries(p.specs).map(([k, v]) => (
              <div key={k} className="row justify-between">
                <dt className="row-sub">{k}</dt>
                <dd className="row-title tnum text-right">{v}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      <nav className="bottom-bar">
        <button type="button" className="btn-primary" onClick={onOrder}>
          {t.tg.order}
        </button>
      </nav>
    </div>
  );
}
