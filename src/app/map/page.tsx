import type { Metadata } from "next";
import Link from "next/link";
import { getT } from "@/lib/i18n";
import { filterConcerts, flat, getSeasonContext, mapsDirections, osmLink, seasonConcerts, venueStats } from "@/lib/queries";
import MapLoader from "@/components/MapLoader";
import { EmptyState, PageTitle } from "@/components/ui";

export const metadata: Metadata = { title: "Map" };
const field = "rounded-lg border border-line bg-surface px-3 py-2 text-sm";

export default async function MapPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const p = flat(await searchParams); const { t } = await getT();
  const { ds, season } = await getSeasonContext();
  const filtered = filterConcerts(await seasonConcerts(season), { date: p.date, category: p.category });
  const filtering = Boolean(p.date || p.category);
  const stats = venueStats(filtered, ds.venues).filter((s) => !filtering || s.concerts > 0);
  const mapped = stats.filter((s) => s.venue.latitude != null);
  const unmapped = stats.filter((s) => s.venue.latitude == null);
  return (
    <>
      <PageTitle title={t("map_title")} sub={season?.name} />
      <form className="mb-5 flex flex-wrap items-end gap-3">
        <label className="text-sm"><span className="mb-1 block text-muted">{t("date")}</span><input type="date" name="date" defaultValue={p.date} className={field} /></label>
        <label className="text-sm"><span className="mb-1 block text-muted">{t("category")}</span>
          <select name="category" defaultValue={p.category ?? ""} className={field}><option value="">{t("all_categories")}</option>{ds.specializations.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
        <button className="rounded-full bg-solid px-5 py-2 text-sm font-medium text-onsolid">{t("apply")}</button>
        <Link href="/map" className="py-2 text-sm text-brand underline">{t("reset")}</Link>
      </form>
      {mapped.length ? <MapLoader height={520} venues={mapped.map((s) => ({ id: s.venue.id, name: s.venue.name, address: s.venue.address, lat: s.venue.latitude!, lng: s.venue.longitude!, count: s.concerts, href: `/venues/${s.venue.id}`, directions: mapsDirections(s.venue), labels: { concerts: t("concerts_count"), details: t("view_details"), directions: t("directions") } }))} />
        : <EmptyState title={t("map_none")} hint={t("map_none_hint")} />}
      {unmapped.length > 0 && (
        <section className="mt-8"><h2 className="mb-3 text-xl text-brand">{t("venues_without_map")}</h2>
          <ul className="divide-y divide-line rounded-2xl border border-line bg-surface">
            {unmapped.map((s) => <li key={s.venue.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3"><Link href={`/venues/${s.venue.id}`} className="hover:text-brand">{s.venue.name} <span className="text-sm text-gold">{s.concerts}</span></Link><a className="text-sm text-brand underline" href={osmLink(s.venue)} target="_blank" rel="noopener noreferrer">{t("open_map")}</a></li>)}
          </ul></section>)}
    </>
  );
}
