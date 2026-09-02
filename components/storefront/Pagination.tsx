import Link from "next/link";

export function Pagination({
  page,
  pages,
  basePath,
  searchParams,
}: {
  page: number;
  pages: number;
  basePath: string;
  searchParams?: Record<string, string | undefined>;
}) {
  if (pages <= 1) return null;

  function hrefFor(targetPage: number) {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(searchParams ?? {})) {
      if (value) params.set(key, value);
    }
    params.set("page", String(targetPage));
    return `${basePath}?${params.toString()}`;
  }

  return (
    <nav className="mt-10 flex items-center justify-center gap-2">
      <Link
        href={hrefFor(Math.max(1, page - 1))}
        aria-disabled={page <= 1}
        className={`rounded-full border border-border px-4 py-2 text-sm font-medium ${
          page <= 1
            ? "pointer-events-none opacity-40"
            : "hover:border-primary hover:text-primary"
        }`}
      >
        Previous
      </Link>
      <span className="text-sm text-muted-foreground">
        Page {page} of {pages}
      </span>
      <Link
        href={hrefFor(Math.min(pages, page + 1))}
        aria-disabled={page >= pages}
        className={`rounded-full border border-border px-4 py-2 text-sm font-medium ${
          page >= pages
            ? "pointer-events-none opacity-40"
            : "hover:border-primary hover:text-primary"
        }`}
      >
        Next
      </Link>
    </nav>
  );
}
