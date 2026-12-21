import { createHash } from "node:crypto";
import type { Artiste, Concert, ConcertArtiste, ConcertCategory, Season, Specialization } from "../../src/types";
import { instrumentSlug, type ParsedConcert } from "../parsers/mylapore-schedule";
import { artisteKey, slugify, stripHonorifics } from "../parsers/text-utils";

export interface ImportSlice {
  source: { id: string; name: string; url: string; source_type: string; last_crawled_at: string; crawl_status: string };
  warnings: string[];
  artistes: Artiste[]; concerts: Concert[]; concert_artistes: ConcertArtiste[]; concert_categories: ConcertCategory[];
}

export function seasonFor(date: string, seasons: Season[]): Season | undefined {
  return seasons.find((s) => date >= s.start_date && date <= s.end_date);
}

export function buildSlice(opts: {
  parsed: ParsedConcert[]; source: ImportSlice["source"]; organizerId: string | null; seasons: Season[];
  specializations: Specialization[]; fetchedAt: string; warnings?: string[];
}): ImportSlice {
  const specIds = new Set(opts.specializations.map((s) => s.id));
  const byKey = new Map<string, Artiste>();
  const warnings = [...(opts.warnings ?? [])];
  const out: ImportSlice = { source: opts.source, warnings, artistes: [], concerts: [], concert_artistes: [], concert_categories: [] };
  const seen = new Set<string>();

  for (const p of opts.parsed) {
    const season = seasonFor(p.date, opts.seasons);
    if (!season) { warnings.push(`No season covers ${p.date}; skipped: ${p.raw.slice(0, 70)}`); continue; }
    const external_key = `${opts.source.id}|${p.date}|${p.startTime}|${p.venueId ?? "tbd"}`;
    if (seen.has(external_key)) { warnings.push(`Duplicate slot ${external_key}; kept the first`); continue; }
    seen.add(external_key);
    const id = "c-" + createHash("sha1").update(external_key).digest("hex").slice(0, 12);

    const leads = p.performers.filter((pf, i) => i === 0 || pf.lead);
    const names = leads.map((l) => l.name).join(" & ");
    const lec = p.tags.includes("lec-dem");
    const topic = p.raw.replace(/^lect\.?\s*demo\s*:?\s*/i, "").replace(/\s+/g, " ").trim();
    const title = lec ? `Lecture demonstration: ${topic.slice(0, 110)}` : names ? (p.theme ? `${p.theme}: ${names}` : names) : p.raw.slice(0, 110);

    out.concerts.push({
      id, season_id: season.id, venue_id: p.venueId, hall_id: null, organizer_id: opts.organizerId, title,
      date: p.date, start_time: p.startTime, end_time: null,
      admission_type: p.free ? "free" : p.ticketNote ? "paid" : "unknown",
      ticket_price: p.ticketNote, booking_url: null, description: null, status: "scheduled", verification_status: "imported",
      source_id: opts.source.id, source_url: opts.source.url, raw_text: p.raw, external_key, last_verified_at: opts.fetchedAt,
      festival: p.festival,
    });

    p.performers.forEach((pf, position) => {
      const key = artisteKey(pf.name); if (!key) return;
      let a = byKey.get(key);
      if (!a) {
        a = { id: slugify(stripHonorifics(pf.name)) || key, name: pf.name, alt_names: [], biography: null, image_url: null, source_url: opts.source.url };
        byKey.set(key, a);
      } else if (a.name !== pf.name && !a.alt_names.includes(pf.name)) a.alt_names.push(pf.name);
      out.concert_artistes.push({
        concert_id: id, artiste_id: a.id, role: position === 0 || pf.lead ? "main" : "accompanist",
        instrument: instrumentSlug(pf.role), position,
      });
    });
    for (const tag of new Set(p.tags)) if (specIds.has(tag)) out.concert_categories.push({ concert_id: id, specialization_id: tag });
  }
  out.artistes = [...byKey.values()];
  return out;
}
