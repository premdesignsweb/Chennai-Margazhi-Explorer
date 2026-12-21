import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { getT } from "@/lib/i18n";
import { getDataset, view } from "@/lib/data";
import { formatDate, formatTime, periodOf } from "@/lib/time";
import { mapsDirections } from "@/lib/queries";
import { Badge, ConcertBadges } from "@/components/ui";

type Props = { params: Promise<{ id: string }> };
async function load(id: string) { const ds = await getDataset(); const c = ds.concerts.find((x) => x.id === id); return c ? { ds, c: await view(c) } : null; }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const r = await load((await params).id);
  return r ? { title: r.c.title, description: `${r.c.date} at ${r.c.venue?.name ?? "venue to be announced"}`, openGraph: { title: r.c.title } } : {};
}

export default async function ConcertPage({ params }: Props) {
  const r = await load((await params).id); if (!r) notFound();
  const { t, lang } = await getT(); const { ds, c } = r;
  const period = periodOf(c.start_time);
  const specName = (id: string) => ds.specializations.find((s) => s.id === id)?.name ?? id;
  const row = (k: string, v: React.ReactNode) => <div className="grid gap-1 py-3 sm:grid-cols-[11rem_1fr]"><dt className="text-muted">{k}</dt><dd>{v}</dd></div>;
  return (
    <article className="mx-auto max-w-3xl">
      <div className="mb-4 flex flex-wrap gap-2"><ConcertBadges c={c} t={t} /></div>
      <h1 className="text-3xl font-semibold text-brand sm:text-4xl">{c.title}</h1>
      {c.verification_status === "imported" && c.raw_text && c.performers.length === 0 && <p className="mt-4 rounded-xl border border-goldb bg-tint px-4 py-3 text-sm">{t("needs_review")}</p>}
      <dl className="mt-6 divide-y divide-line rounded-2xl border border-line bg-surface px-5">
        {row(t("date"), formatDate(c.date, lang, { weekday: "long", day: "numeric", month: "long", year: "numeric" }))}
        {row(t("time"), <>{formatTime(c.start_time) ?? t("not_announced")}{period && ` (${t(period)})`}{c.end_time && ` to ${formatTime(c.end_time)}`}</>)}
        {row(t("venue"), c.venue ? <><Link href={`/venues/${c.venue.id}`} className="text-brand underline">{c.venue.name}</Link><span className="block text-sm text-muted">{c.venue.address}</span><a className="text-sm text-brand underline" href={mapsDirections(c.venue)} target="_blank" rel="noopener noreferrer">{t("directions")}</a></> : t("not_announced"))}
        {row(t("organizer"), c.organizer?.name ?? t("not_announced"))}
        {c.festival && row(t("festival"), c.festival)}
        {row(t("admission"), c.admission_type === "free" ? t("free") : c.admission_type === "paid" ? t("paid") : t("admission_unknown"))}
        {c.ticket_price && row(t("ticket_info"), c.ticket_price)}
        {c.booking_url && row(t("ticket_info"), <a className="text-brand underline" href={c.booking_url} target="_blank" rel="noopener noreferrer">{c.booking_url}</a>)}
        {c.categories.length > 0 && row(t("category"), <div className="flex flex-wrap gap-2">{c.categories.map((id) => <Badge key={id}>{specName(id)}</Badge>)}</div>)}
      </dl>
      {c.performers.length > 0 && (
        <section className="mt-8"><h2 className="mb-3 text-2xl text-brand">{t("performers")}</h2>
          <ul className="divide-y divide-line rounded-2xl border border-line bg-surface">
            {c.performers.map((p) => (
              <li key={p.position} className="flex flex-wrap items-baseline justify-between gap-2 px-5 py-3">
                <Link href={`/artistes/${p.artiste_id}`} className="font-medium hover:text-brand">{p.artiste.name}</Link>
                <span className="text-sm text-muted">{p.role === "main" ? t("main_artiste") : t("accompanists")}{p.instrument ? `, ${specName(p.instrument)}` : ""}</span>
              </li>))}
          </ul></section>
      )}
      <p className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
        {c.source_url && <a className="inline-flex items-center gap-1 text-brand underline" href={c.source_url} target="_blank" rel="noopener noreferrer">{t("source")} <ExternalLink size={14} aria-hidden /></a>}
        {c.last_verified_at && <span>{t("last_verified")}: {formatDate(c.last_verified_at.slice(0, 10), lang)}</span>}
      </p>
    </article>
  );
}
