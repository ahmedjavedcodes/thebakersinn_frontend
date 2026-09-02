"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import type { ProductDetail } from "@/types/api";
import { ImageGallery } from "@/components/storefront/ImageGallery";
import { VariantPicker } from "@/components/storefront/VariantPicker";
import { FavouriteButton } from "@/components/storefront/FavouriteButton";

export function ProductQuickViewModal({
  product,
  onClose,
}: {
  product: ProductDetail;
  onClose: () => void;
}) {
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  // The modal renders inside a card that's wrapped in a Next.js <Link>. A
  // portal moves it out of that <a> in the DOM (fixing invalid nested-
  // interactive-content HTML and z-index/clipping), but React re-fires
  // bubbled synthetic events up the *component* tree regardless of DOM
  // position — so every click here must stop propagation, or it would
  // still trigger the card's navigation.
  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${product.name} quick view`}
      onClick={(e) => {
        e.stopPropagation();
        onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/50 p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative flex max-h-[90vh] w-full max-w-3xl flex-col gap-6 overflow-y-auto rounded-2xl bg-surface p-6 sm:flex-row"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close quick view"
          className="absolute right-4 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-surface text-foreground shadow-sm hover:bg-surface-muted"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
            <path
              d="M6 6l12 12M18 6L6 18"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
            />
          </svg>
        </button>

        <div className="sm:w-1/2">
          <ImageGallery images={product.images} productName={product.name} />
        </div>

        <div className="flex flex-1 flex-col gap-3">
          <div className="flex items-start justify-between gap-3 pr-8">
            <h2 className="text-xl font-bold text-foreground">{product.name}</h2>
            <FavouriteButton
              slug={product.slug}
              name={product.name}
              className="h-9 w-9 shrink-0 border border-border bg-surface shadow-sm"
            />
          </div>
          {product.description && (
            <p className="text-sm leading-relaxed text-muted-foreground">
              {product.description}
            </p>
          )}
          <VariantPicker
            productSlug={product.slug}
            productName={product.name}
            image={product.images.find((img) => img.is_cover)?.url ?? product.images[0]?.url ?? null}
            variants={product.variants}
            basePrice={product.base_price}
            currency={product.currency}
            isCustomOrder={product.is_custom_order}
            isAvailable={product.is_available}
          />
        </div>
      </div>
    </div>,
    document.body,
  );
}
