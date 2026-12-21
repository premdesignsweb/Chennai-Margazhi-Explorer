"use client";
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="rounded-2xl border border-dashed border-goldb bg-surface px-6 py-12 text-center">
      <h1 className="text-2xl text-brand">Something went wrong</h1>
      <p className="mt-2 text-muted">We could not load this page. Please try again.</p>
      <button onClick={reset} className="mt-4 rounded-full bg-solid px-5 py-2 text-sm font-medium text-onsolid">Try again</button>
    </div>
  );
}
