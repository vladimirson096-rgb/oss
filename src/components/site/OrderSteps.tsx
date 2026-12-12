import { getDict, type Lang } from "@/i18n";
import type { SiteContent } from "@/lib/types";
import { LineReveal } from "./LineReveal";

export function OrderSteps({ lang, steps }: { lang: Lang; steps: SiteContent["steps"] }) {
  const t = getDict(lang);
  return (
    <section id="order" aria-labelledby="order-title" className="py-24 md:py-32">
      <div className="mx-auto grid max-w-[1240px] gap-12 px-5 md:grid-cols-[0.8fr_1.2fr] md:px-8">
        <div>
          <div className="md:sticky md:top-28">
            <p className="t-eyebrow">{t.order.eyebrow}</p>
            <LineReveal id="order-title" className="t-h2 mt-3 max-w-[14ch]">
              {t.order.title}
            </LineReveal>
          </div>
        </div>
        <ol className="relative">
          {steps.map((s, i) => (
            <li key={i} className="relative grid grid-cols-[56px_1fr] gap-5 pb-10 last:pb-0">
              {i < steps.length - 1 && (
                <span className="bg-titanium-light absolute top-12 bottom-1 left-[23px] w-[2px]" aria-hidden>
                  <span className="step-rule bg-brand absolute inset-0" />
                </span>
              )}
              <span
                className="font-display bg-brand relative flex h-12 w-12 items-center justify-center rounded-full text-lg font-extrabold text-white"
                aria-hidden
              >
                {i + 1}
              </span>
              <div className="pt-2">
                <h3 className="t-h3">{s.title}</h3>
                <p className="text-ink-soft mt-2 max-w-[54ch]">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
