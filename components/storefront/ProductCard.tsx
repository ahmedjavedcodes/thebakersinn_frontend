import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";
import type { ProductRead } from "@/types/api";
import { formatMoney } from "@/lib/format";
import { FavouriteButton } from "@/components/storefront/FavouriteButton";
import { AddToCartButton } from "@/components/storefront/AddToCartButton";
import { QuickViewButton } from "@/components/storefront/QuickViewButton";

function coverImage(product: ProductRead) {
  return (
    product.images.find((img) => img.is_cover) ?? product.images[0] ?? null
  );
}

export function ProductCard({
  product,
  priority = false,
  enableMorph = false,
}: {
  product: ProductRead;
  /** Set for above-the-fold cards so their image is eagerly loaded for LCP. */
  priority?: boolean;
  /**
   * Wraps the cover image in a named ViewTransition so it morphs into the
   * product detail page's hero photo on navigation. Only safe when this
   * product can't render twice on the same page at once (the View
   * Transitions API requires a unique name per snapshot) — e.g. not Home,
   * where a featured product appears in both "Best sellers" and its
   * category row.
   */
  enableMorph?: boolean;
}) {
  const cover = coverImage(product);
  const image = cover ? (
    <Image
      src={cover.url}
      alt={cover.alt ?? product.name}
      fill
      sizes="(min-width: 1024px) 22vw, (min-width: 640px) 33vw, 50vw"
      priority={priority}
      className="object-cover transition-transform duration-300 group-hover:scale-105"
    />
  ) : null;

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-surface transition-shadow hover:shadow-lg"
    >
      <div className="relative aspect-square w-full overflow-hidden bg-surface-muted">
        {image ? (
          enableMorph ? (
            <ViewTransition
              name={`product-photo-${product.slug}`}
              share="morph"
              default="none"
            >
              {image}
            </ViewTransition>
          ) : (
            image
          )
        ) : (
          <div className="flex h-full w-full items-center justify-center text-sm text-muted-foreground">
            No image
          </div>
        )}
        {!product.is_available && (
          <span className="absolute left-2 top-2 rounded-full bg-foreground/80 px-2 py-0.5 text-xs font-medium text-background">
            Out of stock
          </span>
        )}
        {product.is_featured && product.is_available && (
          <span className="absolute left-2 top-2 rounded-full bg-primary px-2 py-0.5 text-xs font-medium text-primary-foreground">
            Featured
          </span>
        )}
        <FavouriteButton
          slug={product.slug}
          name={product.name}
          className="absolute right-2 top-2 h-8 w-8 bg-surface/90 shadow-sm"
        />
        <QuickViewButton
          slug={product.slug}
          name={product.name}
          className="absolute bottom-2 right-2 h-8 w-8 bg-surface/90 shadow-sm"
        />
      </div>
      <div className="flex flex-1 flex-col gap-1 p-4">
        <h3 className="font-semibold text-foreground">{product.name}</h3>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-medium text-primary">
            {product.is_custom_order
              ? "Custom pricing"
              : product.base_price
                ? `From ${formatMoney(product.base_price, product.currency)}`
                : ""}
          </p>
          {!product.is_custom_order &&
            product.is_available &&
            product.base_price && (
              <AddToCartButton
                product={product}
                image={cover?.url ?? null}
                className="shrink-0"
              />
            )}
        </div>
      </div>
    </Link>
  );
}
