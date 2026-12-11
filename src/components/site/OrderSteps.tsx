import type { SiteContent } from "@/lib/types";

export function OrderSteps({ steps }: { steps: SiteContent["steps"] }) {
  return (
    <section id="order" aria-labelledby="order-title" className="py-24 md:py-32">
      <div className="mx-auto grid max-w-[1240px] gap-12 px-5 md:grid-cols-[0.8fr_1.2fr] md:px-8">
        <div>
          <h2 id="order-title" className="t-h2 max-w-[14ch] md:sticky md:top-28">
            Как заказать
          </h2>
        </div>
        <ol className="relative">
          {steps.map((s, i) => (
            <li key={i} className="relative grid grid-cols-[56px_1fr] gap-5 pb-10 last:pb-0">
              {i < steps.length - 1 && (
                <span
                  className="bg-titanium-light absolute top-12 bottom-1 left-[23px] w-[2px]"
                  aria-hidden
                />
              )}
              <span
                className="font-display text-ink border-titanium-light bg-paper relative flex h-12 w-12 items-center justify-center rounded-full border-2 text-lg font-semibold"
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
