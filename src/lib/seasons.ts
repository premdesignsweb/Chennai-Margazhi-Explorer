import type { Season } from "@/types";

export type SeasonState = "current" | "upcoming" | "past";

export function seasonState(s: Season, today: string): SeasonState {
  return today < s.start_date ? "upcoming" : today > s.end_date ? "past" : "current";
}

/** Choose the season to show: the requested one, else the one running today, else the next one, else the latest past one. */
export function resolveSeason(seasons: Season[], requested: string | undefined, today: string): Season | null {
  if (!seasons.length) return null;
  const sorted = [...seasons].sort((a, b) => a.start_date.localeCompare(b.start_date));
  const asked = requested ? sorted.find((s) => s.id === requested) : undefined;
  if (asked) return asked;
  return (
    sorted.find((s) => seasonState(s, today) === "current") ??
    sorted.find((s) => seasonState(s, today) === "upcoming") ??
    sorted[sorted.length - 1]
  );
}
