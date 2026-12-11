import type { Metadata } from "next";
import { Logo } from "@/components/site/Logo";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Вход в админку", robots: { index: false } };

export default function LoginPage() {
  return (
    <main className="bg-ink flex min-h-svh items-center justify-center px-5">
      <div className="bg-paper w-full max-w-[400px] rounded-[var(--radius-l)] p-8">
        <Logo />
        <h1 className="t-h3 mt-8">Вход в админку</h1>
        <p className="text-ink-soft mt-2 text-sm">Пароль задаётся переменной ADMIN_PASSWORD на сервере.</p>
        <LoginForm />
      </div>
    </main>
  );
}
