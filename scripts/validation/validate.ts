import type { Concert } from "../../src/types";

export function validateConcert(c: Concert): string[] {
  const w: string[] = [];
  if (!/^\d{4}-\d{2}-\d{2}$/.test(c.date) || Number.isNaN(Date.parse(c.date))) w.push(`${c.id}: invalid date ${c.date}`);
  if (c.start_time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(c.start_time)) w.push(`${c.id}: invalid start time ${c.start_time}`);
  if (!c.title.trim()) w.push(`${c.id}: empty title`);
  return w;
}
