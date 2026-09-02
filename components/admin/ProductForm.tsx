"use client";

import { useState } from "react";
import type { CategoryRead, ProductDetail, ProductImage } from "@/types/api";
import type { ProductVariantInput } from "@/types/admin";
import { ProductImagesEditor } from "@/components/admin/ProductImagesEditor";
import { VariantsEditor } from "@/components/admin/VariantsEditor";

export interface ProductFormValues {
  name: string;
  category_id: number;
  description: string;
  base_price: string;
  is_available: boolean;
  is_featured: boolean;
  is_custom_order: boolean;
  display_order: number;
  images: ProductImage[];
  variants: ProductVariantInput[];
}

function fromDetail(product: ProductDetail): ProductFormValues {
  return {
    name: product.name,
    category_id: product.category_id,
    description: product.description ?? "",
    base_price: product.base_price ?? "",
    is_available: product.is_available,
    is_featured: product.is_featured,
    is_custom_order: product.is_custom_order,
    display_order: product.display_order,
    images: product.images,
    variants: product.variants.map((v) => ({
      label: v.label,
      price: v.price,
      display_order: v.display_order,
      is_available: v.is_available,
    })),
  };
}

const emptyValues = (categoryId: number): ProductFormValues => ({
  name: "",
  category_id: categoryId,
  description: "",
  base_price: "",
  is_available: true,
  is_featured: false,
  is_custom_order: false,
  display_order: 0,
  images: [],
  variants: [],
});

export function ProductForm({
  categories,
  editing,
  defaultCategoryId,
  onSubmit,
  onCancel,
  submitting,
  error,
}: {
  categories: CategoryRead[];
  editing?: ProductDetail | null;
  defaultCategoryId?: number;
  onSubmit: (values: ProductFormValues) => void;
  onCancel: () => void;
  submitting: boolean;
  error: string | null;
}) {
  const [values, setValues] = useState<ProductFormValues>(() =>
    editing ? fromDetail(editing) : emptyValues(defaultCategoryId ?? categories[0]?.id ?? 0),
  );

  function set<K extends keyof ProductFormValues>(key: K, value: ProductFormValues[K]) {
    setValues((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <div className="rounded-xl border border-primary bg-surface p-4">
      {error && <p className="mb-3 text-sm text-danger">{error}</p>}

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-sm">
          Name
          <input
            value={values.name}
            onChange={(e) => set("name", e.target.value)}
            className="rounded border border-border bg-background px-3 py-2"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Category
          <select
            value={values.category_id}
            onChange={(e) => set("category_id", Number(e.target.value))}
            className="rounded border border-border bg-background px-3 py-2"
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="mt-3 flex flex-col gap-1 text-sm">
        Description
        <textarea
          rows={3}
          value={values.description}
          onChange={(e) => set("description", e.target.value)}
          className="rounded border border-border bg-background px-3 py-2"
        />
      </label>

      <div className="mt-3 flex flex-wrap items-center gap-4 text-sm">
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={values.is_custom_order}
            onChange={(e) => set("is_custom_order", e.target.checked)}
          />
          Custom order (no fixed price)
        </label>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={values.is_available}
            onChange={(e) => set("is_available", e.target.checked)}
          />
          Available
        </label>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={values.is_featured}
            onChange={(e) => set("is_featured", e.target.checked)}
          />
          Featured
        </label>
      </div>

      {!values.is_custom_order && (
        <label className="mt-3 flex max-w-xs flex-col gap-1 text-sm">
          Base price (PKR)
          <input
            type="text"
            inputMode="decimal"
            value={values.base_price}
            onChange={(e) => set("base_price", e.target.value)}
            placeholder="2450.00"
            className="rounded border border-border bg-background px-3 py-2"
          />
        </label>
      )}

      <div className="mt-4">
        <p className="mb-2 text-sm font-medium text-foreground">Size variants</p>
        <VariantsEditor
          variants={values.variants}
          onChange={(variants) => set("variants", variants)}
        />
      </div>

      <div className="mt-4">
        <p className="mb-2 text-sm font-medium text-foreground">Images</p>
        <ProductImagesEditor
          images={values.images}
          onChange={(images) => set("images", images)}
        />
      </div>

      <div className="mt-5 flex gap-2">
        <button
          type="button"
          disabled={submitting || !values.name || (!values.is_custom_order && !values.base_price)}
          onClick={() => onSubmit(values)}
          className="rounded-full bg-primary px-4 py-1.5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover disabled:opacity-50"
        >
          {submitting ? "Saving…" : editing ? "Save changes" : "Create product"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          disabled={submitting}
          className="rounded-full border border-border px-4 py-1.5 text-sm font-medium"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
