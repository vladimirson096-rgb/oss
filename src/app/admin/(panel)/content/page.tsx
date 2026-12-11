import { Suspense } from "react";
import { Loading, PageHead } from "@/components/admin/PageHead";
import { loadContent } from "@/lib/admin-data";
import { ContentForm } from "./ContentForm";

export default function ContentPage() {
  return (
    <>
      <PageHead
        title="Контент"
        text="Тексты первого экрана, контакты и шаги заказа. Сохранение сразу публикует изменения."
      />
      <Suspense fallback={<Loading rows={6} />}>
        <Content />
      </Suspense>
    </>
  );
}

async function Content() {
  const c = await loadContent();
  return <ContentForm c={c} />;
}
