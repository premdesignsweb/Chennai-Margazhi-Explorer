import Link from "next/link";
import { Menu, Music2 } from "lucide-react";
import { LANGS, getT } from "@/lib/i18n";
import { getSeasonContext } from "@/lib/queries";
import { LanguageSelector, SeasonSelector, ThemeToggle } from "./Selectors";

const NAV = [
  ["/concerts", "nav_concerts"], ["/artistes", "nav_artistes"], ["/venues", "nav_venues"], ["/instruments", "nav_instruments"],
  ["/calendar", "nav_calendar"], ["/map", "nav_map"], ["/canteens", "nav_canteens"], ["/archive", "nav_archive"],
] as const;

export default async function Header() {
  const { t, lang } = await getT();
  const { seasons, season } = await getSeasonContext();
  const links = NAV.map(([href, key]) => <Link key={href} href={href} className="rounded-md px-2.5 py-1.5 text-sm hover:bg-white/10">{t(key)}</Link>);
  return (
    <header className="bg-deep text-onsolid">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
        <Link href="/" className="flex items-center gap-2 font-serif text-xl font-semibold">
          <Music2 size={22} className="text-goldb" aria-hidden />{t("brand")}
        </Link>
        <nav className="ml-2 hidden flex-wrap items-center lg:flex" aria-label="Main">{links}</nav>
        <div className="ml-auto flex items-center gap-2">
          {season && <SeasonSelector seasons={seasons.map((s) => ({ id: s.id, name: s.name }))} current={season.id} label={t("season")} />}
          <LanguageSelector langs={[...LANGS]} current={lang} label={t("language")} />
          <ThemeToggle label={t("theme")} />
        </div>
        <details className="group w-full lg:hidden">
          <summary className="flex cursor-pointer list-none items-center gap-2 text-sm"><Menu size={18} aria-hidden />{t("menu")}</summary>
          <nav className="mt-2 grid grid-cols-2 gap-1" aria-label="Mobile">{links}</nav>
        </details>
      </div>
      <div className="rule" aria-hidden />
    </header>
  );
}
