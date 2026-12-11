import type { Metadata } from "next";
import Link from "next/link";
import { AdminNav } from "@/components/admin/AdminNav";
import { logout } from "../actions";

export const metadata: Metadata = { title: "Админка", robots: { index: false } };

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-svh md:grid md:grid-cols-[232px_1fr]">
      <aside className="bg-ink text-paper flex flex-col gap-6 px-4 py-5 md:sticky md:top-0 md:h-svh md:py-7">
        <Link href="/admin" className="font-display px-4 text-lg font-semibold">
          Dentaplant<span className="text-gold"> admin</span>
        </Link>
        <AdminNav />
        <div className="flex gap-5 px-4 text-sm md:mt-auto md:flex-col md:gap-2">
          <Link href="/" className="text-titanium-light hover:text-paper">
            Открыть сайт
          </Link>
          <form action={logout}>
            <button type="submit" className="text-titanium-light hover:text-paper">
              Выйти
            </button>
          </form>
        </div>
      </aside>
      <main className="min-w-0 px-5 py-8 md:px-10 md:py-10">{children}</main>
    </div>
  );
}
