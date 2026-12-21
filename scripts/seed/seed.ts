/**
 * Pushes data/base/*.json and data/imported/*.json into Supabase using the service-role key.
 *   npm run seed            write to the database
 *   npm run seed -- --dry-run   only print row counts
 * Safe to re-run: rows are upserted by id, nothing is deleted except the performer/category links of re-imported concerts.
 */
import { config } from "dotenv";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

config({ path: ".env.local" });
const dry = process.argv.includes("--dry-run");
const read = <T>(f: string): T => JSON.parse(readFileSync(f, "utf8")) as T;
const pick = (rows: Record<string, unknown>[], cols: string[]) => rows.map((r) => Object.fromEntries(cols.map((c) => [c, r[c] ?? null])));

const COLS = {
  seasons: ["id", "name", "start_date", "end_date", "status", "note"],
  organizers: ["id", "name", "website", "source_url"],
  venues: ["id", "name", "address", "locality", "latitude", "longitude", "website", "map_url", "source_url", "last_verified_at"],
  specializations: ["id", "name", "category"],
  sources: ["id", "name", "url", "source_type", "last_crawled_at", "crawl_status"],
  artistes: ["id", "name", "alt_names", "biography", "image_url", "source_url"],
  concerts: ["id", "season_id", "venue_id", "hall_id", "organizer_id", "title", "date", "start_time", "end_time", "admission_type", "ticket_price", "booking_url", "description", "status", "verification_status", "source_id", "source_url", "raw_text", "festival", "external_key", "last_verified_at"],
  concert_artistes: ["concert_id", "artiste_id", "role", "instrument", "position"],
  concert_categories: ["concert_id", "specialization_id"],
} as const;

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL; const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!dry && (!url || !key)) { console.error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local first."); process.exit(1); }
  const sb = dry ? null : createClient(url!, key!, { auth: { persistSession: false } });

  const t: Record<string, Record<string, unknown>[]> = {
    seasons: read("data/base/seasons.json"), organizers: read("data/base/organizers.json"), venues: read("data/base/venues.json"),
    specializations: read("data/base/specializations.json"), sources: [], artistes: [], concerts: [], concert_artistes: [], concert_categories: [],
  };
  const artistes = new Map<string, Record<string, unknown>>();
  const dir = "data/imported";
  for (const f of existsSync(dir) ? readdirSync(dir).filter((x) => x.endsWith(".json")) : []) {
    const s = read<Record<string, Record<string, unknown>[] | Record<string, unknown>>>(`${dir}/${f}`);
    t.sources.push(s.source as Record<string, unknown>);
    for (const k of ["concerts", "concert_artistes", "concert_categories"]) t[k].push(...(s[k] as Record<string, unknown>[]));
    for (const a of s.artistes as Record<string, unknown>[]) {
      const ex = artistes.get(a.id as string);
      if (ex) ex.alt_names = [...new Set([...(ex.alt_names as string[]), ...(a.alt_names as string[])])]; else artistes.set(a.id as string, { ...a });
    }
  }
  t.artistes = [...artistes.values()];

  const order = ["seasons", "organizers", "venues", "specializations", "sources", "artistes", "concerts"] as const;
  for (const table of order) {
    const rows = pick(t[table], [...COLS[table]]);
    console.log(`${table}: ${rows.length}`);
    if (!sb) continue;
    for (let i = 0; i < rows.length; i += 500) {
      const { error } = await sb.from(table).upsert(rows.slice(i, i + 500), { onConflict: "id" });
      if (error) throw new Error(`${table}: ${error.message}`);
    }
  }
  // Links: replace the links of the concerts we just upserted so changed line-ups do not leave stale rows.
  const ids = t.concerts.map((c) => c.id as string);
  for (const [table, rows] of [["concert_artistes", t.concert_artistes], ["concert_categories", t.concert_categories]] as const) {
    console.log(`${table}: ${rows.length}`);
    if (!sb) continue;
    for (let i = 0; i < ids.length; i += 200) { const { error } = await sb.from(table).delete().in("concert_id", ids.slice(i, i + 200)); if (error) throw new Error(error.message); }
    const clean = pick(rows, [...COLS[table]]);
    for (let i = 0; i < clean.length; i += 500) { const { error } = await sb.from(table).insert(clean.slice(i, i + 500)); if (error) throw new Error(`${table}: ${error.message}`); }
  }
  console.log(dry ? "Dry run: nothing written." : "Seed complete.");
}
main().catch((e) => { console.error(e.message); process.exit(1); });
