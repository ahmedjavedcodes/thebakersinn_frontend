"use client";

import Link from "next/link";
import { cartItemKey, cartTotal } from "@/lib/cart";
import { formatMoney } from "@/lib/format";
import { useCart } from "@/components/storefront/CartProvider";
import { CartLineItem } from "@/components/storefront/CartLineItem";

export function CartView() {
  const { items } = useCart();

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <h1 className="font-display text-3xl font-bold text-foreground">
          Cart
        </h1>
        <div className="mt-8 rounded-xl border border-dashed border-border bg-surface-muted p-8 text-center">
          <p className="text-muted-foreground">Your cart is empty.</p>
          <Link
            href="/products"
            className="mt-4 inline-block rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
          >
            Browse products
          </Link>
        </div>
      </div>
    );
  }

  const total = cartTotal(items);
  const currency = items[0]?.currency ?? "PKR";

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold text-foreground">Cart</h1>

      <div className="mt-8 flex flex-col gap-4">
        {items.map((item) => (
          <CartLineItem
            key={cartItemKey(item.slug, item.variantId)}
            item={item}
          />
        ))}
      </div>

      <div className="mt-8 flex items-center justify-between rounded-xl border border-border bg-surface-muted p-4">
        <p className="text-lg font-semibold text-foreground">Subtotal</p>
        <p className="text-lg font-semibold text-primary">
          {formatMoney(total, currency)}
        </p>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/products"
          className="text-sm font-medium text-muted-foreground hover:text-primary"
        >
          ← Continue shopping
        </Link>
        <Link
          href="/checkout"
          className="rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
        >
          Proceed to Checkout
        </Link>
      </div>
    </div>
  );
}
