import Link from "next/link";
import type { ConcertView } from "@/types";
import type { T } from "@/lib/i18n";
import { formatDate, formatTime } from "@/lib/time";
import { ConcertBadges } from "./ui";

export default function ConcertTable({ items, t, lang }: { items: ConcertView[]; t: T; lang: string }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead className="bg-tint text-muted">
          <tr>{["date", "time", "title", "venue"].map((k) => <th key={k} scope="col" className="px-4 py-3 font-medium">{t(k as "date")}</th>)}<th scope="col" className="px-4 py-3 font-medium">{t("admission")}</th></tr>
        </thead>
        <tbody>
          {items.map((c) => (
            <tr key={c.id} className="border-t border-line align-top">
              <td className="whitespace-nowrap px-4 py-3">{formatDate(c.date, lang, { day: "numeric", month: "short", weekday: "short" })}</td>
              <td className="whitespace-nowrap px-4 py-3">{formatTime(c.start_time) ?? t("not_announced")}</td>
              <td className="px-4 py-3"><Link href={`/concerts/${c.id}`} className="font-medium hover:text-brand">{c.title}</Link></td>
              <td className="px-4 py-3">{c.venue?.name ?? t("not_announced")}</td>
              <td className="px-4 py-3"><div className="flex flex-wrap gap-1.5"><ConcertBadges c={c} t={t} /></div></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
