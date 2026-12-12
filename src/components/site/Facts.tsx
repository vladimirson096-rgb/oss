import { getDict, type Lang } from "@/i18n";

export function Facts({ lang }: { lang: Lang }) {
  const t = getDict(lang);
  const FACTS = t.facts.items;
  return (
    <section aria-label={t.facts.label} className="border-ink/10 border-b">
      <ul className="divide-ink/10 mx-auto grid max-w-[1240px] divide-y px-5 md:grid-cols-3 md:divide-x md:divide-y-0 md:px-8">
        {FACTS.map((f) => (
          <li key={f.title} className="py-8 md:px-8 md:py-10 md:first:pl-0 md:last:pr-0">
            <p className="font-display text-xl font-extrabold tracking-[-0.02em]">
              <span
                className="bg-brand mr-3 inline-block h-2.5 w-2.5 rounded-full align-middle"
                aria-hidden
              />
              {f.title}
            </p>
            <p className="text-ink-soft mt-2 max-w-[36ch]">{f.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
