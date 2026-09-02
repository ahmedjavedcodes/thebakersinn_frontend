import type { Money } from "@/types/api";

/** Formats a decimal-string price for display. Never use this result in arithmetic. */
export function formatMoney(amount: Money, currency = "PKR"): string {
  const value = Number(amount);
  const formatted = new Intl.NumberFormat("en-PK", {
    minimumFractionDigits: value % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(value);
  return currency === "PKR" ? `Rs ${formatted}` : `${formatted} ${currency}`;
}
