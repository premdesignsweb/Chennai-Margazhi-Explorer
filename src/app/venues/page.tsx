import type { Metadata } from "next";
import Link from "next/link";
import { MapPin } from "lucide-react";
import { getT } from "@/lib/i18n";
import { getSeasonContext, mapsDirections, seasonConcerts, venueStats } from "@/lib/queries";
import { PageTitle } from "@/components/ui";

export const metadata: Metadata = { title: "Venues" };

export default async function Venues() {
  const { t } = await getT(); const { ds, season } = await getSeasonContext();
  const stats = venueStats(await seasonConcerts(season), ds.venues).sort((a, b) => b.concerts - a.concerts || a.venue.name.localeCompare(b.venue.name));
  const caterers = (vid: string) => ds.catering_assignments.filter((x) => x.venue_id === vid).map((x) => ds.caterers.find((c) => c.id === x.caterer_id)?.name).filter(Boolean).join(", ");
  return (
    <>
      <PageTitle title={t("venues_title")} sub={season?.name} />
      <div className="grid gap-4 md:grid-cols-2">
        {stats.map(({ venue: v, concerts }) => (
          <article key={v.id} className="rounded-2xl border border-line bg-surface p-5">
            <h2 className="text-xl font-semibold"><Link className="hover:text-brand" href={`/venues/${v.id}`}>{v.name}</Link></h2>
            <p className="mt-2 flex items-start gap-2 text-sm text-muted"><MapPin size={15} className="mt-0.5 shrink-0 text-gold" aria-hidden />{v.address ?? t("not_available")}</p>
            <p className="mt-2 text-sm">{concerts} {t("concerts_count")}</p>
            <p className="text-sm text-muted">{caterers(v.id) || t("catering_not_announced")}</p>
            <a className="mt-3 inline-block text-sm text-brand underline" href={mapsDirections(v)} target="_blank" rel="noopener noreferrer">{t("directions")}</a>
          </article>))}
      </div>
    </>
  );
}
