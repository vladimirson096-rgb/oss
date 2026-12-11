import { AssistantWidget } from "@/components/assistant/AssistantWidget";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a
        href="#catalog"
        className="bg-ink text-paper sr-only z-[60] rounded px-4 py-2 focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Перейти к каталогу
      </a>
      {children}
      <AssistantWidget />
    </>
  );
}
