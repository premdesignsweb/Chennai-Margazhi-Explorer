import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getT } from "@/lib/i18n";
import { getDataset, views } from "@/lib/data";
import { getSeasonContext, mapsDirections, osmLink, sortChrono } from "@/lib/queries";
import { formatDate } from "@/lib/time";
import ConcertCard from "@/components/ConcertCard";
import MapLoader from "@/components/MapLoader";
import { EmptyState, SectionHeading } from "@/components/ui";

type Props = { params: Promise<{ id: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params; const v = (await getDataset()).venues.find((x) => x.id === id); return v ? { title: v.name } : {};
}

export default async function VenuePage({ params }: Props) {
  const { id } = await params; const { t, lang } = await getT();
  const { ds, season } = await getSeasonContext();
  const v = ds.venues.find((x) => x.id === id); if (!v) notFound();
  const list = sortChrono(await views(ds.concerts.filter((c) => c.venue_id === id && c.season_id === season?.id)));
  const assigns = ds.catering_assignments.filter((a) => a.venue_id === id);
  return (
    <div className="space-y-10">
      <header className="border-b border-line pb-6">
        <h1 className="text-4xl font-semibold text-brand">{v.name}</h1>
        <p className="mt-2 text-muted">{v.address ?? t("not_available")}</p>
        <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
          <a className="text-brand underline" href={mapsDirections(v)} target="_blank" rel="noopener noreferrer">{t("directions")}</a>
          <a className="text-brand underline" href={osmLink(v)} target="_blank" rel="noopener noreferrer">{t("open_map")}</a>
          {v.website && <a className="text-brand underline" href={v.website} target="_blank" rel="noopener noreferrer">{t("website")}</a>}
          {v.source_url && <a className="text-brand underline" href={v.source_url} target="_blank" rel="noopener noreferrer">{t("source")}</a>}
        </p>
        {v.last_verified_at && <p className="mt-2 text-xs text-muted">{t("last_verified")}: {formatDate(v.last_verified_at.slice(0, 10), lang)}</p>}
      </header>
      {v.latitude != null && <MapLoader height={280} venues={[{ id: v.id, name: v.name, address: v.address, lat: v.latitude, lng: v.longitude!, count: list.length, href: `/venues/${v.id}`, directions: mapsDirections(v), labels: { concerts: t("concerts_count"), details: t("view_details"), directions: t("directions") } }]} />}
      <section><SectionHeading title={t("venue_concerts")} />
        {list.length ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{list.map((c) => <ConcertCard key={c.id} c={c} t={t} lang={lang} />)}</div> : <EmptyState title={t("no_results")} />}</section>
      <section><SectionHeading title={t("canteens_title")} />
        {assigns.length ? <ul className="space-y-2">{assigns.map((a) => <li key={a.id}>{ds.caterers.find((c) => c.id === a.caterer_id)?.name}{a.timings && `, ${a.timings}`}</li>)}</ul> : <p className="text-muted">{t("catering_not_announced")}</p>}</section>
    </div>
  );
}
