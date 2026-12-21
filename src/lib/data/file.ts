import fs from "node:fs";
import path from "node:path";
import type { Artiste, Dataset } from "@/types";

const read = <T,>(sub: string): T => JSON.parse(fs.readFileSync(path.join(process.cwd(), "data", sub), "utf8")) as T;
const empty = (): Dataset => ({
  seasons: [], venues: [], halls: [], organizers: [], artistes: [], specializations: [], concerts: [],
  concert_artistes: [], concert_categories: [], caterers: [], catering_assignments: [], daily_menus: [], menu_items: [],
});

/** Offline data source: curated files in data/base plus importer output in data/imported. */
export function loadFileDataset(): Dataset {
  const ds = empty();
  ds.seasons = read("base/seasons.json");
  ds.venues = read("base/venues.json");
  ds.organizers = read("base/organizers.json");
  ds.specializations = read("base/specializations.json");
  const artistes = new Map<string, Artiste>();
  const dir = path.join(process.cwd(), "data", "imported");
  const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith(".json")) : [];
  for (const f of files) {
    const s = read<Pick<Dataset, "concerts" | "concert_artistes" | "concert_categories"> & { artistes: Artiste[] }>(`imported/${f}`);
    ds.concerts.push(...s.concerts); ds.concert_artistes.push(...s.concert_artistes); ds.concert_categories.push(...s.concert_categories);
    for (const a of s.artistes) {
      const ex = artistes.get(a.id);
      if (!ex) artistes.set(a.id, { ...a });
      else ex.alt_names = [...new Set([...ex.alt_names, ...a.alt_names, ...(a.name !== ex.name ? [a.name] : [])])];
    }
  }
  ds.artistes = [...artistes.values()];
  return ds;
}
