import Link from "next/link";
import { Suspense } from "react";
import { Loading, PageHead } from "@/components/admin/PageHead";
import { Badge, DeleteButton } from "@/components/admin/ui";
import { loadLeads } from "@/lib/admin-data";
import { formatDateTime } from "@/lib/dates";
import { formatUzPhone, telHref } from "@/lib/format";
import { deleteLead, setLeadStatus } from "../../actions";

const STATUSES = [
  { value: "all", label: "Все" },
  { value: "new", label: "Новые" },
  { value: "in_progress", label: "В работе" },
  { value: "closed", label: "Закрытые" },
] as const;
type Status = (typeof STATUSES)[number]["value"];

export default function LeadsPage({ searchParams }: PageProps<"/admin/leads">) {
  return (
    <>
      <PageHead
        title="Заявки"
        text="Заявки с сайта и из Telegram Mini App. Каждая новая заявка дублируется в бота."
      />
      <Suspense fallback={<Loading />}>
        <Leads searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Leads({ searchParams }: { searchParams: PageProps<"/admin/leads">["searchParams"] }) {
  const sp = await searchParams;
  const status = (STATUSES.some((s) => s.value === sp.status) ? sp.status : "all") as Status;
  const rows = await loadLeads(status);
  return (
    <>
      <nav className="mb-6 flex flex-wrap gap-2" aria-label="Фильтр по статусу">
        {STATUSES.map((s) => (
          <Link
            key={s.value}
            href={s.value === "all" ? "/admin/leads" : `/admin/leads?status=${s.value}`}
            aria-current={status === s.value ? "page" : undefined}
            className={`rounded-full px-4 py-1.5 text-sm ${status === s.value ? "bg-ink text-paper" : "bg-ink/6 text-ink-soft hover:text-ink"}`}
          >
            {s.label}
          </Link>
        ))}
      </nav>
      {rows.length === 0 ? (
        <p className="text-ink-soft">В этом статусе заявок нет.</p>
      ) : (
        <ul className="divide-ink/10 border-ink/10 divide-y border-y" data-testid="leads-list">
          {rows.map(({ lead, productName }) => (
            <li key={lead.id} className="grid gap-3 py-5 md:grid-cols-[1fr_auto] md:items-start">
              <div>
                <p className="flex flex-wrap items-center gap-3">
                  <span className="font-medium">{lead.name}</span>
                  <a href={telHref(lead.phone)} className="tabular text-cobalt">
                    {formatUzPhone(lead.phone)}
                  </a>
                  <Badge tone={lead.channel === "telegram" ? "cobalt" : "muted"}>
                    {lead.channel === "telegram" ? "Mini App" : "Сайт"}
                  </Badge>
                  {lead.locale !== "ru" && <Badge tone="muted">{lead.locale.toUpperCase()}</Badge>}
                  {!lead.telegramSent && <Badge tone="danger">Не ушла в Telegram</Badge>}
                </p>
                {productName && <p className="text-ink-soft mt-1 text-sm">Товар: {productName}</p>}
                {lead.message && <p className="mt-2 max-w-[70ch] whitespace-pre-wrap">{lead.message}</p>}
                <p className="text-titanium mt-2 text-xs">
                  {formatDateTime(lead.createdAt)}
                  {lead.telegramUser && ` · Telegram: ${lead.telegramUser}`}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <form action={setLeadStatus} className="flex items-center gap-2">
                  <input type="hidden" name="id" value={lead.id} />
                  <label className="sr-only" htmlFor={`st-${lead.id}`}>
                    Статус
                  </label>
                  <select
                    id={`st-${lead.id}`}
                    name="status"
                    defaultValue={lead.status}
                    className="border-ink/20 rounded-full border bg-white px-3 py-1.5 text-sm"
                  >
                    <option value="new">Новая</option>
                    <option value="in_progress">В работе</option>
                    <option value="closed">Закрыта</option>
                  </select>
                  <button type="submit" className="text-cobalt text-sm font-medium">
                    Сохранить
                  </button>
                </form>
                <DeleteButton action={deleteLead} id={lead.id} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
