/**
 * Looks up venue coordinates on OpenStreetMap Nominatim (1 request per second, as their usage policy requires)
 * and writes them to data/base/venues.json. Results are search matches, so check them on the map before trusting them.
 *   npm run geocode
 */
import { readFileSync, writeFileSync } from "node:fs";

const file = "data/base/venues.json";
const venues = JSON.parse(readFileSync(file, "utf8")) as { id: string; name: string; address: string | null; latitude: number | null; longitude: number | null }[];
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function main() {
  for (const v of venues) {
    if (v.latitude != null) continue;
    const q = [v.name, v.address].filter(Boolean).join(", ");
    for (const query of [q, `${v.name}, Chennai`]) {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(query)}`, { headers: { "User-Agent": "ChennaiMusicSeasonExplorer/0.1 (venue geocoding)" } });
      const hit = ((await res.json()) as { lat: string; lon: string; display_name: string }[])[0];
      await sleep(1100);
      if (hit) { v.latitude = Number(hit.lat); v.longitude = Number(hit.lon); console.log(`${v.name}: ${hit.lat}, ${hit.lon} (${hit.display_name})`); break; }
      console.log(`${v.name}: no match for "${query}"`);
    }
  }
  writeFileSync(file, JSON.stringify(venues, null, 2) + "\n");
}
main();
