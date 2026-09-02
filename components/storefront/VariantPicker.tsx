"use client";

import { useState } from "react";
import type { Money, ProductVariantRead } from "@/types/api";
import { formatMoney } from "@/lib/format";
import { useCart } from "@/components/storefront/CartProvider";

function QuantityStepper({
  quantity,
  onChange,
  label,
}: {
  quantity: number;
  onChange: (next: number) => void;
  label: string;
}) {
  return (
    <div className="flex items-center gap-1 rounded-full border border-border">
      <button
        type="button"
        onClick={() => onChange(Math.max(1, quantity - 1))}
        className="h-9 w-9 rounded-full text-lg font-medium hover:bg-surface-muted"
        aria-label={`Decrease ${label} quantity`}
      >
        −
      </button>
      <span className="w-6 text-center text-sm font-medium">{quantity}</span>
      <button
        type="button"
        onClick={() => onChange(quantity + 1)}
        className="h-9 w-9 rounded-full text-lg font-medium hover:bg-surface-muted"
        aria-label={`Increase ${label} quantity`}
      >
        +
      </button>
    </div>
  );
}

export function VariantPicker({
  productSlug,
  productName,
  image,
  variants,
  basePrice,
  currency,
  isCustomOrder,
  isAvailable,
}: {
  productSlug: string;
  productName: string;
  image: string | null;
  variants: ProductVariantRead[];
  basePrice: Money | null;
  currency: string;
  isCustomOrder: boolean;
  isAvailable: boolean;
}) {
  const { addItem } = useCart();
  const ordered = [...variants].sort((a, b) => a.display_order - b.display_order);
  const [selectedId, setSelectedId] = useState<number | null>(
    ordered.find((v) => v.is_available)?.id ?? ordered[0]?.id ?? null,
  );
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  function handleAdd(unitPrice: Money, variant: ProductVariantRead | null) {
    addItem({
      slug: productSlug,
      name: productName,
      image,
      variantId: variant?.id ?? null,
      variantLabel: variant?.label ?? null,
      unitPrice,
      currency,
      quantity,
    });
    setQuantity(1);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1500);
  }

  if (isCustomOrder) {
    return (
      <div className="flex flex-col gap-3">
        <p className="text-xl font-semibold text-primary">Custom pricing</p>
        <p className="text-sm text-muted-foreground">
          This is a made-to-order design. Get in touch with us with your
          design idea and we&apos;ll quote you a price.
        </p>
        <a
          href="https://wa.me/?text=Hi%2C%20I%27d%20like%20to%20order%20a%20custom%20cake%20from%20The%20Bakers%20Inn"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex w-fit items-center justify-center rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
        >
          Enquire on WhatsApp
        </a>
      </div>
    );
  }

  if (ordered.length === 0) {
    return (
      <div className="flex flex-col gap-3">
        <p className="text-xl font-semibold text-primary">
          {basePrice ? formatMoney(basePrice, currency) : "Price unavailable"}
        </p>
        {isAvailable && basePrice && (
          <div className="flex items-center gap-3">
            <QuantityStepper quantity={quantity} onChange={setQuantity} label={productName} />
            <button
              type="button"
              onClick={() => handleAdd(basePrice, null)}
              className="flex-1 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
            >
              {added ? "Added ✓" : "Add to Cart"}
            </button>
          </div>
        )}
      </div>
    );
  }

  const selected = ordered.find((v) => v.id === selectedId) ?? ordered[0];

  return (
    <div className="flex flex-col gap-3">
      <p className="text-xl font-semibold text-primary">
        {formatMoney(selected.price, currency)}
      </p>
      <div className="flex flex-wrap gap-2">
        {ordered.map((variant) => (
          <button
            key={variant.id}
            type="button"
            disabled={!variant.is_available}
            onClick={() => setSelectedId(variant.id)}
            className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
              variant.id === selected.id
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-surface text-foreground hover:border-primary"
            } ${!variant.is_available ? "cursor-not-allowed opacity-40" : ""}`}
          >
            {variant.label}
            {!variant.is_available && " (unavailable)"}
          </button>
        ))}
      </div>
      {isAvailable && selected.is_available && (
        <div className="flex items-center gap-3">
          <QuantityStepper quantity={quantity} onChange={setQuantity} label={productName} />
          <button
            type="button"
            onClick={() => handleAdd(selected.price, selected)}
            className="flex-1 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
          >
            {added ? "Added ✓" : "Add to Cart"}
          </button>
        </div>
      )}
    </div>
  );
}
