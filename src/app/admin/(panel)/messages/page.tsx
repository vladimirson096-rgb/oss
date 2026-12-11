import Link from "next/link";
import { Suspense } from "react";
import { Loading, PageHead } from "@/components/admin/PageHead";
import { loadMessages } from "@/lib/admin-data";
import { MessageRow } from "./MessageRow";

export default function MessagesPage({ searchParams }: PageProps<"/admin/messages">) {
  return (
    <>
      <PageHead
        title="Сообщения"
        text="Вопросы пользователей ассистенту и ответы, которые они получили. Исправленный ответ можно сразу записать в базу знаний."
      />
      <Suspense fallback={<Loading />}>
        <Messages searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Messages({ searchParams }: { searchParams: PageProps<"/admin/messages">["searchParams"] }) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.slice(0, 100) : "";
  const page = Math.max(1, Number(sp.page) || 1);
  const { rows, total, pages } = await loadMessages(q, page);
  return (
    <>
      <form className="mb-6 flex max-w-[520px] gap-2" role="search">
        <label htmlFor="msg-q" className="sr-only">
          Поиск по сообщениям
        </label>
        <input
          id="msg-q"
          name="q"
          defaultValue={q}
          placeholder="Поиск по вопросу или ответу"
          className="border-ink/20 focus:border-cobalt flex-1 rounded-full border bg-white px-4 py-2 outline-none"
        />
        <button className="bg-ink text-paper rounded-full px-5 text-sm font-semibold">Найти</button>
      </form>
      <p className="text-ink-soft mb-3 text-sm">Всего: {total}</p>
      {rows.length === 0 ? (
        <p className="text-ink-soft">
          {q ? "Ничего не нашлось. Измените запрос." : "Пользователи ещё не писали ассистенту."}
        </p>
      ) : (
        <ul className="divide-ink/10 border-ink/10 divide-y border-y" data-testid="messages-list">
          {rows.map((m) => (
            <MessageRow key={m.id} m={{ ...m, createdAt: m.createdAt.toISOString() }} />
          ))}
        </ul>
      )}
      {pages > 1 && (
        <nav className="mt-6 flex gap-2" aria-label="Страницы">
          {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
            <Link
              key={p}
              href={`/admin/messages?${new URLSearchParams({ ...(q ? { q } : {}), page: String(p) })}`}
              aria-current={p === page ? "page" : undefined}
              className={`tabular rounded-full px-3 py-1 text-sm ${p === page ? "bg-ink text-paper" : "bg-ink/6"}`}
            >
              {p}
            </Link>
          ))}
        </nav>
      )}
    </>
  );
}
