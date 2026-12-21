import Link from "next/link";
import type { ReactNode } from "react";
import type { ConcertView } from "@/types";
import type { T } from "@/lib/i18n";

export function Badge({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "free" | "paid" | "warn" | "gold" }) {
  const tones = {
    neutral: "bg-tint text-muted border-line", free: "bg-emerald-50 text-emerald-900 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-200 dark:border-emerald-800",
    paid: "bg-tint text-brand border-line", warn: "bg-amber-50 text-amber-900 border-amber-300 dark:bg-amber-950 dark:text-amber-200 dark:border-amber-800",
    gold: "bg-transparent text-gold border-goldb",
  };
  return <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${tones[tone]}`}>{children}</span>;
}

export function ConcertBadges({ c, t }: { c: ConcertView; t: T }) {
  return (
    <>
      {c.admission_type === "free" && <Badge tone="free">{t("free")}</Badge>}
      {c.admission_type === "paid" && <Badge tone="paid">{t("paid")}</Badge>}
      {c.status !== "scheduled" && <Badge tone="warn">{t(c.status)}</Badge>}
      <Badge tone={c.verification_status === "verified" ? "gold" : c.verification_status === "sample" ? "warn" : "neutral"}>
        {t(c.verification_status)}
      </Badge>
    </>
  );
}

export function SectionHeading({ title, href, linkText }: { title: string; href?: string; linkText?: string }) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4">
      <h2 className="text-2xl font-semibold text-brand sm:text-3xl">{title}</h2>
      {href && <Link href={href} className="shrink-0 text-sm font-medium text-brand underline underline-offset-4 hover:text-gold">{linkText}</Link>}
    </div>
  );
}

export function EmptyState({ title, hint, action }: { title: string; hint?: string; action?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-goldb bg-surface px-6 py-12 text-center">
      <p className="font-serif text-xl text-brand">{title}</p>
      {hint && <p className="mx-auto mt-2 max-w-md text-sm text-muted">{hint}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Skeleton({ className = "" }: { className?: string }) { return <div className={`skeleton ${className}`} aria-hidden="true" />; }

export function Pagination({ page, pages, hrefFor, t }: { page: number; pages: number; hrefFor: (p: number) => string; t: T }) {
  if (pages <= 1) return null;
  const btn = "rounded-full border border-line bg-surface px-4 py-2 text-sm font-medium hover:border-goldb";
  return (
    <nav className="mt-8 flex items-center justify-center gap-4" aria-label="Pagination">
      {page > 1 ? <Link className={btn} href={hrefFor(page - 1)}>{t("previous")}</Link> : <span className={`${btn} opacity-40`}>{t("previous")}</span>}
      <span className="text-sm text-muted">{t("page")} {page} / {pages}</span>
      {page < pages ? <Link className={btn} href={hrefFor(page + 1)}>{t("next")}</Link> : <span className={`${btn} opacity-40`}>{t("next")}</span>}
    </nav>
  );
}

export function PageTitle({ title, sub }: { title: string; sub?: string }) {
  return (
    <header className="mb-8 border-b border-line pb-6">
      <h1 className="text-3xl font-semibold text-brand sm:text-4xl">{title}</h1>
      {sub && <p className="mt-2 max-w-2xl text-muted">{sub}</p>}
    </header>
  );
}

export function SeasonNotice({ state, empty, t }: { state: "current" | "upcoming" | "past"; empty: boolean; t: T }) {
  if (empty) return <div className="mb-6"><EmptyState title={t("season_not_announced")} hint={t("season_not_announced_hint")} /></div>;
  if (state === "current") return null;
  return <p className="mb-6 rounded-xl border border-goldb bg-tint px-4 py-3 text-sm">{state === "upcoming" ? t("season_upcoming") : t("season_past")}</p>;
}
