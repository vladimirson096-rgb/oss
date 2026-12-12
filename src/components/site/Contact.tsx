import { formatUzPhone, telHref, telegramBotLink } from "@/lib/format";
import { LineReveal } from "./LineReveal";
import type { Product, SiteContent } from "@/lib/types";
import { LeadForm } from "./LeadForm";

export function Contact({ content, products }: { content: SiteContent; products: Product[] }) {
  return (
    <section id="contact" aria-labelledby="contact-title" className="py-24 md:py-32">
      <div className="mx-auto grid max-w-[1240px] gap-14 px-5 md:grid-cols-[0.9fr_1.1fr] md:px-8">
        <div>
          <p className="t-eyebrow">Контакты</p>
          <LineReveal id="contact-title" className="t-h2 mt-3 max-w-[14ch]">
            Запросить счёт
          </LineReveal>
          <p className="text-ink-soft mt-5 max-w-[44ch]">
            Оставьте номер, менеджер уточнит размеры и пришлёт счёт. Заявка сразу приходит нам в Telegram.
          </p>
          <dl className="mt-10 grid gap-5">
            <div>
              <dt className="text-ink-soft text-sm">Телефон</dt>
              <dd>
                <a href={telHref(content.phone)} className="tabular font-display text-xl">
                  {formatUzPhone(content.phone)}
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-ink-soft text-sm">Telegram</dt>
              <dd>
                <a href={telegramBotLink(content.telegram, "contacts")} className="text-brand font-semibold">
                  @{content.telegram}
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-ink-soft text-sm">Склад и офис</dt>
              <dd className="max-w-[36ch]">{content.address}</dd>
            </div>
            <div>
              <dt className="text-ink-soft text-sm">Часы работы</dt>
              <dd>{content.hours}</dd>
            </div>
          </dl>
        </div>
        <div className="bg-paper-deep rounded-[var(--radius-l)] p-6 md:p-10">
          <LeadForm products={products.map((p) => ({ slug: p.slug, name: p.name }))} />
        </div>
      </div>
    </section>
  );
}
