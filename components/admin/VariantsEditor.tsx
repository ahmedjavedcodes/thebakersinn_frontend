"use client";

import type { ProductVariantInput } from "@/types/admin";

export function VariantsEditor({
  variants,
  onChange,
}: {
  variants: ProductVariantInput[];
  onChange: (variants: ProductVariantInput[]) => void;
}) {
  function update(index: number, patch: Partial<ProductVariantInput>) {
    onChange(variants.map((v, i) => (i === index ? { ...v, ...patch } : v)));
  }

  function add() {
    onChange([
      ...variants,
      { label: "", price: "0.00", display_order: variants.length, is_available: true },
    ]);
  }

  function remove(index: number) {
    onChange(
      variants
        .filter((_, i) => i !== index)
        .map((v, i) => ({ ...v, display_order: i })),
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {variants.map((v, index) => (
        <div key={index} className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            placeholder="Label, e.g. 2 lb"
            value={v.label}
            onChange={(e) => update(index, { label: e.target.value })}
            className="flex-1 rounded border border-border bg-background px-2 py-1.5 text-sm"
          />
          <input
            type="text"
            inputMode="decimal"
            placeholder="Price"
            value={String(v.price)}
            onChange={(e) => update(index, { price: e.target.value })}
            className="w-28 rounded border border-border bg-background px-2 py-1.5 text-sm"
          />
          <label className="flex items-center gap-1 text-xs text-muted-foreground">
            <input
              type="checkbox"
              checked={v.is_available ?? true}
              onChange={(e) => update(index, { is_available: e.target.checked })}
            />
            Available
          </label>
          <button
            type="button"
            onClick={() => remove(index)}
            className="text-xs font-medium text-danger"
          >
            Remove
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={add}
        className="w-fit text-xs font-medium text-primary hover:underline"
      >
        + Add size variant
      </button>
    </div>
  );
}
