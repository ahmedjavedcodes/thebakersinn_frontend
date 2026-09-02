"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cartItemCount, cartItemKey, cartTotal } from "@/lib/cart";
import { formatMoney } from "@/lib/format";
import { useCart } from "@/components/storefront/CartProvider";
import { CartLineItem } from "@/components/storefront/CartLineItem";

function CartIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M3 4h2l1.6 10.6a2 2 0 0 0 2 1.7h8.5a2 2 0 0 0 2-1.6L20.5 8H6" />
      <circle cx="9.5" cy="20" r="1.4" fill="currentColor" stroke="none" />
      <circle cx="17" cy="20" r="1.4" fill="currentColor" stroke="none" />
    </svg>
  );
}

const HIDDEN_ON = ["/cart", "/checkout"];

export function CartDrawer() {
  const { items } = useCart();
  const [open, setOpen] = useState(false);
  // The portal needs `document.body`, which doesn't exist during SSR — wait
  // for the client mount before rendering it, same as any portal-based UI.
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();
  const count = cartItemCount(items);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time SSR/CSR mount flip, not a synced value
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [open]);

  // Close on navigation (checkout button, an in-drawer product link, or
  // browser back/forward) — adjusted during render rather than in an effect,
  // same technique SiteHeader.tsx uses to close its mobile menu on navigate.
  const [lastPathname, setLastPathname] = useState(pathname);
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setOpen(false);
  }

  if (HIDDEN_ON.includes(pathname)) return null;

  const total = cartTotal(items);
  const currency = items[0]?.currency ?? "PKR";

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Open cart${count > 0 ? ` (${count} items)` : ""}`}
        className="fixed bottom-6 right-6 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform hover:scale-105 hover:bg-primary-hover motion-reduce:transition-none"
      >
        <CartIcon className="h-6 w-6" />
        {count > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-foreground px-1 text-[11px] font-semibold leading-none text-background">
            {count}
          </span>
        )}
      </button>

      {mounted &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Your cart"
            aria-hidden={!open}
            className={`fixed inset-0 z-40 overflow-hidden ${open ? "" : "pointer-events-none"}`}
          >
            <div
              onClick={() => setOpen(false)}
              className={`absolute inset-0 bg-foreground/50 transition-opacity duration-300 motion-reduce:transition-none ${
                open ? "opacity-100" : "opacity-0"
              }`}
            />
            <div
              className={`absolute right-0 top-0 flex h-full w-full max-w-sm flex-col bg-surface shadow-xl transition-transform duration-300 ease-out motion-reduce:transition-none ${
                open ? "translate-x-0" : "translate-x-full"
              }`}
            >
              <div className="flex items-center justify-between border-b border-border px-5 py-4">
                <h2 className="font-display text-lg font-bold text-foreground">
                  Your Cart
                </h2>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close cart"
                  className="flex h-8 w-8 items-center justify-center rounded-full text-foreground hover:bg-surface-muted"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="h-5 w-5"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M6 6l12 12M18 6L6 18"
                      stroke="currentColor"
                      strokeWidth={2}
                      strokeLinecap="round"
                    />
                  </svg>
                </button>
              </div>

              {items.length === 0 ? (
                <div className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
                  <p className="text-muted-foreground">Your cart is empty.</p>
                  <Link
                    href="/products"
                    onClick={() => setOpen(false)}
                    className="rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
                  >
                    Browse products
                  </Link>
                </div>
              ) : (
                <>
                  <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-5">
                    {items.map((item) => (
                      <CartLineItem
                        key={cartItemKey(item.slug, item.variantId)}
                        item={item}
                        onNavigate={() => setOpen(false)}
                      />
                    ))}
                  </div>
                  <div className="border-t border-border p-5">
                    <div className="mb-4 flex items-center justify-between">
                      <p className="font-semibold text-foreground">Subtotal</p>
                      <p className="font-semibold text-primary">
                        {formatMoney(total, currency)}
                      </p>
                    </div>
                    <div className="flex justify-center">
                      <Link
                        href="/checkout"
                        onClick={() => setOpen(false)}
                        className="rounded-full bg-primary px-8 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
                      >
                        Checkout
                      </Link>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
