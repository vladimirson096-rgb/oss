import { formatUzPhone, telHref, telegramBotLink } from "@/lib/format";
import { LineReveal } from "./LineReveal";
import type { Product, SiteContent } from "@/lib/types";
import { LeadForm } from "./LeadForm";
import { getDict, type Lang } from "@/i18n";

export function Contact({
  lang,
  content,
  products,
}: {
  lang: Lang;
  content: SiteContent;
  products: Product[];
}) {
  const t = getDict(lang);
  return (
    <section id="contact" aria-labelledby="contact-title" className="py-24 md:py-32">
      <div className="mx-auto grid max-w-[1240px] gap-14 px-5 md:grid-cols-[0.9fr_1.1fr] md:px-8">
        <div>
          <p className="t-eyebrow">{t.contact.eyebrow}</p>
          <LineReveal id="contact-title" className="t-h2 mt-3 max-w-[14ch]">
            {t.contact.title}
          </LineReveal>
          <p className="text-ink-soft mt-5 max-w-[44ch]">{t.contact.lead}</p>
          <dl className="mt-10 grid gap-5">
            <div>
              <dt className="text-ink-soft text-sm">{t.contact.phone}</dt>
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
              <dt className="text-ink-soft text-sm">{t.contact.office}</dt>
              <dd className="max-w-[36ch]">{content.address}</dd>
            </div>
            <div>
              <dt className="text-ink-soft text-sm">{t.contact.hours}</dt>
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
