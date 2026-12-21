import { getT } from "@/lib/i18n";
import { usingSupabase } from "@/lib/data";

export default async function Footer() {
  const { t } = await getT();
  return (
    <footer className="mt-16 bg-deep text-onsolid">
      <div className="rule" aria-hidden />
      <div className="mx-auto max-w-6xl space-y-2 px-4 py-8 text-sm text-onsolid/80">
        <p>{t("data_note")}</p>
        <p>{t("footer_note")}</p>
        <p className="text-xs opacity-70">{usingSupabase() ? "Data source: Supabase" : "Data source: local files (data/base, data/imported)"}</p>
      </div>
    </footer>
  );
}
