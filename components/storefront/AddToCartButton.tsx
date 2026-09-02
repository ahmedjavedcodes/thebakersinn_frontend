"use client";

import { useState } from "react";
import type { ProductDetail, ProductRead } from "@/types/api";
import { getProduct } from "@/lib/api";
import { useCart } from "@/components/storefront/CartProvider";
import { ProductQuickViewModal } from "@/components/storefront/ProductQuickViewModal";

type Status = "idle" | "checking" | "added" | "error";

export function AddToCartButton({
  product,
  image,
  className = "",
}: {
  product: ProductRead;
  image: string | null;
  className?: string;
}) {
  const { addItem } = useCart();
  const [status, setStatus] = useState<Status>("idle");
  const [variantProduct, setVariantProduct] = useState<ProductDetail | null>(
    null,
  );

  async function handleClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!product.base_price || status === "checking") return;

    setStatus("checking");
    try {
      // ProductRead (list views) doesn't carry variants, so check the full
      // detail before adding — a variant product needs a size picked first.
      const detail = await getProduct(product.slug);
      if (detail.variants.length > 0) {
        setVariantProduct(detail);
        setStatus("idle");
        return;
      }
      addItem({
        slug: product.slug,
        name: product.name,
        image,
        variantId: null,
        variantLabel: null,
        unitPrice: detail.base_price ?? product.base_price,
        currency: product.currency,
        quantity: 1,
      });
      setStatus("added");
      window.setTimeout(() => setStatus("idle"), 1500);
    } catch {
      setStatus("error");
      window.setTimeout(() => setStatus("idle"), 2000);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        disabled={status === "checking"}
        className={`rounded-full bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary-hover disabled:opacity-60 ${
          status === "added" ? "animate-added-pulse" : ""
        } ${className}`}
      >
        {status === "checking" && "Checking…"}
        {status === "added" && "Added ✓"}
        {status === "error" && "Try again"}
        {status === "idle" && "Add to Cart"}
      </button>
      {variantProduct && (
        <ProductQuickViewModal
          product={variantProduct}
          onClose={() => setVariantProduct(null)}
        />
      )}
    </>
  );
}
