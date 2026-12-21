const UA = "ChennaiMusicSeasonExplorer/0.1 (open-source schedule aggregator; respects robots.txt)";
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
let last = 0;

/** Minimal robots.txt check: honours Disallow rules for "User-agent: *". */
export async function allowedByRobots(url: string): Promise<boolean> {
  const u = new URL(url);
  try {
    const res = await fetch(`${u.origin}/robots.txt`, { headers: { "User-Agent": UA } });
    if (!res.ok) return true;
    let applies = false; const disallow: string[] = [];
    for (const raw of (await res.text()).split(/\r?\n/)) {
      const line = raw.split("#")[0].trim();
      const [k, ...rest] = line.split(":"); const v = rest.join(":").trim();
      if (/^user-agent$/i.test(k)) applies = v === "*";
      else if (applies && /^disallow$/i.test(k) && v) disallow.push(v);
    }
    return !disallow.some((d) => u.pathname.startsWith(d));
  } catch { return true; }
}

/** Polite fetch: robots check, 1.5 s spacing between requests, 3 attempts with backoff. */
export async function politeFetch(url: string): Promise<ArrayBuffer> {
  if (!(await allowedByRobots(url))) throw new Error(`robots.txt disallows ${url}`);
  let err: unknown;
  for (let attempt = 1; attempt <= 3; attempt++) {
    const wait = 1500 - (Date.now() - last); if (wait > 0) await sleep(wait);
    last = Date.now();
    try {
      const res = await fetch(url, { headers: { "User-Agent": UA } });
      if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
      return await res.arrayBuffer();
    } catch (e) { err = e; await sleep(1000 * attempt); }
  }
  throw err instanceof Error ? err : new Error(String(err));
}
