import type { Metadata } from "next";
import Link from "next/link";
import { getT } from "@/lib/i18n";
import { artisteStats, flat, getSeasonContext, paginate, qs, seasonConcerts } from "@/lib/queries";
import { EmptyState, PageTitle, Pagination } from "@/components/ui";

export const metadata: Metadata = { title: "Artistes" };
const sortKey = (n: string) => n.replace(/^((dr|vid|sri|smt|prof)\.?\s+)+/i, "").trim().toUpperCase();

export default async function Artistes({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const p = flat(await searchParams); const { t } = await getT();
  const { season } = await getSeasonContext();
  const stats = artisteStats(await seasonConcerts(season)).sort((a, b) => sortKey(a.artiste.name).localeCompare(sortKey(b.artiste.name)));
  const letters = [...new Set(stats.map((s) => sortKey(s.artiste.name)[0]).filter(Boolean))];
  const q = p.q?.toLowerCase().replace(/[^a-z ]/g, "").trim();
  const list = stats.filter((s) => (!p.letter || sortKey(s.artiste.name).startsWith(p.letter)) &&
    (!q || [s.artiste.name, ...s.artiste.alt_names].some((n) => n.toLowerCase().replace(/[^a-z ]/g, "").includes(q))));
  const pg = paginate(list, Number(p.page) || 1, 60);
  return (
    <>
      <PageTitle title={t("artistes_title")} sub={season?.name} />
      <form className="mb-4 flex max-w-lg gap-2" role="search"><input name="q" defaultValue={p.q} aria-label={t("artiste_search")} placeholder={t("artiste_search")} className="min-w-0 flex-1 rounded-full border border-line bg-surface px-5 py-2.5" />
        <button className="rounded-full bg-solid px-5 py-2.5 text-sm font-medium text-onsolid">{t("search")}</button></form>
      <nav className="mb-6 flex flex-wrap gap-1.5" aria-label="A to Z">
        <Link href="/artistes" className={`rounded-md border px-2.5 py-1 text-sm ${!p.letter ? "border-goldb bg-tint" : "border-line"}`}>{t("all")}</Link>
        {letters.map((l) => <Link key={l} href={`/artistes${qs({}, { letter: l })}`} className={`rounded-md border px-2.5 py-1 text-sm ${p.letter === l ? "border-goldb bg-tint" : "border-line"}`}>{l}</Link>)}
      </nav>
      <p className="mb-4 text-sm text-muted">{list.length} {t("artistes_count")}</p>
      {pg.items.length === 0 ? <EmptyState title={t("no_results")} hint={t("no_results_hint")} /> : (
        <ul className="grid gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
          {pg.items.map((s) => <li key={s.artiste.id} className="border-b border-line"><Link href={`/artistes/${s.artiste.id}`} className="flex justify-between py-2.5 hover:text-brand"><span>{s.artiste.name}</span><span className="text-sm text-gold">{s.concerts}</span></Link></li>)}
        </ul>)}
      <Pagination page={pg.page} pages={pg.pages} hrefFor={(n) => `/artistes${qs(p, { page: String(n) })}`} t={t} />
    </>
  );
}
