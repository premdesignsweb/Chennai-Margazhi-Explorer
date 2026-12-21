import type { Metadata } from "next";
import Link from "next/link";
import { getT } from "@/lib/i18n";
import { filterConcerts, flat, getSeasonContext, instrumentCounts, paginate, qs, seasonConcerts, sortChrono } from "@/lib/queries";
import ConcertCard from "@/components/ConcertCard";
import { EmptyState, PageTitle, Pagination } from "@/components/ui";

export const metadata: Metadata = { title: "Instruments" };

export default async function Instruments({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const p = flat(await searchParams); const { t, lang } = await getT();
  const { ds, season } = await getSeasonContext();
  const all = await seasonConcerts(season); const counts = instrumentCounts(all);
  const instruments = ds.specializations.filter((s) => s.category === "instrument" || s.id === "vocal");
  const results = p.instrument ? sortChrono(filterConcerts(all, { instrument: p.instrument, role: p.role })) : [];
  const pg = paginate(results, Number(p.page) || 1, 24);
  const chip = (on: boolean) => `rounded-full border px-4 py-2 text-sm ${on ? "border-goldb bg-tint font-medium" : "border-line bg-surface hover:border-goldb"}`;
  return (
    <>
      <PageTitle title={t("instruments_title")} sub={t("instruments_hint")} />
      <div className="flex flex-wrap gap-2">
        {instruments.map((s) => { const n = counts.get(s.id) ?? 0; return <Link key={s.id} href={`/instruments${qs({}, { instrument: s.id, role: p.role })}`} className={`${chip(p.instrument === s.id)} ${n === 0 ? "opacity-60" : ""}`}>{s.name} <span className="text-gold">{n}</span></Link>; })}
      </div>
      {p.instrument && (
        <section className="mt-8">
          <div className="mb-4 flex flex-wrap items-center gap-2 text-sm">
            <span className="text-muted">{t("featuring")}:</span>
            <Link className={chip(p.role !== "main")} href={`/instruments${qs(p, { role: "", page: "" })}`}>{t("as_any")}</Link>
            <Link className={chip(p.role === "main")} href={`/instruments${qs(p, { role: "main", page: "" })}`}>{t("as_main")}</Link>
            <span className="ml-auto text-muted" aria-live="polite">{pg.total} {t("results")}</span>
          </div>
          {pg.items.length ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{pg.items.map((c) => <ConcertCard key={c.id} c={c} t={t} lang={lang} />)}</div> : <EmptyState title={t("no_results")} hint={t("no_results_hint")} />}
          <Pagination page={pg.page} pages={pg.pages} hrefFor={(n) => `/instruments${qs(p, { page: String(n) })}`} t={t} />
        </section>)}
    </>
  );
}
