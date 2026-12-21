import test from "node:test";
import assert from "node:assert/strict";
import { todayIST, periodOf, weekStart, addDays, formatTime } from "./time";

test("todayIST uses Asia/Kolkata, not UTC", () => {
  // 20:00 UTC on 20 Dec is already 21 Dec 01:30 in India
  assert.equal(todayIST(new Date("2026-12-20T20:00:00Z")), "2026-12-21");
  assert.equal(todayIST(new Date("2026-12-20T10:00:00Z")), "2026-12-20");
});
test("periods", () => {
  assert.equal(periodOf("08:30"), "morning"); assert.equal(periodOf("12:30"), "afternoon");
  assert.equal(periodOf("16:59"), "afternoon"); assert.equal(periodOf("17:00"), "evening"); assert.equal(periodOf(null), null);
});
test("week and date helpers", () => {
  assert.equal(weekStart("2026-12-20"), "2026-12-14"); // Sunday belongs to the Monday-start week
  assert.equal(addDays("2026-12-31", 1), "2027-01-01");
  assert.equal(formatTime("18:30"), "6:30 PM"); assert.equal(formatTime("00:05"), "12:05 AM");
});
