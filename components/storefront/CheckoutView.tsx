"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  cartItemKey,
  cartLineTotal,
  cartTotal,
  whatsappOrderUrl,
  type CustomerDetails,
} from "@/lib/cart";
import { formatMoney } from "@/lib/format";
import { renderInvoiceImage } from "@/lib/invoice";
import { useCart } from "@/components/storefront/CartProvider";

const CUSTOMER_STORAGE_KEY = "thebakersinn:customer";
const EMPTY_CUSTOMER: CustomerDetails = { name: "", phone: "", address: "" };

function readStoredCustomer(): CustomerDetails {
  try {
    const parsed = JSON.parse(localStorage.getItem(CUSTOMER_STORAGE_KEY) ?? "{}");
    return {
      name: typeof parsed.name === "string" ? parsed.name : "",
      phone: typeof parsed.phone === "string" ? parsed.phone : "",
      address: typeof parsed.address === "string" ? parsed.address : "",
    };
  } catch {
    return EMPTY_CUSTOMER;
  }
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

interface InvoicePreview {
  blob: Blob;
  url: string;
}

export function CheckoutView() {
  const { items } = useCart();
  const [customer, setCustomer] = useState<CustomerDetails>(EMPTY_CUSTOMER);
  const [touched, setTouched] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [invoice, setInvoice] = useState<InvoicePreview | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setCustomer(readStoredCustomer());
  }, []);

  // Revoke the preview's object URL on unmount / regeneration so it doesn't leak.
  useEffect(() => {
    return () => {
      if (invoice) URL.revokeObjectURL(invoice.url);
    };
  }, [invoice]);

  function updateField<K extends keyof CustomerDetails>(key: K, value: CustomerDetails[K]) {
    setCustomer((prev) => {
      const next = { ...prev, [key]: value };
      localStorage.setItem(CUSTOMER_STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }

  const nameValid = customer.name.trim().length > 0;
  const phoneValid = customer.phone.trim().length > 0;

  async function handleGenerateInvoice() {
    setTouched(true);
    setError(null);
    setNotice(null);
    if (!nameValid || !phoneValid) return;

    setGenerating(true);
    try {
      const blob = await renderInvoiceImage(items, customer);
      const url = URL.createObjectURL(blob);
      setInvoice((prev) => {
        if (prev) URL.revokeObjectURL(prev.url);
        return { blob, url };
      });
    } catch {
      setError("Could not prepare your invoice. Please try again.");
    } finally {
      setGenerating(false);
    }
  }

  function handleDownloadInvoice() {
    if (!invoice) return;
    downloadBlob(invoice.blob, "bakers-inn-invoice.png");
  }

  function handleOpenWhatsApp() {
    setError(null);
    window.open(whatsappOrderUrl(items, customer), "_blank", "noopener,noreferrer");
    setNotice(
      "WhatsApp just opened with your order — attach the invoice you downloaded above and send.",
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10 text-center sm:px-6">
        <h1 className="font-display text-3xl font-bold text-foreground">Checkout</h1>
        <p className="mt-4 text-muted-foreground">
          Your cart is empty — add something tasty first.
        </p>
        <Link
          href="/products"
          className="mt-4 inline-block rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
        >
          Browse products
        </Link>
      </div>
    );
  }

  const total = cartTotal(items);
  const currency = items[0]?.currency ?? "PKR";

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-bold text-foreground">Checkout</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Add your details, review your order, then send it to us on WhatsApp to confirm.
      </p>

      <div className="mt-8 rounded-xl border border-border bg-surface p-4">
        <h2 className="text-lg font-semibold text-foreground">Your details</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          Included on your invoice and the WhatsApp order — not stored anywhere except this browser.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="flex flex-col gap-1 text-sm">
            Full name
            <input
              value={customer.name}
              onChange={(e) => updateField("name", e.target.value)}
              placeholder="Your name"
              className="rounded border border-border bg-background px-3 py-2"
            />
            {touched && !nameValid && (
              <span className="text-xs text-danger">Name is required.</span>
            )}
          </label>
          <label className="flex flex-col gap-1 text-sm">
            WhatsApp / phone number
            <input
              value={customer.phone}
              onChange={(e) => updateField("phone", e.target.value)}
              placeholder="03XX XXXXXXX"
              className="rounded border border-border bg-background px-3 py-2"
            />
            {touched && !phoneValid && (
              <span className="text-xs text-danger">Phone number is required.</span>
            )}
          </label>
        </div>
        <label className="mt-3 flex flex-col gap-1 text-sm">
          Delivery address / notes (optional)
          <textarea
            rows={2}
            value={customer.address}
            onChange={(e) => updateField("address", e.target.value)}
            placeholder="Where should we deliver this, or any notes for us"
            className="rounded border border-border bg-background px-3 py-2"
          />
        </label>
      </div>

      <div className="mt-8 overflow-x-auto rounded-xl border border-border">
        <table className="w-full min-w-[28rem] text-sm">
          <thead className="bg-surface-muted text-left text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-medium">Item</th>
              <th className="px-4 py-3 text-center font-medium">Qty</th>
              <th className="px-4 py-3 text-right font-medium">Price</th>
              <th className="px-4 py-3 text-right font-medium">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {items.map((item) => (
              <tr key={cartItemKey(item.slug, item.variantId)}>
                <td className="px-4 py-3">
                  <p className="font-medium text-foreground">{item.name}</p>
                  {item.variantLabel && (
                    <p className="text-xs text-muted-foreground">{item.variantLabel}</p>
                  )}
                </td>
                <td className="px-4 py-3 text-center">{item.quantity}</td>
                <td className="px-4 py-3 text-right">
                  {formatMoney(item.unitPrice, item.currency)}
                </td>
                <td className="px-4 py-3 text-right font-medium">
                  {formatMoney(cartLineTotal(item), item.currency)}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="bg-surface-muted">
              <td colSpan={3} className="px-4 py-3 text-right font-semibold text-foreground">
                Total
              </td>
              <td className="px-4 py-3 text-right font-semibold text-primary">
                {formatMoney(total, currency)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      {error && <p className="mt-4 text-sm text-danger">{error}</p>}
      {notice && <p className="mt-4 text-sm text-primary">{notice}</p>}

      {invoice && (
        <div className="mt-8 rounded-xl border border-border bg-surface p-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
            {/* eslint-disable-next-line @next/next/no-img-element -- blob: preview URL, next/image can't optimize it */}
            <img
              src={invoice.url}
              alt="Order invoice preview"
              className="w-full max-w-40 self-center rounded-lg border border-border sm:self-start"
            />
            <div className="flex-1">
              <h2 className="text-lg font-semibold text-foreground">Your invoice is ready</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Download the invoice, then tap &ldquo;Open WhatsApp Chat&rdquo; and send the
                downloaded invoice in the chat that opens.
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <a
                  href={invoice.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center rounded-full border border-border px-5 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-surface-muted"
                >
                  View Invoice
                </a>
                <button
                  type="button"
                  onClick={handleDownloadInvoice}
                  className="inline-flex items-center justify-center rounded-full border border-border px-5 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-surface-muted"
                >
                  Download Invoice
                </button>
                <button
                  type="button"
                  onClick={handleOpenWhatsApp}
                  className="inline-flex items-center justify-center rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
                >
                  Open WhatsApp Chat
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-between">
        <Link href="/cart" className="text-sm font-medium text-muted-foreground hover:text-primary">
          ← Back to cart
        </Link>
        <button
          type="button"
          onClick={handleGenerateInvoice}
          disabled={generating}
          className="inline-flex items-center justify-center rounded-full bg-primary px-8 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover disabled:opacity-50"
        >
          {generating ? "Preparing invoice…" : invoice ? "Regenerate Invoice" : "Generate Invoice"}
        </button>
      </div>
    </div>
  );
}
