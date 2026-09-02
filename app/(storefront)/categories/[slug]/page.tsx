import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ViewTransition } from "react";
import { ApiError, getCategory, listProducts } from "@/lib/api";
import { ProductCard } from "@/components/storefront/ProductCard";
import { Pagination } from "@/components/storefront/Pagination";
import { ScrollReveal } from "@/components/storefront/ScrollReveal";

// The catalog rarely changes minute-to-minute, so cache it briefly instead of
// hitting the backend on every single page view. Reusing this same object
// (rather than a fresh literal per call) also keeps generateMetadata's fetch
// and the page's fetch memoized together within a render pass.
const REVALIDATE = { next: { revalidate: 60 } };

async function loadCategory(slug: string) {
  try {
    return await getCategory(slug, REVALIDATE);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) {
      notFound();
    }
    throw err;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  try {
    const category = await getCategory(slug, REVALIDATE);
    return {
      title: category.name,
      description: category.description ?? undefined,
    };
  } catch {
    return {};
  }
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { slug } = await params;
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);

  const category = await loadCategory(slug);
  const result = await listProducts(
    { category_slug: slug, page, size: 24 },
    REVALIDATE,
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-bold text-foreground">
        {category.name}
      </h1>
      {category.description && (
        <p className="mt-2 max-w-2xl text-muted-foreground">
          {category.description}
        </p>
      )}

      {result.items.length === 0 ? (
        <p className="mt-8 text-muted-foreground">
          No products in this category yet.
        </p>
      ) : (
        <ViewTransition
          key={page}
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
        basePath={`/categories/${slug}`}
      />
    </div>
  );
}
