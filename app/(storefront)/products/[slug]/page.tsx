import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ApiError, getCategories, getProduct, listProducts } from "@/lib/api";
import { ImageGallery } from "@/components/storefront/ImageGallery";
import { VariantPicker } from "@/components/storefront/VariantPicker";
import { FavouriteButton } from "@/components/storefront/FavouriteButton";
import { ProductCard } from "@/components/storefront/ProductCard";
import { ScrollReveal } from "@/components/storefront/ScrollReveal";
import { BRANCHES } from "@/lib/site-content";

// The catalog rarely changes minute-to-minute, so cache it briefly instead of
// hitting the backend on every single page view. Reusing this same object
// (rather than a fresh literal per call) also keeps generateMetadata's fetch
// and the page's fetch memoized together within a render pass.
const REVALIDATE = { next: { revalidate: 60 } };

async function loadProduct(slug: string) {
  try {
    return await getProduct(slug, REVALIDATE);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) {
      notFound();
    }
    throw err;
  }
}

// ProductDetail only carries category_id, and listProducts filters by
// category_slug — resolve the slug from the categories list rather than
// adding a new backend lookup.
async function loadSuggestions(categoryId: number, excludeSlug: string) {
  const categories = await getCategories(REVALIDATE);
  const category = categories.find((c) => c.id === categoryId);
  if (!category) return [];

  const result = await listProducts(
    { category_slug: category.slug, size: 5 },
    REVALIDATE,
  );
  return result.items.filter((item) => item.slug !== excludeSlug).slice(0, 4);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  try {
    const product = await getProduct(slug, REVALIDATE);
    return {
      title: product.name,
      description: product.description ?? undefined,
    };
  } catch {
    return {};
  }
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await loadProduct(slug);
  const suggestions = await loadSuggestions(product.category_id, product.slug);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="grid gap-10 lg:grid-cols-2">
        <ImageGallery
          images={product.images}
          productName={product.name}
          productSlug={product.slug}
        />
        <div className="flex flex-col gap-4">
          {!product.is_available && (
            <span className="w-fit rounded-full bg-foreground/10 px-3 py-1 text-xs font-medium text-foreground">
              Currently out of stock
            </span>
          )}
          <div className="flex items-start justify-between gap-3">
            <h1 className="font-display text-3xl font-bold text-foreground">
              {product.name}
            </h1>
            <FavouriteButton
              slug={product.slug}
              name={product.name}
              className="h-10 w-10 shrink-0 border border-border bg-surface shadow-sm"
            />
          </div>
          {product.description && (
            <p className="leading-relaxed text-muted-foreground">
              {product.description}
            </p>
          )}
          <VariantPicker
            productSlug={product.slug}
            productName={product.name}
            image={
              product.images.find((img) => img.is_cover)?.url ??
              product.images[0]?.url ??
              null
            }
            variants={product.variants}
            basePrice={product.base_price}
            currency={product.currency}
            isCustomOrder={product.is_custom_order}
            isAvailable={product.is_available}
          />
          <p className="mt-2 text-xs text-muted-foreground">
            Baked fresh to order &middot; Pickup from{" "}
            {BRANCHES.map((b) => b.name).join(" & ")}
          </p>
        </div>
      </div>

      {suggestions.length > 0 && (
        <section className="mt-16">
          <h2 className="font-display text-2xl font-bold text-foreground">
            You may also like
          </h2>
          <ScrollReveal
            stagger
            className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4"
          >
            {suggestions.map((item) => (
              <ProductCard key={item.id} product={item} enableMorph />
            ))}
          </ScrollReveal>
        </section>
      )}
    </div>
  );
}
