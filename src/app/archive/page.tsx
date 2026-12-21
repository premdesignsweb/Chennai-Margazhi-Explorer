import type { Metadata } from "next";
import Link from "next/link";
import { getT } from "@/lib/i18n";
import { getSeasonContext } from "@/lib/queries";
import { seasonState } from "@/lib/seasons";
import { formatDate } from "@/lib/time";
import { Badge, EmptyState, PageTitle } from "@/components/ui";

export const metadata: Metadata = { title: "Season archive" };

export default async function Archive() {
  const { t, lang } = await getT(); const { ds, seasons, today } = await getSeasonContext();
  if (!seasons.length) return <EmptyState title={t("no_season")} />;
  return (
    <>
      <PageTitle title={t("archive_title")} sub={t("archive_intro")} />
      <ul className="space-y-3">
        {seasons.map((s) => {
          const n = ds.concerts.filter((c) => c.season_id === s.id).length; const st = seasonState(s, today);
          return (
            <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface p-5">
              <div><h2 className="text-xl font-semibold"><Link className="hover:text-brand" href={`/api/season?id=${s.id}&next=/concerts`}>{s.name}</Link></h2>
                <p className="text-sm text-muted">{formatDate(s.start_date, lang)} to {formatDate(s.end_date, lang)}</p>
                {n === 0 && <p className="mt-1 text-sm">{t("season_not_announced")}</p>}</div>
              <div className="flex items-center gap-3"><Badge tone={st === "current" ? "free" : "neutral"}>{t(st === "current" ? "today" : st)}</Badge><span className="text-sm text-gold">{n} {t("concerts_count")}</span></div>
            </li>);
        })}
      </ul>
    </>
  );
}
