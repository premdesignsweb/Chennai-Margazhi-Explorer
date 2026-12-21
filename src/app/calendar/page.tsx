import type { Metadata } from "next";
import Link from "next/link";
import { getT } from "@/lib/i18n";
import { flat, getSeasonContext, qs, seasonConcerts, sortChrono } from "@/lib/queries";
import { addDays, formatDate, periodOf, weekStart } from "@/lib/time";
import ConcertCard from "@/components/ConcertCard";
import { EmptyState, PageTitle } from "@/components/ui";

export const metadata: Metadata = { title: "Calendar" };
const clamp = (d: string, a: string, b: string) => (d < a ? a : d > b ? b : d);

export default async function CalendarPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const p = flat(await searchParams); const { t, lang } = await getT();
  const { season, today } = await getSeasonContext();
  if (!season) return <EmptyState title={t("no_season")} />;
  const all = sortChrono(await seasonConcerts(season));
  const view = p.view === "week" || p.view === "day" ? p.view : "month";
  const date = /^\d{4}-\d{2}-\d{2}$/.test(p.date ?? "") ? p.date! : clamp(today, season.start_date, season.end_date);
  const on = (d: string) => all.filter((c) => c.date === d);
  const tab = (v: string, key: "month" | "week" | "day") => <Link key={v} href={`/calendar${qs({}, { view: v, date })}`} className={`rounded-full border px-4 py-1.5 text-sm ${view === v ? "border-goldb bg-tint font-medium" : "border-line bg-surface"}`}>{t(key)}</Link>;
  const nav = (label: string, d: string | null, v = view) => d ? <Link className="rounded-full border border-line bg-surface px-4 py-1.5 text-sm" href={`/calendar${qs({}, { view: v, date: d })}`}>{label}</Link> : <span className="rounded-full border border-line px-4 py-1.5 text-sm opacity-40">{label}</span>;
  const inSeason = (d: string) => (d >= season.start_date && d <= season.end_date ? d : null);

  let body: React.ReactNode; let heading: string;
  if (view === "month") {
    const first = date.slice(0, 7) + "-01"; const start = weekStart(first);
    const nextMonth = new Date(Date.UTC(+date.slice(0, 4), +date.slice(5, 7), 1)).toISOString().slice(0, 10);
    const prevMonth = addDays(first, -1).slice(0, 7) + "-01";
    heading = formatDate(first, lang, { month: "long", year: "numeric" });
    const cells = Array.from({ length: 42 }, (_, i) => addDays(start, i)).filter((d, i) => i < 35 || d < nextMonth);
    body = (
      <>
        <div className="mb-3 flex gap-2">{nav(t("prev"), addDays(first, -1) >= season.start_date ? prevMonth : null)}{nav(t("next"), nextMonth <= season.end_date ? nextMonth : null)}</div>
        <div className="grid grid-cols-7 gap-1 text-center text-xs text-muted">{cells.slice(0, 7).map((d) => <div key={d}>{formatDate(d, lang, { weekday: "short" })}</div>)}</div>
        <div className="mt-1 grid grid-cols-7 gap-1">
          {cells.map((d) => {
            const n = on(d).length; const inMonth = d.slice(0, 7) === date.slice(0, 7);
            return <Link key={d} href={`/calendar${qs({}, { view: "day", date: d })}`} aria-label={`${formatDate(d, lang)}: ${n}`} className={`min-h-16 rounded-lg border p-1.5 text-left text-sm ${inMonth ? "bg-surface" : "bg-transparent opacity-40"} ${d === today ? "border-goldb" : "border-line"}`}>
              <span>{+d.slice(8)}</span>{n > 0 && <span className="mt-1 block rounded bg-solid px-1 text-center text-xs text-onsolid">{n}</span>}</Link>;
          })}
        </div>
      </>);
  } else if (view === "week") {
    const ws = weekStart(date); const days = Array.from({ length: 7 }, (_, i) => addDays(ws, i));
    heading = `${formatDate(days[0], lang, { day: "numeric", month: "short" })} to ${formatDate(days[6], lang, { day: "numeric", month: "short", year: "numeric" })}`;
    body = (
      <>
        <div className="mb-3 flex gap-2">{nav(t("prev"), addDays(ws, -1) >= season.start_date ? addDays(ws, -7) : null)}{nav(t("next"), addDays(ws, 7) <= season.end_date ? addDays(ws, 7) : null)}</div>
        <div className="grid gap-3 md:grid-cols-7">
          {days.map((d) => (
            <section key={d} className={`rounded-xl border bg-surface p-2.5 ${d === today ? "border-goldb" : "border-line"}`}>
              <h3 className="mb-2 text-sm font-semibold"><Link href={`/calendar${qs({}, { view: "day", date: d })}`} className="hover:text-brand">{formatDate(d, lang, { weekday: "short", day: "numeric", month: "short" })}</Link></h3>
              <ul className="space-y-1.5 text-xs">{on(d).map((c) => <li key={c.id}><Link href={`/concerts/${c.id}`} className="hover:text-brand"><span className="text-gold">{c.start_time?.slice(0, 5)}</span> {c.title}</Link></li>)}</ul>
            </section>))}
        </div>
      </>);
  } else {
    heading = formatDate(date, lang, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    const day = on(date);
    body = (
      <>
        <div className="mb-4 flex gap-2">{nav(t("prev"), inSeason(addDays(date, -1)))}{nav(t("next"), inSeason(addDays(date, 1)))}{nav(t("month"), date, "month")}</div>
        {day.length === 0 ? <EmptyState title={t("no_concerts_day")} /> : (["morning", "afternoon", "evening"] as const).map((per) => {
          const l = day.filter((c) => periodOf(c.start_time) === per); if (!l.length) return null;
          return <section key={per} className="mb-6"><h3 className="mb-3 text-xl text-brand">{t(per)}</h3><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{l.map((c) => <ConcertCard key={c.id} c={c} t={t} lang={lang} showDate={false} />)}</div></section>;
        })}
        {day.some((c) => !c.start_time) && <section><h3 className="mb-3 text-xl text-brand">{t("not_announced")}</h3><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{day.filter((c) => !c.start_time).map((c) => <ConcertCard key={c.id} c={c} t={t} lang={lang} showDate={false} />)}</div></section>}
      </>);
  }
  return (
    <>
      <PageTitle title={t("nav_calendar")} sub={season.name} />
      <div className="mb-5 flex flex-wrap items-center gap-2">{tab("month", "month")}{tab("week", "week")}{tab("day", "day")}<h2 className="ml-3 text-xl text-brand">{heading}</h2></div>
      {all.length === 0 ? <EmptyState title={t("season_not_announced")} hint={t("season_not_announced_hint")} /> : body}
    </>
  );
}
