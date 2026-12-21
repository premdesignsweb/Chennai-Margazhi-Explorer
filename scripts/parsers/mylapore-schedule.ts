import { isoDate, tidyName, to24h } from "./text-utils";

export interface VenueAlias { id: string; aliases: string[] }
export interface ParsedPerformer { name: string; role: string | null; lead: boolean }
export interface ParsedConcert {
  date: string; startTime: string; raw: string; venueId: string | null; festival: string | null;
  performers: ParsedPerformer[]; theme: string | null; tags: string[]; needsReview: boolean;
  free: boolean; ticketNote: string | null; block: number;
}
export interface ParseResult { concerts: ParsedConcert[]; unmatchedHeaders: string[]; warnings: string[] }

const DATE_LINE = /^\s*(\d{1,2})[-.](\d{1,2})[-.](\d{4})(?!\s*to\b)(.*)$/;
const PROG_LINE = /^\s*Programme\s*\((\d{1,2})-(\d{1,2})-(\d{4})\)\s*(.*)$/i;
const AT_TIME = /\bat\s+(\d{1,2})\s*[.: ]\s*(\d{2})\s*([ap])\s*\.?\s*m\b/i;
const TIME_LINE = /^\s*(\d{1,2})\s*[.: ]\s*(\d{2})\s*([ap])\s*\.?\s*m\b[\s.]*(.*)$/i;
const TIME_ANY = /(\d{1,2})\s*[.:]\s*(\d{2})\s*([ap])\s*\.?\s*m\b/gi;
const BOILERPLATE = /^\s*(Daily Donor Pass|Admission Free|Daily Tickets|All are Welcome|Tickets available)/i;
const DASHES = /^[\s-]{8,}$/;
const FESTIVAL = /(ISAI VIZHA|December Music Festival|Commemorative Programmes|Paddhathi[^\n]*Fest)/i;
const ROLE = /vocal|violin|mr[iu]?d?angam|mirdangam|ghatam|kanjira|morsing|flute|veena|vina|mandolin|saxophone|tabla|harmonium|keys|keyboard|piano|talam|dholki|chitravina|harikatha|nadaswaram|thavil|sitar|guitar/i;

export const ROLE_TO_INSTRUMENT: [RegExp, string][] = [
  [/vocal/i, "vocal"], [/violin/i, "violin"], [/mr[iu]?d?angam|mirdangam/i, "mridangam"], [/ghatam/i, "ghatam"],
  [/kanjira/i, "kanjira"], [/morsing/i, "morsing"], [/flute/i, "flute"], [/veena|vina/i, "veena"],
  [/chitravina/i, "chitravina"], [/mandolin/i, "mandolin"], [/saxophone/i, "saxophone"], [/tabla/i, "tabla"],
  [/harmonium/i, "harmonium"], [/keys|keyboard/i, "keyboard"], [/piano/i, "piano"], [/nadaswaram/i, "nadaswaram"],
  [/thavil/i, "thavil"], [/sitar/i, "sitar"], [/guitar/i, "guitar"], [/harikatha/i, "harikatha"],
];

export function instrumentSlug(role: string | null): string | null {
  if (!role) return null;
  for (const [re, slug] of ROLE_TO_INSTRUMENT) if (re.test(role)) return slug;
  return ROLE.test(role) ? "other-instrument" : null;
}

function plausibleName(n: string): boolean {
  return n.length >= 3 && n.length <= 70 && !/[,:;\d]/.test(n) && /[A-Za-z]{2}/.test(n);
}

export function parseEntryContent(content: string): { performers: ParsedPerformer[]; theme: string | null; ok: boolean } {
  const text = content.replace(/\s+/g, " ").trim();
  const performers: ParsedPerformer[] = [];
  let theme: string | null = null;
  // Style A: "Name (Role) - Name (Role)"
  if (/\(([^()]*)\)/.test(text) && ROLE.test(text)) {
    let start = 0; let pending = "";
    const re = /\(([^()]*)\)/g; let m: RegExpExecArray | null;
    while ((m = re.exec(text))) {
      const prefix = pending + text.slice(start, m.index);
      start = m.index + m[0].length;
      if (!ROLE.test(m[1])) { pending = `${prefix} (${m[1].trim()})`; continue; }
      pending = "";
      const joined = /^\s*&/.test(prefix);
      const pieces = prefix.replace(/^[\s\-–—&,]+/, "").split(/\s[-–—]\s/).filter((p) => p.trim());
      pieces.forEach((piece, i) => {
        let name = piece; const by = name.match(/^(.*?)\s+by\s+(.+)$/i);
        if (by) { theme = theme ?? tidyName(by[1]); name = by[2]; }
        const isLast = i === pieces.length - 1;
        // A leading piece without a role is a programme title (for example "Bhakthi Sangeet"), unless "by" names the performer.
        if (!isLast && !by) { theme = theme ?? tidyName(piece); return; }
        performers.push({ name: tidyName(name), role: isLast ? m![1].trim() : null, lead: joined && isLast });
      });
    }
    return { performers, theme, ok: performers.length > 0 && performers.every((p) => plausibleName(p.name)) };
  }
  // Style B: "Name- Role, Name - Role"
  const segs = text.split(",").map((s) => s.trim()).filter(Boolean);
  const parsed: ParsedPerformer[] = [];
  for (const seg of segs) {
    const parts = seg.split(/\s*[-–—]\s*/);
    if (parts.length !== 2 || !ROLE.test(parts[1])) return { performers: [], theme: null, ok: false };
    parsed.push({ name: tidyName(parts[0]), role: parts[1].trim(), lead: false });
  }
  return { performers: parsed, theme: null, ok: parsed.length > 0 && parsed.every((p) => plausibleName(p.name)) };
}

function tagsFor(raw: string, performers: ParsedPerformer[]): string[] {
  const tags = new Set<string>();
  if (/lect\.?\s*demo/i.test(raw)) tags.add("lec-dem");
  if (/hindustani/i.test(raw)) tags.add("hindustani-vocal");
  if (/bhajan|bajan|bhakthi sangeet/i.test(raw)) { tags.add("bhajan"); tags.add("devotional"); }
  if (/harikatha|katha kutchery/i.test(raw)) tags.add("harikatha");
  if (/namasankeerthan|namasankeerathan/i.test(raw)) { tags.add("namakeerthanam"); tags.add("devotional"); }
  if (/dance|nrithya/i.test(raw)) tags.add("dance");
  if (/upanyasam|discourse|kalyanam by sri/i.test(raw)) tags.add("discourse");
  if (/comedy play/i.test(raw)) tags.add("drama");
  if (/duet/i.test(raw)) tags.add("duet");
  const leads = performers.filter((p, i) => i === 0 || p.lead);
  for (const p of leads) { const s = instrumentSlug(p.role); if (s) tags.add(s); }
  if (leads.length && leads.every((p) => { const s = instrumentSlug(p.role); return s && s !== "vocal" && s !== "harikatha"; })) tags.add("instrumental");
  return [...tags];
}

export function parseSchedule(text: string, venues: VenueAlias[]): ParseResult {
  const lines = text.split(/\r?\n/).filter((l) => !l.startsWith("#"));
  const concerts: ParsedConcert[] = [];
  const unmatched = new Set<string>(); const warnings: string[] = [];
  const blocks: { freeTimes: string[]; ticketNote: string | null }[] = [{ freeTimes: [], ticketNote: null }];
  let block = 0; let date: string | null = null; let venueId: string | null = null; let festival: string | null = null;
  let open: { time: string; content: string[]; date: string } | null = null; let inDonor = false;

  const venueFor = (line: string) => venues.find((v) => v.aliases.some((a) => line.toLowerCase().includes(a.toLowerCase())));
  const flush = () => {
    if (!open) return;
    const raw = open.content.join(" ").replace(/\s+/g, " ").trim();
    const parsed = parseEntryContent(raw.replace(/^[\s"“”'.]+/, ""));
    const lec = /lect\.?\s*demo/i.test(raw) || /panel|moderator/i.test(raw);
    const usable = parsed.ok && !lec;
    concerts.push({
      date: open.date, startTime: open.time, raw, venueId, festival, theme: usable ? parsed.theme : null,
      performers: usable ? parsed.performers : [], tags: tagsFor(raw, usable ? parsed.performers : []),
      needsReview: !usable, free: false, ticketNote: null, block,
    });
    open = null;
  };

  for (const line of lines) {
    if (!line.trim()) continue;
    if (DASHES.test(line)) { flush(); block++; blocks[block] = { freeTimes: [], ticketNote: null }; inDonor = false; continue; }
    if (BOILERPLATE.test(line)) {
      flush();
      const free = line.match(/Admission Free For:\s*(.*)/i);
      if (free) for (const t of free[1].matchAll(TIME_ANY)) blocks[block].freeTimes.push(to24h(t[1], t[2], t[3]));
      if (/Daily Donor Pass|Daily Tickets|Tickets available/i.test(line)) { blocks[block].ticketNote = line.trim(); inDonor = true; } else inDonor = false;
      continue;
    }
    if (inDonor && /Rs\.?|Depending/i.test(line)) { blocks[block].ticketNote += " " + line.trim(); continue; }
    const prog = line.match(PROG_LINE);
    if (prog) { flush(); date = isoDate(prog[1], prog[2], prog[3]); const t = prog[4].match(TIME_LINE); if (t) open = { time: to24h(t[1], t[2], t[3]), content: [t[4]], date }; continue; }
    const dl = line.match(DATE_LINE);
    if (dl) {
      flush(); date = isoDate(dl[1], dl[2], dl[3]);
      const at = dl[4].match(AT_TIME);
      if (at) open = { time: to24h(at[1], at[2], at[3]), content: [], date };
      continue;
    }
    const tl = line.match(TIME_LINE);
    if (tl && date) { flush(); open = { time: to24h(tl[1], tl[2], tl[3]), content: [tl[4]], date }; continue; }
    const v = venueFor(line);
    if (v) { flush(); venueId = v.id; if (FESTIVAL.test(line)) festival = line.match(FESTIVAL)![1]; continue; }
    if (FESTIVAL.test(line) && !open) { festival = line.match(FESTIVAL)![1].trim(); continue; }
    if (open) { open.content.push(line.trim()); continue; }
    if (/\b(at|programmes? at)\b/i.test(line) && /[A-Z]{4,}/.test(line)) unmatched.add(line.trim());
  }
  flush();

  for (const c of concerts) {
    const b = blocks[c.block];
    if (b.freeTimes.includes(c.startTime)) c.free = true;
    if (b.ticketNote && !c.free) c.ticketNote = b.ticketNote;
    if (c.needsReview) warnings.push(`Needs review (${c.date} ${c.startTime}): ${c.raw.slice(0, 90)}`);
  }
  return { concerts, unmatchedHeaders: [...unmatched], warnings };
}
