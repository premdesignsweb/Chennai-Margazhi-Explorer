/** All "today" and time-of-day logic uses Asia/Kolkata, whatever the server or visitor timezone. */
export const TZ = "Asia/Kolkata";

export function todayIST(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

export function nowTimeIST(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour: "2-digit", minute: "2-digit", hour12: false }).format(now);
}

export type Period = "morning" | "afternoon" | "evening";
export function periodOf(time: string | null): Period | null {
  if (!time) return null;
  const h = parseInt(time.slice(0, 2), 10);
  return h < 12 ? "morning" : h < 17 ? "afternoon" : "evening";
}

const LOCALES: Record<string, string> = { en: "en-IN", ta: "ta-IN", hi: "hi-IN" };

export function formatDate(date: string, lang = "en", opts: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short", year: "numeric" }): string {
  return new Intl.DateTimeFormat(LOCALES[lang] ?? "en-IN", { ...opts, timeZone: "UTC" }).format(new Date(date + "T00:00:00Z"));
}

export function formatTime(time: string | null): string | null {
  if (!time) return null;
  const [h, m] = time.split(":").map(Number);
  return `${h % 12 === 0 ? 12 : h % 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}

export function addDays(date: string, n: number): string {
  const d = new Date(date + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10);
}

/** Monday of the week containing `date`. */
export function weekStart(date: string): string {
  const d = new Date(date + "T00:00:00Z"); const dow = (d.getUTCDay() + 6) % 7; return addDays(date, -dow);
}

export function daysBetween(a: string, b: string): number {
  return Math.round((Date.parse(b + "T00:00:00Z") - Date.parse(a + "T00:00:00Z")) / 86400000);
}
