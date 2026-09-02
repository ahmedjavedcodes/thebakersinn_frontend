"use client";

import { useState } from "react";
import type { ProductDetail } from "@/types/api";
import { getProduct } from "@/lib/api";
import { ProductQuickViewModal } from "@/components/storefront/ProductQuickViewModal";

export function QuickViewButton({
  slug,
  name,
  className = "",
}: {
  slug: string;
  name: string;
  className?: string;
}) {
  const [loading, setLoading] = useState(false);
  const [product, setProduct] = useState<ProductDetail | null>(null);

  async function handleClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (loading) return;

    setLoading(true);
    try {
      setProduct(await getProduct(slug));
    } catch {
      // Ignore — the product simply doesn't open a quick view this time.
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        aria-label={`Quick view ${name}`}
        disabled={loading}
        className={`flex items-center justify-center rounded-full text-foreground transition-colors hover:text-primary disabled:opacity-60 ${className}`}
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
          <path
            d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth={2} />
        </svg>
      </button>
      {product && <ProductQuickViewModal product={product} onClose={() => setProduct(null)} />}
    </>
  );
}
