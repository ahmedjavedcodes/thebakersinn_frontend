import type { Money } from "@/types/api";
import { formatMoney } from "@/lib/format";
import { WHATSAPP_NUMBER } from "@/lib/site-content";

export interface CartItem {
  slug: string;
  name: string;
  image: string | null;
  variantId: number | null;
  variantLabel: string | null;
  unitPrice: Money;
  currency: string;
  quantity: number;
}

/** Identifies a line item — the same product with a different variant is a separate line. */
export function cartItemKey(slug: string, variantId: number | null): string {
  return `${slug}::${variantId ?? "base"}`;
}

// Money is a decimal string (CLAUDE.md §4) — arithmetic is done in integer
// cents rather than via Number/parseFloat, to avoid float rounding errors.
function toCents(amount: Money): number {
  const [whole, fraction = ""] = amount.split(".");
  const cents = `${fraction}00`.slice(0, 2);
  return Number(whole) * 100 + Number(cents);
}

function fromCents(cents: number): Money {
  const sign = cents < 0 ? "-" : "";
  const abs = Math.abs(cents);
  return `${sign}${Math.floor(abs / 100)}.${String(abs % 100).padStart(2, "0")}`;
}

export function cartLineTotal(item: CartItem): Money {
  return fromCents(toCents(item.unitPrice) * item.quantity);
}

export function cartTotal(items: CartItem[]): Money {
  const totalCents = items.reduce(
    (sum, item) => sum + toCents(item.unitPrice) * item.quantity,
    0,
  );
  return fromCents(totalCents);
}

export function cartItemCount(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

export interface CustomerDetails {
  name: string;
  phone: string;
  address: string;
}

/** Plain-text itemized order, with the customer's details up top — used for both the WhatsApp message and the invoice image's fallback text. */
export function buildOrderMessage(items: CartItem[], customer: CustomerDetails): string {
  const currency = items[0]?.currency ?? "PKR";
  const lines = items.map((item, i) => {
    const variant = item.variantLabel ? ` (${item.variantLabel})` : "";
    return `${i + 1}. ${item.name}${variant} x${item.quantity} — ${formatMoney(
      cartLineTotal(item),
      item.currency,
    )}`;
  });

  const details = [`Name: ${customer.name}`, `Phone: ${customer.phone}`];
  if (customer.address.trim()) {
    details.push(`Address: ${customer.address.trim()}`);
  }

  return [
    "Hi! I'd like to place an order from The Bakers Inn:",
    "",
    ...details,
    "",
    ...lines,
    "",
    `Total: ${formatMoney(cartTotal(items), currency)}`,
  ].join("\n");
}

/** wa.me link pre-filled with the customer's details and an itemized invoice, routed to the order-taking number. */
export function whatsappOrderUrl(items: CartItem[], customer: CustomerDetails): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    buildOrderMessage(items, customer),
  )}`;
}
