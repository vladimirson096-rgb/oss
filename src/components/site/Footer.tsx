import { formatUzPhone, telHref } from "@/lib/format";
import type { SiteContent } from "@/lib/types";
import { Logo } from "./Logo";

export function Footer({ content }: { content: SiteContent }) {
  return (
    <footer className="border-ink/10 overflow-clip border-t pt-12">
      <div className="text-ink-soft mx-auto flex max-w-[1240px] flex-col gap-6 px-5 text-sm md:flex-row md:items-center md:justify-between md:px-8">
        <Logo />
        <p className="max-w-[48ch]">{content.address}</p>
        <a href={telHref(content.phone)} className="tabular text-ink whitespace-nowrap">
          {formatUzPhone(content.phone)}
        </a>
        <p>© Представительство Osstem Implant в Ташкенте</p>
      </div>
      {/* Finale: brand word set edge to edge (frontend-atlas text-effects #14, tier 2). */}
      <div className="wordmark-wrap mx-auto mt-10 max-w-[1240px] px-5 md:px-8" aria-hidden>
        <p className="wordmark-fit font-display text-brand font-extrabold select-none">OSSTEM</p>
      </div>
    </footer>
  );
}
