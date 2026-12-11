import Link from "next/link";
import { Suspense } from "react";
import { Loading, PageHead } from "@/components/admin/PageHead";
import { loadKb, type KbFilter } from "@/lib/admin-data";
import { KbEditor } from "./KbEditor";
import { KbRow } from "./KbRow";

const FILTERS: { value: KbFilter; label: string }[] = [
  { value: "all", label: "Все" },
  { value: "unverified", label: "Ждут проверки" },
  { value: "ai", label: "Ответы AI" },
  { value: "faq", label: "В FAQ на сайте" },
];

export default function KbPage({ searchParams }: PageProps<"/admin/kb">) {
  return (
    <>
      <PageHead
        title="База знаний"
        text="Ассистент сначала ищет ответ здесь. Если похожего вопроса нет, отвечает AI и добавляет запись со статусом «ждёт проверки»."
      />
      <KbEditor />
      <Suspense fallback={<Loading />}>
        <KbList searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function KbList({ searchParams }: { searchParams: PageProps<"/admin/kb">["searchParams"] }) {
  const sp = await searchParams;
  const filter = (FILTERS.some((f) => f.value === sp.filter) ? sp.filter : "all") as KbFilter;
  const q = typeof sp.q === "string" ? sp.q.slice(0, 100) : "";
  const rows = await loadKb(filter, q);
  return (
    <>
      <div className="mt-10 mb-6 flex flex-wrap items-center justify-between gap-4">
        <nav className="flex flex-wrap gap-2" aria-label="Фильтр базы знаний">
          {FILTERS.map((f) => (
            <Link
              key={f.value}
              href={`/admin/kb?${new URLSearchParams({ filter: f.value, ...(q ? { q } : {}) })}`}
              aria-current={filter === f.value ? "page" : undefined}
              className={`rounded-full px-4 py-1.5 text-sm ${filter === f.value ? "bg-ink text-paper" : "bg-ink/6 text-ink-soft hover:text-ink"}`}
            >
              {f.label}
            </Link>
          ))}
        </nav>
        <form className="flex gap-2" role="search">
          <input type="hidden" name="filter" value={filter} />
          <label htmlFor="kb-q" className="sr-only">
            Поиск
          </label>
          <input
            id="kb-q"
            name="q"
            defaultValue={q}
            placeholder="Поиск"
            className="border-ink/20 focus:border-cobalt rounded-full border bg-white px-4 py-1.5 outline-none"
          />
        </form>
      </div>
      {rows.length === 0 ? (
        <p className="text-ink-soft">Записей по этому фильтру нет.</p>
      ) : (
        <ul className="divide-ink/10 border-ink/10 divide-y border-y" data-testid="kb-list">
          {rows.map((r) => (
            <KbRow
              key={r.id}
              e={{
                id: r.id,
                question: r.question,
                answer: r.answer,
                source: r.source,
                status: r.status,
                showInFaq: r.showInFaq,
                hits: r.hits,
              }}
            />
          ))}
        </ul>
      )}
    </>
  );
}
