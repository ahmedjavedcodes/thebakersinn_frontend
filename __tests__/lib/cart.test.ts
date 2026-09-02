import { describe, expect, it } from "vitest";
import {
  cartItemCount,
  cartItemKey,
  cartLineTotal,
  cartTotal,
  whatsappOrderUrl,
  type CartItem,
  type CustomerDetails,
} from "@/lib/cart";

const customer: CustomerDetails = { name: "Ayesha Khan", phone: "0300 1234567", address: "" };

function makeItem(overrides: Partial<CartItem> = {}): CartItem {
  return {
    slug: "chocolate-fudge-cake",
    name: "Chocolate Fudge Cake",
    image: "/static/uploads/cake.jpg",
    variantId: null,
    variantLabel: null,
    unitPrice: "2450.00",
    currency: "PKR",
    quantity: 1,
    ...overrides,
  };
}

describe("cartItemKey", () => {
  it("distinguishes the same product with different variants", () => {
    expect(cartItemKey("cake", 1)).not.toBe(cartItemKey("cake", 2));
    expect(cartItemKey("cake", null)).toBe(cartItemKey("cake", null));
  });
});

describe("cartLineTotal", () => {
  it("multiplies unit price by quantity without float rounding errors", () => {
    expect(cartLineTotal(makeItem({ unitPrice: "10.10", quantity: 3 }))).toBe("30.30");
  });
});

describe("cartTotal", () => {
  it("sums line totals across items", () => {
    const items = [
      makeItem({ unitPrice: "1450.00", quantity: 2 }),
      makeItem({ slug: "butter-cookies", unitPrice: "850.00", quantity: 1 }),
    ];
    expect(cartTotal(items)).toBe("3750.00");
  });

  it("returns 0.00 for an empty cart", () => {
    expect(cartTotal([])).toBe("0.00");
  });
});

describe("cartItemCount", () => {
  it("sums quantities across items", () => {
    const items = [makeItem({ quantity: 2 }), makeItem({ slug: "b", quantity: 3 })];
    expect(cartItemCount(items)).toBe(5);
  });
});

describe("whatsappOrderUrl", () => {
  it("routes to the order-taking number with the customer's details and an itemized, encoded invoice", () => {
    const items = [
      makeItem({ name: "Black Forest Cake", variantLabel: "2 lb", unitPrice: "2450.00", quantity: 1 }),
    ];
    const url = whatsappOrderUrl(items, customer);

    expect(url).toMatch(/^https:\/\/wa\.me\/923054593138\?text=/);
    const decoded = decodeURIComponent(url.split("?text=")[1]);
    expect(decoded).toContain("Name: Ayesha Khan");
    expect(decoded).toContain("Phone: 0300 1234567");
    expect(decoded).toContain("Black Forest Cake (2 lb) x1");
    expect(decoded).toContain("Rs 2,450");
    expect(decoded).toContain("Total: Rs 2,450");
  });

  it("includes the address only when one is given", () => {
    const items = [makeItem()];
    const withoutAddress = decodeURIComponent(
      whatsappOrderUrl(items, customer).split("?text=")[1],
    );
    expect(withoutAddress).not.toContain("Address:");

    const withAddress = decodeURIComponent(
      whatsappOrderUrl(items, { ...customer, address: "123 D-Ground, Faisalabad" }).split(
        "?text=",
      )[1],
    );
    expect(withAddress).toContain("Address: 123 D-Ground, Faisalabad");
  });
});
