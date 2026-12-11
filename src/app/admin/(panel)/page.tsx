import Link from "next/link";
import { Suspense } from "react";
import { Loading, PageHead } from "@/components/admin/PageHead";
import { Badge } from "@/components/admin/ui";
import { loadDashboard } from "@/lib/admin-data";
import { formatDateTime } from "@/lib/dates";
import { formatUzPhone } from "@/lib/format";

export default function DashboardPage() {
  return (
    <>
      <PageHead title="Сводка" text="Что требует внимания сегодня." />
      <Suspense fallback={<Loading rows={3} />}>
        <Dashboard />
      </Suspense>
    </>
  );
}

async function Dashboard() {
  const d = await loadDashboard();
  const tiles = [
    {
      href: "/admin/leads",
      value: d.leadsNew,
      label: "новых заявок",
      tone: d.leadsNew ? "text-gold-deep" : "",
    },
    {
      href: "/admin/kb?filter=unverified",
      value: d.kbUnverified,
      label: "ответов AI ждут проверки",
      tone: d.kbUnverified ? "text-cobalt" : "",
    },
    { href: "/admin/messages", value: d.messagesToday, label: "вопросов ассистенту за сутки", tone: "" },
    { href: "/admin/kb", value: d.kbTotal, label: "записей в базе знаний", tone: "" },
  ];
  return (
    <div className="grid gap-10">
      <ul className="border-ink/10 grid grid-cols-2 border-y md:grid-cols-4">
        {tiles.map((t) => (
          <li
            key={t.href}
            className="border-ink/10 border-b md:border-r md:border-b-0 md:last:border-r-0 [&:nth-child(odd)]:border-r"
          >
            <Link href={t.href} className="hover:bg-paper-deep/60 block px-4 py-6 transition-colors">
              <span className={`tabular font-display block text-4xl font-semibold ${t.tone}`}>{t.value}</span>
              <span className="text-ink-soft mt-1 block text-sm">{t.label}</span>
            </Link>
          </li>
        ))}
      </ul>

      <section>
        <h2 className="t-h3">Последние заявки</h2>
        {d.recentLeads.length === 0 ? (
          <p className="text-ink-soft mt-3">
            Заявок пока нет. Они появятся здесь и в Telegram, как только кто-то заполнит форму.
          </p>
        ) : (
          <ul className="divide-ink/10 mt-4 divide-y">
            {d.recentLeads.map((l) => (
              <li key={l.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <span>
                  <span className="font-medium">{l.name}</span>
                  <span className="tabular text-ink-soft ml-3">{formatUzPhone(l.phone)}</span>
                </span>
                <span className="flex items-center gap-3">
                  {l.status === "new" && <Badge tone="gold">Новая</Badge>}
                  <span className="text-ink-soft text-sm">{formatDateTime(l.createdAt)}</span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
