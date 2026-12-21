import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseSchedule } from "../parsers/mylapore-schedule";
import { artisteKey } from "../parsers/text-utils";
import { buildSlice } from "./build-dataset";

const venues = JSON.parse(readFileSync("data/base/venues.json", "utf8"));
const seasons = JSON.parse(readFileSync("data/base/seasons.json", "utf8"));
const specs = JSON.parse(readFileSync("data/base/specializations.json", "utf8"));
const text = readFileSync("data/fixtures/sri-parthasarathy-swami-sabha.txt", "utf8");
const source = { id: "t", name: "t", url: "https://example.org/x.pdf", source_type: "pdf", last_crawled_at: "2026-12-20", crawl_status: "ok" };
const build = (t: string) => buildSlice({ parsed: parseSchedule(t, venues).concerts, source, organizerId: null, seasons, specializations: specs, fetchedAt: "2026-12-20" });

test("same artiste spelled with different honorifics and spacing gets one id", () => {
  assert.equal(artisteKey("Dr. N.J. Nandini"), artisteKey("N.J.Nandini"));
  assert.equal(artisteKey("Patri Satish Kumar"), artisteKey("Patri Satishkumar"));
});
test("re-importing is deterministic, so upserts cannot create duplicates", () => {
  const a = build(text), b = build(text);
  assert.deepEqual(a.concerts.map((c) => c.id), b.concerts.map((c) => c.id));
  assert.equal(new Set(a.concerts.map((c) => c.external_key)).size, a.concerts.length);
});
test("a repeated slot in the same source is dropped with a warning", () => {
  const s = build(text + "\n" + text);   // the whole schedule appearing twice
  assert.equal(s.concerts.length, 33);
  assert.ok(s.warnings.some((w) => w.startsWith("Duplicate slot")));
});
test("dates outside every season are skipped, never guessed", () => {
  const s = build(" 1-6-2030 (Saturday) at 6.30 p.m\nA B (Vocal) - C D (Violin)\n");
  assert.equal(s.concerts.length, 0); assert.ok(s.warnings.some((w) => w.includes("No season covers")));
});
