import type { Params } from "@/lib/queries";
import type { Specialization, Venue } from "@/types";
import type { T } from "@/lib/i18n";
import Link from "next/link";

const field = "w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm";

function L({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block text-sm"><span className="mb-1 block text-muted">{label}</span>{children}</label>;
}

/** Plain GET form: filters live in the URL, so results are shareable and need no client JavaScript. */
export default function FilterForm({ p, venues, specs, t, action = "/concerts" }: { p: Params; venues: Venue[]; specs: Specialization[]; t: T; action?: string }) {
  return (
    <form action={action} method="get" className="mb-6 grid gap-3 rounded-2xl border border-line bg-surface p-4 sm:grid-cols-2 lg:grid-cols-4">
      <L label={t("search")}><input name="q" defaultValue={p.q} placeholder={t("search_placeholder")} className={field} /></L>
      <L label={t("date")}><input type="date" name="date" defaultValue={p.date} className={field} /></L>
      <L label={t("from")}><input type="date" name="from" defaultValue={p.from} className={field} /></L>
      <L label={t("to")}><input type="date" name="to" defaultValue={p.to} className={field} /></L>
      <L label={t("venue")}>
        <select name="venue" defaultValue={p.venue ?? ""} className={field}><option value="">{t("all_venues")}</option>{venues.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}</select>
      </L>
      <L label={t("instrument")}>
        <select name="instrument" defaultValue={p.instrument ?? ""} className={field}><option value="">{t("all_instruments")}</option>{specs.filter((s) => s.category !== "type").map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
      </L>
      <L label={t("category")}>
        <select name="category" defaultValue={p.category ?? ""} className={field}><option value="">{t("all_categories")}</option>{specs.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
      </L>
      <L label={t("any_time")}>
        <select name="period" defaultValue={p.period ?? ""} className={field}><option value="">{t("any_time")}</option>{(["morning", "afternoon", "evening"] as const).map((k) => <option key={k} value={k}>{t(k)}</option>)}</select>
      </L>
      <L label={t("admission")}>
        <select name="admission" defaultValue={p.admission ?? ""} className={field}><option value="">{t("any_admission")}</option><option value="free">{t("free")}</option><option value="paid">{t("paid")}</option></select>
      </L>
      <L label={t("sort")}>
        <select name="sort" defaultValue={p.sort ?? "date"} className={field}>{(["date", "time", "artiste", "venue"] as const).map((k) => <option key={k} value={k}>{t(`sort_${k}`)}</option>)}</select>
      </L>
      <L label={`${t("cards")} / ${t("table")}`}>
        <select name="view" defaultValue={p.view ?? "cards"} className={field}><option value="cards">{t("cards")}</option><option value="table">{t("table")}</option></select>
      </L>
      <div className="flex items-end gap-2">
        <button className="rounded-full bg-solid px-5 py-2 text-sm font-medium text-onsolid hover:opacity-90">{t("apply")}</button>
        <Link href={action} className="px-3 py-2 text-sm text-brand underline underline-offset-4">{t("reset")}</Link>
      </div>
    </form>
  );
}
