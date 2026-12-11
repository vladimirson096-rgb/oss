const fmt = new Intl.DateTimeFormat("ru-RU", {
  timeZone: "Asia/Tashkent",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

/** Tashkent time, "11.12.2026, 14:05". */
export function formatDateTime(d: Date | string): string {
  return fmt.format(typeof d === "string" ? new Date(d) : d);
}
