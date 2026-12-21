import { cookies } from "next/headers";
import type { Artiste, ConcertView, Season, Venue } from "@/types";
import { getDataset, views } from "@/lib/data";
import { periodOf, todayIST } from "@/lib/time";
import { resolveSeason } from "@/lib/seasons";

export type Params = Record<string, string | undefined>;
export const flat = (sp: Record<string, string | string[] | undefined>): Params =>
  Object.fromEntries(Object.entries(sp).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v]));

/** The selected season lives in a cookie (set by the season selector) so it persists across pages. */
export async function getSeasonContext() {
  const requested = (await cookies()).get("season")?.value;
  const ds = await getDataset();
  const today = todayIST();
  const published = ds.seasons.filter((s) => s.status === "published");
  const season = resolveSeason(published, requested, today);
  return { ds, today, seasons: [...published].sort((a, b) => b.start_date.localeCompare(a.start_date)), season };
}

export async function seasonConcerts(season: Season | null): Promise<ConcertView[]> {
  if (!season) return [];
  const ds = await getDataset();
  return views(ds.concerts.filter((c) => c.season_id === season.id));
}

const byWhen = (a: ConcertView, b: ConcertView) => a.date.localeCompare(b.date) || (a.start_time ?? "").localeCompare(b.start_time ?? "");
export const sortChrono = (l: ConcertView[]) => [...l].sort(byWhen);

const norm = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9\u0B80-\u0BFF\u0900-\u097F ]/g, "");

export function haystack(c: ConcertView): string {
  return norm([c.title, c.festival, c.venue?.name, c.organizer?.name, ...c.performers.flatMap((p) => [p.artiste.name, ...p.artiste.alt_names])].filter(Boolean).join(" "));
}

export function filterConcerts(list: ConcertView[], p: Params): ConcertView[] {
  const q = p.q ? norm(p.q).trim() : "";
  const tokens = q ? q.split(/\s+/) : [];
  return list.filter((c) => {
    if (p.date && c.date !== p.date) return false;
    if (p.from && c.date < p.from) return false;
    if (p.to && c.date > p.to) return false;
    if (p.venue && c.venue_id !== p.venue) return false;
    if (p.artiste && !c.performers.some((x) => x.artiste_id === p.artiste)) return false;
    if (p.instrument) {
      const mainOnly = p.role === "main";
      if (!c.performers.some((x) => x.instrument === p.instrument && (!mainOnly || x.role === "main"))) return false;
    }
    if (p.category && !c.categories.includes(p.category)) return false;
    if (p.period && periodOf(c.start_time) !== p.period) return false;
    if (p.admission && c.admission_type !== p.admission) return false;
    if (tokens.length) { const h = haystack(c); if (!tokens.every((t) => h.includes(t))) return false; }
    return true;
  });
}

export function sortConcerts(list: ConcertView[], sort = "date"): ConcertView[] {
  const l = [...list];
  if (sort === "time") return l.sort((a, b) => (a.start_time ?? "99").localeCompare(b.start_time ?? "99") || a.date.localeCompare(b.date));
  if (sort === "artiste") return l.sort((a, b) => (a.main?.name ?? a.title).localeCompare(b.main?.name ?? b.title) || byWhen(a, b));
  if (sort === "venue") return l.sort((a, b) => (a.venue?.name ?? "~").localeCompare(b.venue?.name ?? "~") || byWhen(a, b));
  return l.sort(byWhen);
}

export function paginate<T>(items: T[], page: number, size: number) {
  const pages = Math.max(1, Math.ceil(items.length / size));
  const p = Math.min(Math.max(1, page), pages);
  return { items: items.slice((p - 1) * size, p * size), total: items.length, page: p, pages };
}

export interface ArtisteStat { artiste: Artiste; concerts: number }
export function artisteStats(list: ConcertView[]): ArtisteStat[] {
  const m = new Map<string, ArtisteStat>();
  for (const c of list) for (const p of c.performers) {
    const s = m.get(p.artiste_id) ?? { artiste: p.artiste, concerts: 0 }; s.concerts++; m.set(p.artiste_id, s);
  }
  return [...m.values()];
}

export interface VenueStat { venue: Venue; concerts: number }
export function venueStats(list: ConcertView[], venues: Venue[]): VenueStat[] {
  const n = new Map<string, number>();
  for (const c of list) if (c.venue_id) n.set(c.venue_id, (n.get(c.venue_id) ?? 0) + 1);
  return venues.map((venue) => ({ venue, concerts: n.get(venue.id) ?? 0 }));
}

export function instrumentCounts(list: ConcertView[]): Map<string, number> {
  const m = new Map<string, number>();
  for (const c of list) for (const i of new Set(c.performers.map((p) => p.instrument).filter((x): x is string => !!x))) m.set(i, (m.get(i) ?? 0) + 1);
  return m;
}

export const mapsDirections = (v: Venue) =>
  `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(v.latitude != null ? `${v.latitude},${v.longitude}` : [v.name, v.address].filter(Boolean).join(", "))}`;
export const osmLink = (v: Venue) =>
  v.latitude != null ? `https://www.openstreetmap.org/?mlat=${v.latitude}&mlon=${v.longitude}#map=17/${v.latitude}/${v.longitude}` : `https://www.openstreetmap.org/search?query=${encodeURIComponent([v.name, v.address].filter(Boolean).join(", "))}`;

export function qs(base: Params, patch: Params): string {
  const u = new URLSearchParams();
  for (const [k, v] of Object.entries({ ...base, ...patch })) if (v) u.set(k, v);
  const s = u.toString(); return s ? `?${s}` : "";
}
