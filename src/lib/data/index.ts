import type { Concert, ConcertView, Dataset } from "@/types";
import { loadFileDataset } from "./file";
import { loadSupabaseDataset } from "./supabase";

const TTL_MS = 5 * 60 * 1000;
let cache: { at: number; ds: Dataset; indexes: Indexes } | null = null;

interface Indexes {
  venues: Map<string, Dataset["venues"][number]>; organizers: Map<string, Dataset["organizers"][number]>;
  artistes: Map<string, Dataset["artistes"][number]>;
  perf: Map<string, ConcertView["performers"]>; cats: Map<string, string[]>;
}

export const usingSupabase = () => Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

/** Loads the whole dataset (cached 5 minutes). Uses Supabase when configured, local JSON files otherwise. */
export async function getDataset(): Promise<Dataset> {
  if (cache && Date.now() - cache.at < TTL_MS) return cache.ds;
  let ds: Dataset;
  try { ds = usingSupabase() ? await loadSupabaseDataset() : loadFileDataset(); }
  catch (e) { if (cache) return cache.ds; throw e; }   // keep serving stale data if the database blips
  const venues = new Map(ds.venues.map((v) => [v.id, v])); const organizers = new Map(ds.organizers.map((o) => [o.id, o]));
  const artistes = new Map(ds.artistes.map((a) => [a.id, a]));
  const perf = new Map<string, ConcertView["performers"]>(); const cats = new Map<string, string[]>();
  for (const ca of [...ds.concert_artistes].sort((a, b) => a.position - b.position)) {
    const artiste = artistes.get(ca.artiste_id); if (!artiste) continue;
    (perf.get(ca.concert_id) ?? perf.set(ca.concert_id, []).get(ca.concert_id)!).push({ ...ca, artiste });
  }
  for (const cc of ds.concert_categories) (cats.get(cc.concert_id) ?? cats.set(cc.concert_id, []).get(cc.concert_id)!).push(cc.specialization_id);
  cache = { at: Date.now(), ds, indexes: { venues, organizers, artistes, perf, cats } };
  return ds;
}

export async function view(c: Concert): Promise<ConcertView> {
  await getDataset(); const ix = cache!.indexes;
  const performers = ix.perf.get(c.id) ?? [];
  return {
    ...c, venue: c.venue_id ? ix.venues.get(c.venue_id) ?? null : null,
    organizer: c.organizer_id ? ix.organizers.get(c.organizer_id) ?? null : null,
    performers, categories: ix.cats.get(c.id) ?? [], main: performers.find((p) => p.role === "main")?.artiste ?? null,
  };
}

export async function views(list: Concert[]): Promise<ConcertView[]> { return Promise.all(list.map(view)); }
