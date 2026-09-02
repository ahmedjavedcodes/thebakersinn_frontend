export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="grid gap-10 lg:grid-cols-2">
        <div className="aspect-square w-full animate-pulse rounded-2xl bg-surface-muted" />
        <div className="flex flex-col gap-4">
          <div className="h-8 w-2/3 animate-pulse rounded bg-surface-muted" />
          <div className="h-4 w-full animate-pulse rounded bg-surface-muted" />
          <div className="h-4 w-5/6 animate-pulse rounded bg-surface-muted" />
          <div className="mt-2 h-10 w-40 animate-pulse rounded-full bg-surface-muted" />
          <div className="h-11 w-full max-w-xs animate-pulse rounded-full bg-surface-muted" />
        </div>
      </div>
    </div>
  );
}
