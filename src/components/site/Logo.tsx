export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`text-ink inline-flex items-center gap-2 ${className}`}>
      <svg width="16" height="26" viewBox="0 0 16 26" aria-hidden>
        <path d="M3 0 H13 L12 7 H4 Z" fill="var(--color-gold)" />
        <path d="M2 8 H14 L13 21 Q12 25 8 25 Q4 25 3 21 Z" fill="var(--color-titanium)" />
        <path
          d="M1 12 L15 10 M1 16 L15 14 M2 20 L14 18"
          stroke="var(--color-paper)"
          strokeWidth="1.4"
        />
      </svg>
      <span className="font-display text-[19px] font-semibold tracking-[-0.03em]">
        Dentaplant
      </span>
    </span>
  );
}
