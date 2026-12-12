/**
 * Typographic wordmark. Replace with the official Osstem logo file (public/brand/osstem-logo.svg)
 * once the representative office provides it.
 */
export function Logo({ className = "", tone = "dark" }: { className?: string; tone?: "dark" | "light" }) {
  return (
    <span className={`inline-flex items-baseline gap-2 ${className}`}>
      <span
        className={`font-display text-[22px] leading-none font-extrabold tracking-[-0.02em] ${
          tone === "light" ? "text-white" : "text-brand"
        }`}
      >
        OSSTEM
      </span>
      <span
        className={`text-[10px] leading-none font-semibold tracking-[0.22em] uppercase ${
          tone === "light" ? "text-white/80" : "text-ink-soft"
        }`}
      >
        Implant · Tashkent
      </span>
    </span>
  );
}
