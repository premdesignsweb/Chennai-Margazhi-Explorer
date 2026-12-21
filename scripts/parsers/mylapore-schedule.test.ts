import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseSchedule, parseEntryContent } from "./mylapore-schedule";

const venues = JSON.parse(readFileSync("data/base/venues.json", "utf8")).map((v: { id: string; aliases: string[] }) => ({ id: v.id, aliases: v.aliases }));
const text = readFileSync("data/fixtures/sri-parthasarathy-swami-sabha.txt", "utf8");
const r = parseSchedule(text, venues);

test("parses every slot in the fixture", () => assert.equal(r.concerts.length, 33));
test("assigns venues by block and flags free slots", () => {
  const c = r.concerts.find((x) => x.date === "2026-12-17" && x.startTime === "10:00")!;
  assert.equal(c.venueId, "vidya-bharathi-mylapore"); assert.equal(c.free, true);
  const evening = r.concerts.find((x) => x.date === "2026-12-17" && x.startTime === "18:30")!;
  assert.equal(evening.free, false); assert.match(evening.ticketNote ?? "", /Rs\. 1000/);
  assert.equal(r.concerts.find((x) => x.date === "2027-01-03")!.venueId, "narada-gana-sabha-alwarpet");
});
test("converts 12-hour times", () => assert.ok(r.concerts.some((x) => x.date === "2026-12-17" && x.startTime === "12:30")));
test("first performer leads, '&' partner also leads, rest accompany", () => {
  const c = r.concerts.find((x) => x.date === "2027-01-03")!;
  assert.deepEqual(c.performers.map((p) => [p.name, p.lead]), [["Abhishek Raghuram", false], ["S.Shashank", true], ["Arjun Kumar", false], ["S. Krishna", false]]);
});
test("does not invent performers for lines it cannot parse", () => {
  const c = r.concerts.find((x) => x.date === "2027-01-05")!;
  assert.equal(c.needsReview, true); assert.deepEqual(c.performers, []);
});
test("theme prefix is split from the performer name", () => {
  const p = parseEntryContent("Jai Hanuman by B. Suchithra (Harikatha) - Madurai M.S. Venkatasubramaniam (Mridangam)");
  assert.equal(p.performers[0].name, "B. Suchithra"); assert.equal(p.theme, "Jai Hanuman");
});
