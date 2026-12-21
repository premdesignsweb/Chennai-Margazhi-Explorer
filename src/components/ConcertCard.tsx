import Link from "next/link";
import { Clock, MapPin } from "lucide-react";
import type { ConcertView } from "@/types";
import type { T } from "@/lib/i18n";
import { formatDate, formatTime, periodOf } from "@/lib/time";
import { ConcertBadges } from "./ui";

export function performerLine(c: ConcertView): string {
  return c.performers.filter((p) => p.role === "accompanist").map((p) => `${p.artiste.name}${p.instrument ? ` (${p.instrument})` : ""}`).join(", ");
}

export default function ConcertCard({ c, t, lang, showDate = true }: { c: ConcertView; t: T; lang: string; showDate?: boolean }) {
  const when = formatTime(c.start_time);
  const period = periodOf(c.start_time);
  const acc = performerLine(c);
  return (
    <article className="flex flex-col rounded-2xl border border-line bg-surface p-5 shadow-sm">
      <div className="flex items-center gap-2 text-sm text-gold">
        <Clock size={15} aria-hidden />
        <span>{showDate && `${formatDate(c.date, lang)}, `}{when ?? t("not_announced")}{period && ` (${t(period)})`}</span>
      </div>
      <h3 className="mt-2 text-xl font-semibold leading-snug">
        <Link href={`/concerts/${c.id}`} className="hover:text-brand focus-visible:text-brand">{c.title}</Link>
      </h3>
      {acc && <p className="mt-1 text-sm text-muted">{acc}</p>}
      <p className="mt-3 flex items-start gap-2 text-sm">
        <MapPin size={15} className="mt-0.5 shrink-0 text-gold" aria-hidden />
        <span>{c.venue ? <Link href={`/venues/${c.venue.id}`} className="underline-offset-4 hover:underline">{c.venue.name}</Link> : t("not_announced")}</span>
      </p>
      <div className="mt-4 flex flex-wrap gap-2"><ConcertBadges c={c} t={t} /></div>
    </article>
  );
}
