"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { cartItemKey, type CartItem } from "@/lib/cart";

const STORAGE_KEY = "thebakersinn:cart";

interface CartContextValue {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  updateQuantity: (slug: string, variantId: number | null, quantity: number) => void;
  removeItem: (slug: string, variantId: number | null) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

function readStoredCart(): CartItem[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function persist(items: CartItem[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

export function CartProvider({ children }: { children: ReactNode }) {
  // No customer login (CLAUDE.md §7), so the cart lives in localStorage,
  // per browser, the same way favourites do.
  const [items, setItems] = useState<CartItem[]>([]);

  useEffect(() => {
    setItems(readStoredCart());
  }, []);

  const addItem = useCallback((newItem: CartItem) => {
    setItems((prev) => {
      const key = cartItemKey(newItem.slug, newItem.variantId);
      const existing = prev.find((i) => cartItemKey(i.slug, i.variantId) === key);
      const next = existing
        ? prev.map((i) =>
            cartItemKey(i.slug, i.variantId) === key
              ? { ...i, quantity: i.quantity + newItem.quantity }
              : i,
          )
        : [...prev, newItem];
      persist(next);
      return next;
    });
  }, []);

  const updateQuantity = useCallback(
    (slug: string, variantId: number | null, quantity: number) => {
      setItems((prev) => {
        const key = cartItemKey(slug, variantId);
        const next =
          quantity <= 0
            ? prev.filter((i) => cartItemKey(i.slug, i.variantId) !== key)
            : prev.map((i) =>
                cartItemKey(i.slug, i.variantId) === key ? { ...i, quantity } : i,
              );
        persist(next);
        return next;
      });
    },
    [],
  );

  const removeItem = useCallback((slug: string, variantId: number | null) => {
    setItems((prev) => {
      const key = cartItemKey(slug, variantId);
      const next = prev.filter((i) => cartItemKey(i.slug, i.variantId) !== key);
      persist(next);
      return next;
    });
  }, []);

  const clearCart = useCallback(() => {
    persist([]);
    setItems([]);
  }, []);

  const value = useMemo<CartContextValue>(
    () => ({ items, addItem, updateQuantity, removeItem, clearCart }),
    [items, addItem, updateQuantity, removeItem, clearCart],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return ctx;
}
