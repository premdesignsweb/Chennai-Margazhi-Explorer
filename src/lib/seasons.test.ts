import test from "node:test";
import assert from "node:assert/strict";
import { resolveSeason, seasonState } from "./seasons";
import type { Season } from "@/types";

const s = (id: string, a: string, b: string): Season => ({ id, name: id, start_date: a, end_date: b, status: "published" });
const seasons = [s("2026-27", "2026-12-15", "2027-01-14"), s("2027-28", "2027-12-15", "2028-01-14")];

test("picks the running season, else the next, else the latest", () => {
  assert.equal(resolveSeason(seasons, undefined, "2026-12-20")?.id, "2026-27");
  assert.equal(resolveSeason(seasons, undefined, "2027-06-01")?.id, "2027-28");
  assert.equal(resolveSeason(seasons, undefined, "2029-01-01")?.id, "2027-28");
  assert.equal(resolveSeason(seasons, "2027-28", "2026-12-20")?.id, "2027-28");
  assert.equal(resolveSeason([], undefined, "2026-12-20"), null);
});
test("season state", () => {
  assert.equal(seasonState(seasons[0], "2026-12-20"), "current");
  assert.equal(seasonState(seasons[1], "2026-12-20"), "upcoming");
  assert.equal(seasonState(seasons[0], "2027-02-01"), "past");
});
