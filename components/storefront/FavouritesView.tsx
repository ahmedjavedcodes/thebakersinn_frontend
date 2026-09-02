"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ApiError, getProduct } from "@/lib/api";
import type { ProductDetail } from "@/types/api";
import { ProductCard } from "@/components/storefront/ProductCard";
import { useFavourites } from "@/components/storefront/FavouritesProvider";

export function FavouritesView() {
  const { favourites, toggleFavourite } = useFavourites();
  const [products, setProducts] = useState<ProductDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      const results = await Promise.all(
        favourites.map(async (slug) => {
          try {
            return await getProduct(slug);
          } catch (err) {
            // The public endpoint 404s for deleted or now-unavailable
            // products (CLAUDE.md §5/§6) — drop those from favourites.
            if (err instanceof ApiError && err.status === 404) {
              toggleFavourite(slug);
              return null;
            }
            throw err;
          }
        }),
      );
      if (!cancelled) {
        setProducts(results.filter((p): p is ProductDetail => p !== null));
        setLoading(false);
      }
    }

    load().catch((err) => {
      if (cancelled) return;
      setError(
        err instanceof ApiError && typeof err.detail === "string"
          ? err.detail
          : "Could not load your favourites.",
      );
      setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [favourites, toggleFavourite]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold text-foreground">Favourites</h1>

      {error && <p className="mt-4 text-sm text-danger">{error}</p>}

      {loading ? (
        <p className="mt-8 text-muted-foreground">Loading your favourites…</p>
      ) : products.length === 0 ? (
        <div className="mt-8 rounded-xl border border-dashed border-border bg-surface-muted p-8 text-center">
          <p className="text-muted-foreground">
            No favourites yet — tap the heart on any product to save it here.
          </p>
          <Link
            href="/products"
            className="mt-4 inline-block rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
          >
            Browse products
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
