"use client";

import Link from "next/link";
import { cartItemCount } from "@/lib/cart";
import { useCart } from "@/components/storefront/CartProvider";

export function CartNavLink() {
  const { items } = useCart();
  const count = cartItemCount(items);

  return (
    <Link href="/cart" className="relative text-foreground hover:text-primary">
      Cart
      {count > 0 && (
        <span className="absolute -right-3 -top-2 rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-semibold leading-none text-primary-foreground">
          {count}
        </span>
      )}
    </Link>
  );
}
