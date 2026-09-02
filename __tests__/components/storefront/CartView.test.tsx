import { afterEach, describe, expect, it } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CartView } from "@/components/storefront/CartView";
import type { CartItem } from "@/lib/cart";
import { renderWithProviders as render } from "../../test-utils/render";

const STORAGE_KEY = "thebakersinn:cart";

function seedCart(items: CartItem[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

const item: CartItem = {
  slug: "chocolate-fudge-cake",
  name: "Chocolate Fudge Cake",
  image: "/static/uploads/cake.jpg",
  variantId: 2,
  variantLabel: "2 lb",
  unitPrice: "2450.00",
  currency: "PKR",
  quantity: 2,
};

afterEach(() => {
  localStorage.clear();
});

describe("CartView", () => {
  it("shows an empty state with no items saved", async () => {
    render(<CartView />);
    expect(await screen.findByText("Your cart is empty.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Browse products" })).toHaveAttribute(
      "href",
      "/products",
    );
  });

  it("lists saved items with their price, variant, and subtotal", async () => {
    seedCart([item]);
    render(<CartView />);

    expect(await screen.findByText("Chocolate Fudge Cake")).toBeInTheDocument();
    expect(screen.getByText("2 lb")).toBeInTheDocument();
    expect(screen.getByText("Rs 2,450")).toBeInTheDocument();
    expect(screen.getByText("Rs 4,900")).toBeInTheDocument(); // subtotal, qty 2
  });

  it("increases quantity and persists it", async () => {
    seedCart([item]);
    const user = userEvent.setup();
    render(<CartView />);

    await screen.findByText("Chocolate Fudge Cake");
    await user.click(
      screen.getByRole("button", { name: "Increase quantity of Chocolate Fudge Cake" }),
    );

    await waitFor(() => {
      const [stored] = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
      expect(stored.quantity).toBe(3);
    });
  });

  it("removes an item from the cart and storage", async () => {
    seedCart([item]);
    const user = userEvent.setup();
    render(<CartView />);

    await screen.findByText("Chocolate Fudge Cake");
    await user.click(screen.getByRole("button", { name: "Remove" }));

    expect(await screen.findByText("Your cart is empty.")).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]")).toEqual([]);
  });
});
