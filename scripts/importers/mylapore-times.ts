/**
 * Importer for the Mylapore Times season schedule PDFs.
 *   npm run import:fixture      parse the saved excerpt (works offline) and write data/imported/*.json
 *   npm run import:live         download the real PDFs (polite, robots-aware), parse and write
 *   add --dry-run               print what was found; write nothing
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { extractText } from "unpdf";
import { politeFetch } from "../crawlers/http";
import { MYLAPORE_TIMES_SOURCES } from "../sources/mylapore-times";
import { parseSchedule } from "../parsers/mylapore-schedule";
import { buildSlice } from "./build-dataset";
import { validateConcert } from "../validation/validate";
import type { Season, Specialization, Venue } from "../../src/types";

const args = process.argv.slice(2);
const live = args.includes("--live"); const dry = args.includes("--dry-run");
const read = <T>(f: string): T => JSON.parse(readFileSync(f, "utf8")) as T;

async function main() {
  const seasons = read<Season[]>("data/base/seasons.json");
  const venues = read<Venue[]>("data/base/venues.json");
  const specs = read<Specialization[]>("data/base/specializations.json");
  mkdirSync("data/imported", { recursive: true });
  let failures = 0;

  for (const src of MYLAPORE_TIMES_SOURCES) {
    console.log(`\n== ${src.name}`);
    let text: string; let fetchedAt = new Date().toISOString().slice(0, 10);
    try {
      if (live) {
        const buf = await politeFetch(src.url);
        text = (await extractText(new Uint8Array(buf), { mergePages: true })).text;
      } else {
        if (!src.fixture || !existsSync(src.fixture)) { console.log("  no saved fixture for this source; run with --live to fetch it"); continue; }
        text = readFileSync(src.fixture, "utf8");
        fetchedAt = text.match(/^#fetched\s+(\S+)/m)?.[1] ?? fetchedAt;
      }
    } catch (e) {
      failures++; console.error(`  FAILED, existing data left untouched: ${(e as Error).message}`); continue;
    }
    const result = parseSchedule(text, venues.map((v) => ({ id: v.id, aliases: v.aliases ?? [v.name] })));
    const warnings = [...result.warnings, ...result.unmatchedHeaders.map((h) => `Venue line not matched to a known venue: ${h}`)];
    const slice = buildSlice({
      parsed: result.concerts, organizerId: src.organizerId, seasons, specializations: specs, fetchedAt, warnings,
      source: { id: src.id, name: src.name, url: src.url, source_type: "pdf", last_crawled_at: new Date().toISOString(), crawl_status: "ok" },
    });
    for (const c of slice.concerts) for (const w of validateConcert(c)) slice.warnings.push(w);
    console.log(`  concerts: ${slice.concerts.length}, artistes: ${slice.artistes.length}, warnings: ${slice.warnings.length}`);
    if (slice.concerts.length === 0 && live) { failures++; console.error("  parsed 0 concerts; keeping any existing file"); continue; }
    if (dry) {
      for (const c of slice.concerts.slice(0, 12)) console.log(`   ${c.date} ${c.start_time} ${c.admission_type.padEnd(7)} ${c.title}`);
      if (slice.concerts.length > 12) console.log(`   ... and ${slice.concerts.length - 12} more`);
      slice.warnings.slice(0, 15).forEach((w) => console.log("   warning:", w));
    } else {
      writeFileSync(`data/imported/${src.id}.json`, JSON.stringify(slice, null, 1) + "\n");
      console.log(`  wrote data/imported/${src.id}.json`);
    }
  }
  if (failures) process.exitCode = 1;
}
main();
