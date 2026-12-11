export function PageHead({
  title,
  text,
  children,
}: {
  title: string;
  text?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="t-h2 text-[clamp(1.6rem,1.3rem+1vw,2.2rem)]">{title}</h1>
        {text && <p className="text-ink-soft mt-2 max-w-[64ch]">{text}</p>}
      </div>
      {children}
    </div>
  );
}

export function Loading({ rows = 4 }: { rows?: number }) {
  return (
    <div className="grid gap-3" aria-busy="true" aria-label="Загрузка">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="bg-ink/6 h-14 animate-pulse rounded-[var(--radius-m)]" />
      ))}
    </div>
  );
}
