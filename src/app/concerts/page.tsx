import type { Metadata } from "next";
import { getT } from "@/lib/i18n";
import { filterConcerts, flat, getSeasonContext, paginate, qs, seasonConcerts, sortConcerts } from "@/lib/queries";
import { seasonState } from "@/lib/seasons";
import ConcertCard from "@/components/ConcertCard";
import ConcertTable from "@/components/ConcertTable";
import FilterForm from "@/components/FilterForm";
import { EmptyState, PageTitle, Pagination, SeasonNotice } from "@/components/ui";

export const metadata: Metadata = { title: "Concerts" };
const PAGE = 24;

export default async function Concerts({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const p = flat(await searchParams); const { t, lang } = await getT();
  const { ds, season, today } = await getSeasonContext();
  if (!season) return <EmptyState title={t("no_season")} />;
  const all = await seasonConcerts(season);
  const found = sortConcerts(filterConcerts(all, p), p.sort);
  const pg = paginate(found, Number(p.page) || 1, PAGE);
  return (
    <>
      <PageTitle title={t("nav_concerts")} sub={season.name} />
      <SeasonNotice state={seasonState(season, today)} empty={all.length === 0} t={t} />
      {all.length > 0 && (
        <>
          <FilterForm p={p} venues={ds.venues} specs={ds.specializations} t={t} />
          <p className="mb-4 text-sm text-muted" aria-live="polite">{pg.total} {t("results")}</p>
          {pg.items.length === 0 ? <EmptyState title={t("no_results")} hint={t("no_results_hint")} /> :
            p.view === "table" ? <ConcertTable items={pg.items} t={t} lang={lang} /> :
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{pg.items.map((c) => <ConcertCard key={c.id} c={c} t={t} lang={lang} />)}</div>}
          <Pagination page={pg.page} pages={pg.pages} hrefFor={(n) => `/concerts${qs(p, { page: String(n) })}`} t={t} />
        </>
      )}
    </>
  );
}
