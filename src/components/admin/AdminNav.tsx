"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";

const ITEMS = [
  { href: "/admin", label: "Сводка" },
  { href: "/admin/leads", label: "Заявки" },
  { href: "/admin/messages", label: "Сообщения" },
  { href: "/admin/kb", label: "База знаний" },
  { href: "/admin/products", label: "Товары" },
  { href: "/admin/content", label: "Контент" },
];

export function AdminNav() {
  const path = usePathname();
  return (
    <nav aria-label="Разделы админки">
      <ul className="flex gap-1 overflow-x-auto md:flex-col">
        {ITEMS.map((it) => {
          const active = it.href === "/admin" ? path === "/admin" : path.startsWith(it.href);
          return (
            <li key={it.href}>
              <Link
                href={it.href}
                aria-current={active ? "page" : undefined}
                className={`relative block rounded-full px-4 py-2 text-[15px] whitespace-nowrap transition-colors ${
                  active ? "text-paper" : "text-titanium-light hover:text-paper"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="admin-nav"
                    className="bg-paper/12 absolute inset-0 rounded-full"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  />
                )}
                <span className="relative">{it.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
