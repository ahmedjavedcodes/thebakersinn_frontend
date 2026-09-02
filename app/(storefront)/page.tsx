import Link from "next/link";
import Image from "next/image";
import { getCategoriesWithProducts, listProducts } from "@/lib/api";
import { isBundledCategoryIcon } from "@/lib/category-icons";
import { ProductCard } from "@/components/storefront/ProductCard";
import { CategoryNav } from "@/components/storefront/CategoryNav";
import { InstagramFollowBand } from "@/components/storefront/InstagramFollowBand";
import { ScrollReveal } from "@/components/storefront/ScrollReveal";

// The menu rarely changes minute-to-minute, so cache it briefly instead of
// hitting the backend on every single page view.
const REVALIDATE = { next: { revalidate: 60 } };

const VALUE_PROPS = [
  {
    title: "Est. 1987",
    description: "Faisalabad's original cake house, still family-run.",
  },
  {
    title: "Baked fresh daily",
    description: "Nothing frozen, nothing pre-made — baked and iced same-day.",
  },
  {
    title: "Custom-designed cakes",
    description: "Tell us your theme and size, we'll design it and quote you.",
  },
  {
    title: "Two branches",
    description: "D-Ground and Heaven Habitat, Faisalabad.",
  },
];

export default async function HomePage() {
  const [categories, bestSellers] = await Promise.all([
    getCategoriesWithProducts(REVALIDATE),
    listProducts({ is_featured: true, size: 8 }, REVALIDATE),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <section className="mb-12 rounded-3xl bg-surface-muted px-6 py-14 text-center sm:py-20">
        <ScrollReveal
          stagger
          className="mx-auto flex max-w-2xl flex-col items-center"
        >
          <p className="text-sm font-semibold uppercase tracking-widest text-accent">
            Est. 1987 &middot; Faisalabad
          </p>
          <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
            Freshly baked, since 1987
          </h1>
          <p className="mt-4 max-w-xl text-muted-foreground">
            Fresh cream cakes baked daily, custom-designed to order — from our
            D-Ground and Heaven Habitat branches in Faisalabad.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/products"
              className="rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
            >
              Browse the menu
            </Link>
            <Link
              href="/about"
              className="rounded-full border border-border bg-surface px-6 py-2.5 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
            >
              Our story
            </Link>
          </div>
        </ScrollReveal>
      </section>

      {categories.length === 0 && (
        <p className="text-center text-muted-foreground">
          No categories yet — check back soon.
        </p>
      )}

      <CategoryNav categories={categories} />

      {bestSellers.items.length > 0 && (
        <ScrollReveal>
          <section className="mt-14">
            <div className="mb-5">
              <h2 className="font-display text-2xl font-bold text-foreground">
                Best sellers
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                The favourites regulars keep coming back for.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {bestSellers.items.map((product, index) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  priority={index < 4}
                />
              ))}
            </div>
          </section>
        </ScrollReveal>
      )}

      <div className="flex flex-col gap-14">
        {categories.map((category, categoryIndex) => (
          <ScrollReveal key={category.id}>
            <section
              id={category.slug}
              className="mt-14"
              style={{ scrollMarginTop: "var(--sticky-offset, 120px)" }}
            >
              <div className="mb-5 flex items-end justify-between">
                <div className="flex items-center gap-3">
                  {category.icon_url && (
                    <Image
                      src={category.icon_url}
                      alt=""
                      width={36}
                      height={36}
                      unoptimized={isBundledCategoryIcon(category.icon_url)}
                      className="h-9 w-9 rounded-full object-cover"
                    />
                  )}
                  <h2 className="font-display text-2xl font-bold text-foreground">
                    {category.name}
                  </h2>
                </div>
                <Link
                  href={`/categories/${category.slug}`}
                  className="text-sm font-medium text-primary hover:underline"
                >
                  View all
                </Link>
              </div>
              {category.products.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No products in this category yet.
                </p>
              ) : (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                  {category.products
                    .slice(0, 8)
                    .map((product, productIndex) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        // Only the first category's row is likely above the fold.
                        priority={categoryIndex === 0 && productIndex < 4}
                      />
                    ))}
                </div>
              )}
            </section>
          </ScrollReveal>
        ))}
      </div>

      <section className="relative mt-20 overflow-hidden rounded-3xl">
        <Image
          src="/instagram/value-props-bg.jpg"
          alt=""
          fill
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-foreground/75" />
        <ScrollReveal
          stagger
          className="relative grid grid-cols-2 gap-6 px-6 py-14 sm:grid-cols-4 sm:py-16"
        >
          {VALUE_PROPS.map((prop) => (
            <div key={prop.title} className="text-center">
              <p className="font-display text-lg font-bold text-background">
                {prop.title}
              </p>
              <p className="mt-1 text-xs text-background/80">
                {prop.description}
              </p>
            </div>
          ))}
        </ScrollReveal>
      </section>

      <ScrollReveal className="mt-14">
        <InstagramFollowBand />
      </ScrollReveal>
    </div>
  );
}
