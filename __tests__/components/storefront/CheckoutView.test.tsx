import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CheckoutView } from "@/components/storefront/CheckoutView";
import * as invoice from "@/lib/invoice";
import type { CartItem } from "@/lib/cart";
import { renderWithProviders as render } from "../../test-utils/render";

const CART_KEY = "thebakersinn:cart";

const items: CartItem[] = [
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
  {
    slug: "butter-cookies",
    name: "Butter Cookies",
    image: null,
    variantId: null,
    variantLabel: null,
    unitPrice: "850.00",
    currency: "PKR",
    quantity: 1,
  },
];

const fakeBlob = new Blob(["fake-png"], { type: "image/png" });

async function generateInvoice(user: ReturnType<typeof userEvent.setup>) {
  await screen.findByText("Chocolate Fudge Cake");
  await user.type(screen.getByLabelText("Full name"), "Ayesha Khan");
  await user.type(screen.getByLabelText("WhatsApp / phone number"), "0300 1234567");
  await user.click(screen.getByRole("button", { name: "Generate Invoice" }));
  await screen.findByRole("button", { name: "Open WhatsApp Chat" });
}

beforeEach(() => {
  vi.spyOn(invoice, "renderInvoiceImage").mockResolvedValue(fakeBlob);
  vi.spyOn(window, "open").mockImplementation(() => null);
  URL.createObjectURL = vi.fn(() => "blob:mock-url");
  URL.revokeObjectURL = vi.fn();
});

afterEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});

describe("CheckoutView", () => {
  it("prompts to shop when the cart is empty", async () => {
    render(<CheckoutView />);
    expect(await screen.findByText(/Your cart is empty/)).toBeInTheDocument();
  });

  it("lists every item with its price and the grand total", async () => {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
    render(<CheckoutView />);

    expect(await screen.findByText("Chocolate Fudge Cake")).toBeInTheDocument();
    expect(screen.getByText("Butter Cookies")).toBeInTheDocument();
    expect(screen.getByText("Rs 4,900")).toBeInTheDocument(); // cake line total
    expect(screen.getByText("Rs 5,750")).toBeInTheDocument(); // grand total
  });

  it("requires a name and phone before generating the invoice", async () => {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
    const user = userEvent.setup();
    render(<CheckoutView />);

    await screen.findByText("Chocolate Fudge Cake");
    await user.click(screen.getByRole("button", { name: "Generate Invoice" }));

    expect(screen.getByText("Name is required.")).toBeInTheDocument();
    expect(screen.getByText("Phone number is required.")).toBeInTheDocument();
    expect(invoice.renderInvoiceImage).not.toHaveBeenCalled();
  });

  it("generates the invoice and reveals the view/download/WhatsApp actions", async () => {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
    const user = userEvent.setup();
    render(<CheckoutView />);

    await generateInvoice(user);

    expect(invoice.renderInvoiceImage).toHaveBeenCalledWith(
      items,
      expect.objectContaining({ name: "Ayesha Khan", phone: "0300 1234567" }),
    );
    expect(screen.getByText("Your invoice is ready")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "View Invoice" })).toHaveAttribute(
      "href",
      "blob:mock-url",
    );
    expect(screen.getByRole("button", { name: "Download Invoice" })).toBeInTheDocument();
  });

  it("downloads the invoice image when Download Invoice is clicked", async () => {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
    const user = userEvent.setup();
    render(<CheckoutView />);

    await generateInvoice(user);
    await user.click(screen.getByRole("button", { name: "Download Invoice" }));

    expect(clickSpy).toHaveBeenCalled();
    expect(URL.createObjectURL).toHaveBeenCalledWith(fakeBlob);
  });

  it("opens WhatsApp with the customer's order pre-filled when Open WhatsApp Chat is clicked", async () => {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
    const user = userEvent.setup();
    render(<CheckoutView />);

    await generateInvoice(user);
    await user.click(screen.getByRole("button", { name: "Open WhatsApp Chat" }));

    expect(window.open).toHaveBeenCalledWith(
      expect.stringContaining("https://wa.me/923054593138?text="),
      "_blank",
      "noopener,noreferrer",
    );
    const url = vi.mocked(window.open).mock.calls[0][0] as string;
    const message = decodeURIComponent(url.split("?text=")[1]);
    expect(message).toContain("Name: Ayesha Khan");
    expect(message).toContain("Chocolate Fudge Cake");

    expect(
      await screen.findByText(/attach the invoice you downloaded above/),
    ).toBeInTheDocument();
  });
});
