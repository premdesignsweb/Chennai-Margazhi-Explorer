import { NextResponse, type NextRequest } from "next/server";

/** /api/season?id=2026-27&next=/concerts : remember the chosen season, then go to the next page. */
export function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id") ?? "";
  const next = req.nextUrl.searchParams.get("next") ?? "/";
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/";
  const res = NextResponse.redirect(new URL(safeNext, req.url));
  if (/^[\w-]{1,40}$/.test(id)) res.cookies.set("season", id, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  return res;
}
