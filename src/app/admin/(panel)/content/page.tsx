import { Suspense } from "react";
import { LangTabs } from "@/components/admin/LangTabs";
import { Loading, PageHead } from "@/components/admin/PageHead";
import { toLang } from "@/i18n/config";
import { loadContent } from "@/lib/admin-data";
import { ContentForm } from "./ContentForm";

export default function ContentPage({ searchParams }: PageProps<"/admin/content">) {
  return (
    <>
      <PageHead
        title="Контент"
        text="Тексты первого экрана, адрес, часы и шаги заказа на трёх языках. Телефон, Telegram и email общие, они на вкладке RU. Сохранение сразу публикует изменения."
      />
      <Suspense fallback={<Loading rows={6} />}>
        <Content searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Content({ searchParams }: { searchParams: PageProps<"/admin/content">["searchParams"] }) {
  const lang = toLang((await searchParams).lang);
  const c = await loadContent(lang);
  return (
    <>
      <div className="mb-8">
        <LangTabs base="/admin/content" current={lang} />
      </div>
      <ContentForm key={lang} c={c} lang={lang} />
    </>
  );
}
