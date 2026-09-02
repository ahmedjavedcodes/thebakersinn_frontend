import type { Metadata } from "next";
import Link from "next/link";
import { ViewTransition } from "react";
import {
  getCategories,
  listProducts,
  type ListProductsParams,
} from "@/lib/api";
import { ProductCard } from "@/components/storefront/ProductCard";
import { Pagination } from "@/components/storefront/Pagination";
import { ScrollReveal } from "@/components/storefront/ScrollReveal";

export const metadata: Metadata = {
  title: "All Products",
};

// The catalog rarely changes minute-to-minute, so cache it briefly instead of
// hitting the backend on every single page view.
const REVALIDATE = { next: { revalidate: 60 } };

const SORT_OPTIONS: {
  value: NonNullable<ListProductsParams["sort"]>;
  label: string;
}[] = [
  { value: "display_order", label: "Default order" },
  { value: "price", label: "Price" },
  { value: "name", label: "Name (A–Z)" },
  { value: "created_at", label: "Newest" },
];

interface ProductsSearchParams {
  search?: string;
  category_slug?: string;
  min_price?: string;
  max_price?: string;
  sort?: string;
  page?: string;
}

function buildHref(
  current: ProductsSearchParams,
  overrides: Partial<ProductsSearchParams>,
) {
  const merged = { ...current, ...overrides };
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(merged)) {
    if (value) params.set(key, value);
  }
  const qs = params.toString();
  return qs ? `/products?${qs}` : "/products";
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<ProductsSearchParams>;
}) {
  const sp = await searchParams;
  const { search, category_slug, min_price, max_price } = sp;
  const sort = sp.sort as ListProductsParams["sort"] | undefined;
  const page = Math.max(1, Number(sp.page) || 1);

  const [result, categories] = await Promise.all([
    listProducts(
      { search, category_slug, min_price, max_price, sort, page, size: 24 },
      REVALIDATE,
    ),
    getCategories(REVALIDATE),
  ]);

  const hasActiveFilters = Boolean(
    category_slug ||
    min_price ||
    max_price ||
    (sort && sort !== "display_order"),
  );
  const gridKey = JSON.stringify({
    search,
    category_slug,
    min_price,
    max_price,
    sort,
    page,
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <p className="text-sm font-semibold uppercase tracking-widest text-accent">
        The full menu
      </p>
      <h1 className="mt-2 font-display text-3xl font-bold text-foreground">
        All Products
      </h1>

      {categories.length > 0 && (
        <div className="mt-6 flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] scrollbar-none [&::-webkit-scrollbar]:hidden">
          <Link
            href={buildHref(sp, {
              category_slug: undefined,
              page: undefined,
            })}
            aria-current={!category_slug ? "true" : undefined}
            className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
              !category_slug
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-surface text-foreground hover:border-primary/50 hover:text-primary"
            }`}
          >
            All
          </Link>
          {categories.map((category) => (
            <Link
              key={category.id}
              href={buildHref(sp, {
                category_slug: category.slug,
                page: undefined,
              })}
              aria-current={
                category_slug === category.slug ? "true" : undefined
              }
              className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                category_slug === category.slug
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-surface text-foreground hover:border-primary/50 hover:text-primary"
              }`}
            >
              {category.name}
            </Link>
          ))}
        </div>
      )}

      <form
        action="/products"
        className="mt-6 flex flex-wrap items-start gap-3"
      >
        <div className="flex min-w-0 flex-1 basis-40 gap-2">
          <input
            type="search"
            name="search"
            defaultValue={search ?? ""}
            placeholder="Search products…"
            className="min-w-0 flex-1 rounded-full border border-border bg-surface px-4 py-2 text-sm focus:border-primary focus:outline-none"
          />
          <button
            type="submit"
            className="shrink-0 rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
          >
            Search
          </button>
        </div>

        <details className="group relative">
          <summary className="cursor-pointer list-none rounded-full border border-border bg-surface px-5 py-2 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:text-primary [&::-webkit-details-marker]:hidden">
            Filters{hasActiveFilters ? " •" : ""}
          </summary>
          <div className="filter-panel absolute right-0 top-full z-10 mt-2 w-[min(18rem,calc(100vw-2rem))] rounded-2xl border border-border bg-surface p-4 shadow-lg">
            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1 text-xs font-medium text-muted-foreground">
                Min price
                <input
                  type="number"
                  name="min_price"
                  min={0}
                  defaultValue={min_price ?? ""}
                  className="rounded border border-border bg-background px-2 py-1.5 text-sm"
                />
              </label>
              <label className="flex flex-col gap-1 text-xs font-medium text-muted-foreground">
                Max price
                <input
                  type="number"
                  name="max_price"
                  min={0}
                  defaultValue={max_price ?? ""}
                  className="rounded border border-border bg-background px-2 py-1.5 text-sm"
                />
              </label>
            </div>
            <label className="mt-3 flex flex-col gap-1 text-xs font-medium text-muted-foreground">
              Category
              <select
                name="category_slug"
                defaultValue={category_slug ?? ""}
                className="rounded border border-border bg-background px-2 py-1.5 text-sm"
              >
                <option value="">All categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="mt-3 flex flex-col gap-1 text-xs font-medium text-muted-foreground">
              Sort by
              <select
                name="sort"
                defaultValue={sort ?? "display_order"}
                className="rounded border border-border bg-background px-2 py-1.5 text-sm"
              >
                {SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
            <div className="mt-4 flex items-center justify-between gap-2">
              <Link
                href={buildHref(sp, {
                  category_slug: undefined,
                  min_price: undefined,
                  max_price: undefined,
                  sort: undefined,
                  page: undefined,
                })}
                className="text-xs font-medium text-muted-foreground hover:text-primary"
              >
                Clear filters
              </Link>
              <button
                type="submit"
                className="rounded-full bg-primary px-4 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
              >
                Apply
              </button>
            </div>
          </div>
        </details>
      </form>

      {result.items.length === 0 ? (
        <p className="mt-8 text-muted-foreground">
          {search
            ? `No products match "${search}".`
            : hasActiveFilters
              ? "No products match these filters."
              : "No products yet."}
        </p>
      ) : (
        <ViewTransition
          key={gridKey}
          name="product-grid"
          share="auto"
          enter="auto"
          default="none"
        >
          <ScrollReveal
            stagger
            className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4"
          >
            {result.items.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                priority={page === 1 && index < 4}
                enableMorph
              />
            ))}
          </ScrollReveal>
        </ViewTransition>
      )}

      <Pagination
        page={result.page}
        pages={result.pages}
        basePath="/products"
        searchParams={{ search, category_slug, min_price, max_price, sort }}
      />
    </div>
  );
}
