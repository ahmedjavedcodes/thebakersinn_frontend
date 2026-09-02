import { afterEach, describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { VariantPicker } from "@/components/storefront/VariantPicker";
import { makeVariant } from "../../test-utils/fixtures";
import { renderWithProviders as render } from "../../test-utils/render";

const baseProps = {
  productSlug: "chocolate-fudge-cake",
  productName: "Chocolate Fudge Cake",
  image: "/static/uploads/cake.jpg",
  currency: "PKR",
};

afterEach(() => {
  localStorage.clear();
});

describe("VariantPicker", () => {
  it("shows a WhatsApp enquiry CTA for a custom order and no price", () => {
    render(
      <VariantPicker
        {...baseProps}
        variants={[]}
        basePrice={null}
        isCustomOrder
        isAvailable
      />,
    );
    expect(screen.getByText("Custom pricing")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /enquire on whatsapp/i })).toHaveAttribute(
      "href",
      expect.stringContaining("wa.me"),
    );
  });

  it("shows the base price and an Add to Cart control when there are no variants", () => {
    render(
      <VariantPicker
        {...baseProps}
        variants={[]}
        basePrice="2450.00"
        isCustomOrder={false}
        isAvailable
      />,
    );
    expect(screen.getByText("Rs 2,450")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Add to Cart" })).toBeInTheDocument();
  });

  it("shows 'Price unavailable' when there are no variants and no base price", () => {
    render(
      <VariantPicker
        {...baseProps}
        variants={[]}
        basePrice={null}
        isCustomOrder={false}
        isAvailable
      />,
    );
    expect(screen.getByText("Price unavailable")).toBeInTheDocument();
  });

  it("hides Add to Cart when the product is unavailable", () => {
    render(
      <VariantPicker
        {...baseProps}
        variants={[]}
        basePrice="2450.00"
        isCustomOrder={false}
        isAvailable={false}
      />,
    );
    expect(screen.queryByRole("button", { name: "Add to Cart" })).not.toBeInTheDocument();
  });

  it("defaults to the first available variant's price and lists all variant labels", () => {
    const variants = [
      makeVariant({ id: 1, label: "1 lb", price: "1450.00", display_order: 0 }),
      makeVariant({ id: 2, label: "2 lb", price: "2450.00", display_order: 1 }),
    ];
    render(
      <VariantPicker {...baseProps} variants={variants} basePrice="1450.00" isCustomOrder={false} isAvailable />,
    );
    expect(screen.getByText("Rs 1,450")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "1 lb" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "2 lb" })).toBeInTheDocument();
  });

  it("skips an unavailable first variant when picking the default selection", () => {
    const variants = [
      makeVariant({ id: 1, label: "1 lb", price: "1450.00", display_order: 0, is_available: false }),
      makeVariant({ id: 2, label: "2 lb", price: "2450.00", display_order: 1, is_available: true }),
    ];
    render(
      <VariantPicker {...baseProps} variants={variants} basePrice="1450.00" isCustomOrder={false} isAvailable />,
    );
    expect(screen.getByText("Rs 2,450")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /1 lb/ })).toBeDisabled();
  });

  it("updates the displayed price when a different variant is selected", async () => {
    const user = userEvent.setup();
    const variants = [
      makeVariant({ id: 1, label: "1 lb", price: "1450.00", display_order: 0 }),
      makeVariant({ id: 2, label: "2 lb", price: "2450.00", display_order: 1 }),
    ];
    render(
      <VariantPicker {...baseProps} variants={variants} basePrice="1450.00" isCustomOrder={false} isAvailable />,
    );

    await user.click(screen.getByRole("button", { name: "2 lb" }));

    expect(screen.getByText("Rs 2,450")).toBeInTheDocument();
  });

  it("adds the selected variant and quantity to the cart", async () => {
    const user = userEvent.setup();
    const variants = [
      makeVariant({ id: 1, label: "1 lb", price: "1450.00", display_order: 0 }),
      makeVariant({ id: 2, label: "2 lb", price: "2450.00", display_order: 1 }),
    ];
    render(
      <VariantPicker {...baseProps} variants={variants} basePrice="1450.00" isCustomOrder={false} isAvailable />,
    );

    await user.click(screen.getByRole("button", { name: "2 lb" }));
    await user.click(screen.getByRole("button", { name: "Increase Chocolate Fudge Cake quantity" }));
    await user.click(screen.getByRole("button", { name: "Add to Cart" }));

    const stored = JSON.parse(localStorage.getItem("thebakersinn:cart") ?? "[]");
    expect(stored).toEqual([
      {
        slug: "chocolate-fudge-cake",
        name: "Chocolate Fudge Cake",
        image: "/static/uploads/cake.jpg",
        variantId: 2,
        variantLabel: "2 lb",
        unitPrice: "2450.00",
        currency: "PKR",
        quantity: 2,
      },
    ]);
    expect(await screen.findByRole("button", { name: "Added ✓" })).toBeInTheDocument();
  });
});
