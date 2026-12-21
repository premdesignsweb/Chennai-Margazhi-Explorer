import type { Metadata } from "next";
import { getT } from "@/lib/i18n";
import { flat, getSeasonContext } from "@/lib/queries";
import { formatDate } from "@/lib/time";
import { EmptyState, PageTitle } from "@/components/ui";

export const metadata: Metadata = { title: "Sabha canteens" };
const field = "rounded-lg border border-line bg-surface px-3 py-2 text-sm";
const MEALS = ["breakfast", "lunch", "snacks", "dinner"] as const;

export default async function Canteens({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const p = flat(await searchParams); const { t, lang } = await getT();
  const { ds, today } = await getSeasonContext();
  const date = p.date || today;
  const assignments = ds.catering_assignments.filter((a) => (!p.venue || a.venue_id === p.venue) && (!a.start_date || a.start_date <= date) && (!a.end_date || a.end_date >= date));
  const venuesWith = new Set(ds.catering_assignments.map((a) => a.venue_id));
  return (
    <>
      <PageTitle title={t("canteens_title")} sub={t("canteens_blurb")} />
      {ds.caterers.length === 0 ? (
        <>
          <EmptyState title={t("canteens_none")} hint={t("menu_not_announced")} />
          <ul className="mt-6 grid gap-2 text-sm text-muted sm:grid-cols-2">{ds.venues.map((v) => <li key={v.id} className="rounded-xl border border-line bg-surface px-4 py-3"><span className="text-ink">{v.name}</span><br />{t("catering_not_announced")}</li>)}</ul>
        </>
      ) : (
        <>
          <form className="mb-6 flex flex-wrap items-end gap-3">
            <label className="text-sm"><span className="mb-1 block text-muted">{t("venue")}</span><select name="venue" defaultValue={p.venue ?? ""} className={field}><option value="">{t("all_venues")}</option>{ds.venues.filter((v) => venuesWith.has(v.id)).map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}</select></label>
            <label className="text-sm"><span className="mb-1 block text-muted">{t("menu_date")}</span><input type="date" name="date" defaultValue={date} className={field} /></label>
            <button className="rounded-full bg-solid px-5 py-2 text-sm font-medium text-onsolid">{t("apply")}</button>
          </form>
          <div className="grid gap-4 md:grid-cols-2">
            {assignments.map((a) => {
              const caterer = ds.caterers.find((c) => c.id === a.caterer_id); const venue = ds.venues.find((v) => v.id === a.venue_id);
              const menus = ds.daily_menus.filter((m) => m.catering_assignment_id === a.id && m.menu_date === date);
              return (
                <article key={a.id} className="rounded-2xl border border-line bg-surface p-5">
                  <h2 className="text-xl font-semibold text-brand">{caterer?.name}</h2>
                  <p className="text-sm text-muted">{venue?.name}{a.timings && `, ${t("timings")}: ${a.timings}`}</p>
                  <p className="mt-1 text-xs text-muted">{formatDate(date, lang)}</p>
                  {menus.length === 0 ? <p className="mt-4 text-sm">{t("menu_not_announced")}</p> : MEALS.map((meal) => {
                    const m = menus.find((x) => x.meal_type === meal); if (!m) return null;
                    return <div key={meal} className="mt-4"><h3 className="text-lg">{t(meal)}</h3>
                      <ul className="mt-1 text-sm">{ds.menu_items.filter((i) => i.daily_menu_id === m.id).map((i) => <li key={i.id} className="flex justify-between border-b border-line py-1"><span>{i.name}</span><span className="text-gold">{i.price ?? ""}</span></li>)}</ul>
                      {m.source_url && <a className="text-xs text-brand underline" href={m.source_url} target="_blank" rel="noopener noreferrer">{t("source")}</a>}</div>;
                  })}
                </article>);
            })}
          </div>
          {assignments.length === 0 && <EmptyState title={t("menu_not_announced")} />}
        </>
      )}
    </>
  );
}
