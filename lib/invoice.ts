import { cartLineTotal, cartTotal, type CartItem, type CustomerDetails } from "@/lib/cart";
import { formatMoney } from "@/lib/format";

// Mirrors the CSS custom properties in app/globals.css so the invoice reads
// as part of the site rather than a generic export.
const COLORS = {
  background: "#fffaf3",
  foreground: "#3a2416",
  surfaceMuted: "#fdf1e2",
  border: "#eddfc9",
  primary: "#b5651d",
  primaryForeground: "#fffaf3",
  accent: "#c9862f",
  mutedForeground: "#7a6650",
};

const FONT_STACK = "system-ui, -apple-system, Segoe UI, Roboto, sans-serif";
const WIDTH = 720;
const PADDING = 40;
const SCALE = 2; // render at 2x for a crisp PNG

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (current && ctx.measureText(candidate).width > maxWidth) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);
  return lines;
}

/** Renders an itemized order invoice as a PNG blob, styled to match the storefront theme. */
export async function renderInvoiceImage(
  items: CartItem[],
  customer: CustomerDetails,
): Promise<Blob> {
  const measureCtx = document.createElement("canvas").getContext("2d");
  if (!measureCtx) throw new Error("Canvas is not supported in this browser.");
  measureCtx.font = `14px ${FONT_STACK}`;
  const addressLines = customer.address.trim()
    ? wrapText(measureCtx, customer.address.trim(), WIDTH - PADDING * 2 - 80)
    : [];

  const headerHeight = 116;
  const customerBlockHeight = 66 + addressLines.length * 18;
  const tableHeaderHeight = 36;
  const rowHeight = 54;
  const totalRowHeight = 56;
  const footerHeight = 64;

  const height =
    headerHeight +
    24 +
    customerBlockHeight +
    20 +
    tableHeaderHeight +
    items.length * rowHeight +
    totalRowHeight +
    footerHeight +
    PADDING;

  const canvas = document.createElement("canvas");
  canvas.width = WIDTH * SCALE;
  canvas.height = height * SCALE;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not supported in this browser.");
  ctx.scale(SCALE, SCALE);
  ctx.textBaseline = "alphabetic";

  ctx.fillStyle = COLORS.background;
  ctx.fillRect(0, 0, WIDTH, height);

  // Header band
  ctx.fillStyle = COLORS.primary;
  ctx.fillRect(0, 0, WIDTH, headerHeight);
  ctx.fillStyle = COLORS.primaryForeground;
  ctx.textAlign = "left";
  ctx.font = `bold 28px ${FONT_STACK}`;
  ctx.fillText("The Bakers Inn", PADDING, 50);
  ctx.font = `14px ${FONT_STACK}`;
  ctx.fillText("Faisalabad · Est. 1987", PADDING, 74);

  ctx.textAlign = "right";
  ctx.font = `bold 20px ${FONT_STACK}`;
  ctx.fillText("INVOICE", WIDTH - PADDING, 50);
  ctx.font = `13px ${FONT_STACK}`;
  const dateLabel = new Date().toLocaleDateString("en-PK", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
  ctx.fillText(dateLabel, WIDTH - PADDING, 74);

  // Customer block
  let y = headerHeight + 36;
  ctx.textAlign = "left";
  ctx.fillStyle = COLORS.mutedForeground;
  ctx.font = `bold 11px ${FONT_STACK}`;
  ctx.fillText("BILL TO", PADDING, y);
  y += 22;
  ctx.fillStyle = COLORS.foreground;
  ctx.font = `bold 16px ${FONT_STACK}`;
  ctx.fillText(customer.name, PADDING, y);
  y += 20;
  ctx.fillStyle = COLORS.mutedForeground;
  ctx.font = `14px ${FONT_STACK}`;
  ctx.fillText(customer.phone, PADDING, y);
  for (const line of addressLines) {
    y += 18;
    ctx.fillText(line, PADDING, y);
  }

  // Items table
  y = headerHeight + 24 + customerBlockHeight + 20;
  ctx.fillStyle = COLORS.surfaceMuted;
  ctx.fillRect(PADDING, y, WIDTH - PADDING * 2, tableHeaderHeight);
  ctx.fillStyle = COLORS.mutedForeground;
  ctx.font = `bold 11px ${FONT_STACK}`;
  const colItem = PADDING + 16;
  const colQty = WIDTH - PADDING - 220;
  const colPrice = WIDTH - PADDING - 140;
  const colTotal = WIDTH - PADDING - 16;
  ctx.textAlign = "left";
  ctx.fillText("ITEM", colItem, y + 22);
  ctx.textAlign = "center";
  ctx.fillText("QTY", colQty, y + 22);
  ctx.textAlign = "right";
  ctx.fillText("PRICE", colPrice, y + 22);
  ctx.fillText("TOTAL", colTotal, y + 22);

  y += tableHeaderHeight;
  for (const item of items) {
    ctx.strokeStyle = COLORS.border;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(PADDING, y);
    ctx.lineTo(WIDTH - PADDING, y);
    ctx.stroke();

    const rowTop = y;
    ctx.textAlign = "left";
    ctx.fillStyle = COLORS.foreground;
    ctx.font = `bold 14px ${FONT_STACK}`;
    ctx.fillText(item.name, colItem, rowTop + 22);
    if (item.variantLabel) {
      ctx.fillStyle = COLORS.mutedForeground;
      ctx.font = `12px ${FONT_STACK}`;
      ctx.fillText(item.variantLabel, colItem, rowTop + 40);
    }

    ctx.fillStyle = COLORS.foreground;
    ctx.font = `14px ${FONT_STACK}`;
    ctx.textAlign = "center";
    ctx.fillText(String(item.quantity), colQty, rowTop + 32);
    ctx.textAlign = "right";
    ctx.fillText(formatMoney(item.unitPrice, item.currency), colPrice, rowTop + 32);
    ctx.font = `bold 14px ${FONT_STACK}`;
    ctx.fillText(formatMoney(cartLineTotal(item), item.currency), colTotal, rowTop + 32);

    y += rowHeight;
  }

  ctx.strokeStyle = COLORS.border;
  ctx.beginPath();
  ctx.moveTo(PADDING, y);
  ctx.lineTo(WIDTH - PADDING, y);
  ctx.stroke();

  // Total row
  const currency = items[0]?.currency ?? "PKR";
  ctx.fillStyle = COLORS.surfaceMuted;
  ctx.fillRect(PADDING, y, WIDTH - PADDING * 2, totalRowHeight);
  ctx.textAlign = "right";
  ctx.fillStyle = COLORS.foreground;
  ctx.font = `bold 15px ${FONT_STACK}`;
  ctx.fillText("Total", colPrice, y + 34);
  ctx.fillStyle = COLORS.accent;
  ctx.font = `bold 20px ${FONT_STACK}`;
  ctx.fillText(formatMoney(cartTotal(items), currency), colTotal, y + 36);
  y += totalRowHeight;

  // Footer
  ctx.textAlign = "center";
  ctx.fillStyle = COLORS.mutedForeground;
  ctx.font = `13px ${FONT_STACK}`;
  ctx.fillText("Thank you for ordering from The Bakers Inn!", WIDTH / 2, y + 30);
  ctx.font = `12px ${FONT_STACK}`;
  ctx.fillText("We'll confirm availability and delivery on WhatsApp.", WIDTH / 2, y + 48);

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Could not render the invoice image."));
    }, "image/png");
  });
}
