"use client";
import { usePathname, useRouter } from "next/navigation";
import { Languages, Moon, Sun } from "lucide-react";

const YEAR = 60 * 60 * 24 * 365;
const sel = "rounded-full border border-white/25 bg-transparent px-3 py-1.5 text-sm text-inherit focus-visible:outline-goldb [&>option]:text-black";

export function SeasonSelector({ seasons, current, label }: { seasons: { id: string; name: string }[]; current: string; label: string }) {
  const router = useRouter(); const path = usePathname();
  return (
    <select aria-label={label} className={sel} value={current} onChange={(e) => { document.cookie = `season=${e.target.value}; path=/; max-age=${YEAR}; samesite=lax`; router.push(path); router.refresh(); }}>
      {seasons.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
    </select>
  );
}

export function LanguageSelector({ langs, current, label }: { langs: { code: string; label: string }[]; current: string; label: string }) {
  const router = useRouter();
  return (
    <label className="inline-flex items-center gap-1.5">
      <Languages size={16} aria-hidden />
      <select aria-label={label} className={sel} value={current} onChange={(e) => { document.cookie = `lang=${e.target.value}; path=/; max-age=${YEAR}; samesite=lax`; router.refresh(); }}>
        {langs.map((l) => <option key={l.code} value={l.code}>{l.label}</option>)}
      </select>
    </label>
  );
}

export function ThemeToggle({ label }: { label: string }) {
  return (
    <button type="button" aria-label={label} className="rounded-full border border-white/25 p-2 hover:bg-white/10"
      onClick={() => { const dark = document.documentElement.classList.toggle("dark"); try { localStorage.setItem("theme", dark ? "dark" : "light"); } catch {} }}>
      <Moon size={16} className="dark:hidden" aria-hidden /><Sun size={16} className="hidden dark:block" aria-hidden />
    </button>
  );
}
