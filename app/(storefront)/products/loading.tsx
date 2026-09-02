export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="h-4 w-24 animate-pulse rounded bg-surface-muted" />
      <div className="mt-2 h-9 w-48 animate-pulse rounded bg-surface-muted" />
      <div className="mt-6 flex gap-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-9 w-20 shrink-0 animate-pulse rounded-full bg-surface-muted"
          />
        ))}
      </div>
      <div className="mt-6 h-10 w-full max-w-md animate-pulse rounded-full bg-surface-muted" />
      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 12 }).map((_, i) => (
          <div
            key={i}
            className="aspect-square animate-pulse rounded-2xl bg-surface-muted"
          />
        ))}
      </div>
    </div>
  );
}
