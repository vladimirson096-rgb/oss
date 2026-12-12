import { formatUzPhone, telHref } from "@/lib/format";
import type { SiteContent } from "@/lib/types";
import { Logo } from "./Logo";

export function Footer({ content }: { content: SiteContent }) {
  return (
    <footer className="border-ink/10 border-t py-12">
      <div className="text-ink-soft mx-auto flex max-w-[1240px] flex-col gap-6 px-5 text-sm md:flex-row md:items-center md:justify-between md:px-8">
        <Logo />
        <p className="max-w-[48ch]">{content.address}</p>
        <a href={telHref(content.phone)} className="tabular text-ink">
          {formatUzPhone(content.phone)}
        </a>
        <p>© Представительство Osstem Implant в Ташкенте</p>
      </div>
    </footer>
  );
}
