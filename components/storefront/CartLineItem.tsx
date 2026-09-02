"use client";

import Image from "next/image";
import Link from "next/link";
import type { CartItem } from "@/lib/cart";
import { formatMoney } from "@/lib/format";
import { useCart } from "@/components/storefront/CartProvider";

export function CartLineItem({
  item,
  onNavigate,
}: {
  item: CartItem;
  onNavigate?: () => void;
}) {
  const { updateQuantity, removeItem } = useCart();

  return (
    <div className="flex flex-wrap items-center gap-4 rounded-xl border border-border bg-surface p-4">
      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-surface-muted">
        {item.image && (
          <Image
            src={item.image}
            alt=""
            fill
            sizes="64px"
            className="object-cover"
          />
        )}
      </div>
      <div className="min-w-40 flex-1">
        <Link
          href={`/products/${item.slug}`}
          onClick={onNavigate}
          className="font-semibold text-foreground hover:text-primary"
        >
          {item.name}
        </Link>
        {item.variantLabel && (
          <p className="text-xs text-muted-foreground">{item.variantLabel}</p>
        )}
        <p className="mt-1 text-sm font-medium text-primary">
          {formatMoney(item.unitPrice, item.currency)}
        </p>
      </div>
      <div className="flex items-center gap-1 rounded-full border border-border">
        <button
          type="button"
          onClick={() =>
            updateQuantity(item.slug, item.variantId, item.quantity - 1)
          }
          className="h-8 w-8 rounded-full text-lg font-medium hover:bg-surface-muted"
          aria-label={`Decrease quantity of ${item.name}`}
        >
          −
        </button>
        <span className="w-6 text-center text-sm font-medium">
          {item.quantity}
        </span>
        <button
          type="button"
          onClick={() =>
            updateQuantity(item.slug, item.variantId, item.quantity + 1)
          }
          className="h-8 w-8 rounded-full text-lg font-medium hover:bg-surface-muted"
          aria-label={`Increase quantity of ${item.name}`}
        >
          +
        </button>
      </div>
      <button
        type="button"
        onClick={() => removeItem(item.slug, item.variantId)}
        className="text-sm font-medium text-danger hover:text-danger-hover"
      >
        Remove
      </button>
    </div>
  );
}
