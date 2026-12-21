const HONORIFICS = /^(dr|vid|vidwan|vidushi|sri|shri|smt|srimathi|kum|prof|u\.?\s*ve|mrs|mr|ms)\.?\s+/i;

export function slugify(s: string): string {
  return s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

/** Convert "GAYATHRI VENKATARAGHAVAN" to "Gayathri Venkataraghavan"; leaves mixed-case names untouched. */
export function tidyName(s: string): string {
  let n = s.replace(/\s+/g, " ").replace(/^[\s"'“”.\-–—&,]+|[\s"'“”,\-–—]+$/g, "").trim();
  if (n && n === n.toUpperCase() && /[A-Z]{3,}/.test(n)) {
    n = n.toLowerCase().replace(/(^|[\s.(-])([a-z])/g, (_m, p: string, c: string) => p + c.toUpperCase());
  }
  n = n.replace(/\b([A-Z])([A-Z]{3,})\b/g, (_m, a: string, b: string) => a + b.toLowerCase());
  return n.replace(/\b(Dr|Vid|Prof|Smt|Sri)\s*\.\s*/g, "$1. ").replace(/\.\s+(?=[A-Z]\.)/g, ".").replace(/\s+\./g, ".");
}

/** Key used to detect the same artiste spelled slightly differently: no honorifics, letters only. */
export function artisteKey(name: string): string {
  let n = name.trim();
  for (let i = 0; i < 3; i++) n = n.replace(HONORIFICS, "");
  return n.toLowerCase().replace(/[^a-z]/g, "");
}

export function stripHonorifics(name: string): string {
  let n = name.trim();
  for (let i = 0; i < 3; i++) n = n.replace(HONORIFICS, "");
  return n;
}

export function to24h(h: string, m: string, ap: string): string {
  let hh = parseInt(h, 10) % 12;
  if (ap.toLowerCase() === "p") hh += 12;
  return `${String(hh).padStart(2, "0")}:${m}`;
}

export function isoDate(d: string, m: string, y: string): string {
  return `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;
}
