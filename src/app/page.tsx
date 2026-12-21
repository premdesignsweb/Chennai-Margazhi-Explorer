import Link from "next/link";
import { Search, UtensilsCrossed } from "lucide-react";
import { getT } from "@/lib/i18n";
import { artisteStats, getSeasonContext, seasonConcerts, sortChrono, venueStats, instrumentCounts, mapsDirections } from "@/lib/queries";
import { seasonState } from "@/lib/seasons";
import { formatDate } from "@/lib/time";
import ConcertCard from "@/components/ConcertCard";
import MapLoader from "@/components/MapLoader";
import { SectionHeading, SeasonNotice } from "@/components/ui";

export default async function Home() {
  const { t, lang } = await getT();
  const { ds, season, today } = await getSeasonContext();
  if (!season) return <p>{t("no_season")}</p>;
  const all = sortChrono(await seasonConcerts(season));
  const state = seasonState(season, today);
  const todays = all.filter((c) => c.date === today);
  const upcoming = all.filter((c) => c.date > today).slice(0, 6);
  const nextDate = all.find((c) => c.date > today)?.date;
  const artistes = artisteStats(all).sort((a, b) => b.concerts - a.concerts || a.artiste.name.localeCompare(b.artiste.name)).slice(0, 8);
  const venues = venueStats(all, ds.venues).filter((v) => v.concerts > 0).sort((a, b) => b.concerts - a.concerts);
  const counts = instrumentCounts(all);
  const instruments = ds.specializations.filter((s) => s.category === "instrument" && counts.has(s.id));
  const mapVenues = venues.filter((v) => v.venue.latitude != null).map((v) => ({
    id: v.venue.id, name: v.venue.name, address: v.venue.address, lat: v.venue.latitude!, lng: v.venue.longitude!, count: v.concerts,
    href: `/venues/${v.venue.id}`, directions: mapsDirections(v.venue), labels: { concerts: t("concerts_count"), details: t("view_details"), directions: t("directions") },
  }));
  const stats: [string, number][] = [
    [t("stat_concerts"), all.length], [t("stat_venues"), venues.length], [t("stat_artistes"), artisteStats(all).length],
    [t("stat_free"), all.filter((c) => c.admission_type === "free").length], [t("stat_days"), new Set(all.map((c) => c.date)).size],
  ];
  return (
    <div className="space-y-14">
      <section className="double-rule relative overflow-hidden rounded-3xl bg-surface p-6 sm:p-10">
        <div className="motif pointer-events-none absolute inset-0" aria-hidden />
        <div className="relative grid gap-8 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <p className="font-serif text-lg text-gold">{season.name}</p>
            <h1 className="mt-2 text-4xl font-semibold text-brand sm:text-5xl">{t("hero_title")}</h1>
            <p className="mt-4 max-w-xl text-lg text-muted">{t("hero_sub")}</p>
            <form action="/concerts" className="mt-6 flex max-w-xl gap-2" role="search">
              <input name="q" aria-label={t("search")} placeholder={t("search_placeholder")} className="min-w-0 flex-1 rounded-full border border-line bg-bg px-5 py-3" />
              <button className="inline-flex items-center gap-2 rounded-full bg-solid px-5 py-3 font-medium text-onsolid"><Search size={18} aria-hidden />{t("search")}</button>
            </form>
          </div>
          <div className="rounded-2xl border border-line bg-bg/70 p-5">
            <h2 className="text-xl font-semibold text-brand">{t("todays_concerts")}</h2>
            <p className="text-sm text-muted">{formatDate(today, lang)}</p>
            {todays.length ? (
              <ul className="mt-3 space-y-2 text-sm">
                {todays.slice(0, 6).map((c) => <li key={c.id}><Link href={`/concerts/${c.id}`} className="hover:text-brand"><span className="text-gold">{c.start_time?.slice(0, 5) ?? "--"}</span> {c.title}</Link></li>)}
                {todays.length > 6 && <li><Link className="text-brand underline" href={`/concerts?date=${today}`}>{t("view_all")} ({todays.length})</Link></li>}
              </ul>
            ) : <p className="mt-3 text-sm">{t("no_concerts_today")}{nextDate && <> {t("next_concert_on")} <Link className="text-brand underline" href={`/concerts?date=${nextDate}`}>{formatDate(nextDate, lang)}</Link></>}</p>}
          </div>
        </div>
      </section>

      <SeasonNotice state={state} empty={all.length === 0} t={t} />

      {all.length > 0 && (
        <section aria-label="Statistics" className="grid grid-cols-2 gap-4 sm:grid-cols-5">
          {stats.map(([label, n]) => (
            <div key={label} className="rounded-2xl border border-line bg-surface p-4"><p className="font-serif text-3xl text-brand">{n}</p><p className="text-sm text-muted">{label}</p></div>
          ))}
        </section>
      )}

      {upcoming.length > 0 && (
        <section><SectionHeading title={t("upcoming_concerts")} href="/concerts" linkText={t("view_all")} />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{upcoming.map((c) => <ConcertCard key={c.id} c={c} t={t} lang={lang} />)}</div></section>
      )}

      {instruments.length > 0 && (
        <section><SectionHeading title={t("by_instrument")} href="/instruments" linkText={t("view_all")} />
          <div className="flex flex-wrap gap-2">{instruments.map((s) => <Link key={s.id} href={`/instruments?instrument=${s.id}`} className="rounded-full border border-line bg-surface px-4 py-2 text-sm hover:border-goldb">{s.name} <span className="text-gold">{counts.get(s.id)}</span></Link>)}</div></section>
      )}

      <div className="grid gap-10 lg:grid-cols-2">
        {artistes.length > 0 && (
          <section><SectionHeading title={t("featured_artistes")} href="/artistes" linkText={t("view_all")} />
            <ul className="divide-y divide-line rounded-2xl border border-line bg-surface">{artistes.map((a) => <li key={a.artiste.id}><Link href={`/artistes/${a.artiste.id}`} className="flex justify-between px-4 py-3 hover:text-brand"><span>{a.artiste.name}</span><span className="text-sm text-gold">{a.concerts}</span></Link></li>)}</ul></section>
        )}
        {venues.length > 0 && (
          <section><SectionHeading title={t("popular_venues")} href="/venues" linkText={t("view_all")} />
            <ul className="divide-y divide-line rounded-2xl border border-line bg-surface">{venues.slice(0, 8).map((v) => <li key={v.venue.id}><Link href={`/venues/${v.venue.id}`} className="flex justify-between px-4 py-3 hover:text-brand"><span>{v.venue.name}<span className="block text-xs text-muted">{v.venue.locality}</span></span><span className="text-sm text-gold">{v.concerts}</span></Link></li>)}</ul></section>
        )}
      </div>

      <div className="grid gap-10 lg:grid-cols-2">
        <section><SectionHeading title={t("canteens_title")} href="/canteens" linkText={t("view_all")} />
          <div className="flex gap-4 rounded-2xl border border-line bg-surface p-5"><UtensilsCrossed className="mt-1 shrink-0 text-gold" aria-hidden /><p className="text-muted">{ds.caterers.length ? `${ds.caterers.length} ${t("caterer")}` : t("canteens_blurb")}</p></div></section>
        <section><SectionHeading title={t("map_preview")} href="/map" linkText={t("view_all")} />
          {mapVenues.length ? <MapLoader venues={mapVenues} height={260} /> : <div className="rounded-2xl border border-dashed border-goldb bg-surface p-5 text-sm text-muted">{t("map_none")}</div>}</section>
      </div>
    </div>
  );
}
