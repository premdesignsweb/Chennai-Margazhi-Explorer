import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getT } from "@/lib/i18n";
import { getDataset, views } from "@/lib/data";
import { sortChrono } from "@/lib/queries";
import { todayIST } from "@/lib/time";
import ConcertCard from "@/components/ConcertCard";
import { Badge, SectionHeading } from "@/components/ui";

type Props = { params: Promise<{ id: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params; const ds = await getDataset(); const a = ds.artistes.find((x) => x.id === id);
  return a ? { title: a.name } : {};
}

export default async function ArtistePage({ params }: Props) {
  const { id } = await params; const ds = await getDataset();
  const a = ds.artistes.find((x) => x.id === id); if (!a) notFound();
  const { t, lang } = await getT(); const today = todayIST();
  const ids = new Set(ds.concert_artistes.filter((x) => x.artiste_id === id).map((x) => x.concert_id));
  const all = sortChrono(await views(ds.concerts.filter((c) => ids.has(c.id))));
  const upcoming = all.filter((c) => c.date >= today); const earlier = all.filter((c) => c.date < today).reverse();
  const venues = [...new Map(all.filter((c) => c.venue).map((c) => [c.venue!.id, c.venue!])).values()];
  const instruments = [...new Set(all.flatMap((c) => c.performers.filter((p) => p.artiste_id === id && p.instrument).map((p) => p.instrument!)))];
  const mates = new Map<string, { name: string; id: string; n: number }>();
  for (const c of all) for (const p of c.performers) if (p.artiste_id !== id) { const m = mates.get(p.artiste_id) ?? { name: p.artiste.name, id: p.artiste_id, n: 0 }; m.n++; mates.set(p.artiste_id, m); }
  const name = (i: string) => ds.specializations.find((s) => s.id === i)?.name ?? i;
  return (
    <div className="space-y-10">
      <header className="border-b border-line pb-6">
        <h1 className="text-4xl font-semibold text-brand">{a.name}</h1>
        {a.alt_names.length > 0 && <p className="mt-2 text-sm text-muted">{t("also_spelled")}: {a.alt_names.join(", ")}</p>}
        <div className="mt-3 flex flex-wrap gap-2">{instruments.map((i) => <Badge key={i}>{name(i)}</Badge>)}</div>
        <p className="mt-4 text-sm text-muted">{t("bio")}: {a.biography ?? t("not_available")}</p>
        {a.source_url && <p className="mt-1 text-sm"><a className="text-brand underline" href={a.source_url} target="_blank" rel="noopener noreferrer">{t("source")}</a></p>}
      </header>
      {upcoming.length > 0 && <section><SectionHeading title={t("upcoming_concerts_for")} /><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{upcoming.map((c) => <ConcertCard key={c.id} c={c} t={t} lang={lang} />)}</div></section>}
      {earlier.length > 0 && <section><SectionHeading title={t("previous_concerts")} /><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{earlier.map((c) => <ConcertCard key={c.id} c={c} t={t} lang={lang} />)}</div></section>}
      <div className="grid gap-8 md:grid-cols-2">
        {venues.length > 0 && <section><h2 className="mb-3 text-xl text-brand">{t("venues_performed")}</h2><ul className="space-y-1">{venues.map((v) => <li key={v.id}><Link className="hover:text-brand" href={`/venues/${v.id}`}>{v.name}</Link></li>)}</ul></section>}
        {mates.size > 0 && <section><h2 className="mb-3 text-xl text-brand">{t("plays_with")}</h2><ul className="space-y-1">{[...mates.values()].sort((x, y) => y.n - x.n).slice(0, 12).map((m) => <li key={m.id}><Link className="hover:text-brand" href={`/artistes/${m.id}`}>{m.name}</Link> <span className="text-sm text-gold">{m.n}</span></li>)}</ul></section>}
      </div>
    </div>
  );
}
