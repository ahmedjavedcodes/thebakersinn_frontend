"use client";

import { useState } from "react";
import Image from "next/image";
import type { CategoryRead, ProductDetail, ProductRead } from "@/types/api";
import { ApiError, getProduct, listProducts } from "@/lib/api";
import {
  createProduct,
  deleteProduct,
  setProductAvailability,
  updateProduct,
} from "@/lib/admin-api";
import {
  ProductForm,
  type ProductFormValues,
} from "@/components/admin/ProductForm";
import { formatMoney } from "@/lib/format";

function errorMessage(err: unknown, fallback: string): string {
  if (err instanceof ApiError && typeof err.detail === "string")
    return err.detail;
  return fallback;
}

function toPayload(values: ProductFormValues) {
  return {
    name: values.name,
    category_id: values.category_id,
    description: values.description || null,
    base_price: values.is_custom_order ? null : values.base_price,
    is_available: values.is_available,
    is_featured: values.is_featured,
    is_custom_order: values.is_custom_order,
    display_order: values.display_order,
    images: values.images,
    variants: values.variants,
  };
}

export function ProductManager({
  categories,
  initialProducts,
}: {
  categories: CategoryRead[];
  initialProducts: ProductRead[];
}) {
  const [products, setProducts] = useState(initialProducts);
  const [categoryFilter, setCategoryFilter] = useState<string>("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [listError, setListError] = useState<string | null>(null);

  const [creating, setCreating] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProductDetail | null>(
    null,
  );
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [rowBusyId, setRowBusyId] = useState<number | null>(null);

  async function refresh(overrides?: { category?: string; search?: string }) {
    setLoading(true);
    setListError(null);
    try {
      const result = await listProducts({
        category_slug: (overrides?.category ?? categoryFilter) || undefined,
        search: (overrides?.search ?? search) || undefined,
        size: 100,
      });
      setProducts(result.items);
    } catch (err) {
      setListError(errorMessage(err, "Could not load products."));
    } finally {
      setLoading(false);
    }
  }

  async function handleEdit(product: ProductRead) {
    setFormError(null);
    try {
      const detail = await getProduct(product.slug);
      setCreating(false);
      setEditingProduct(detail);
    } catch (err) {
      setListError(errorMessage(err, "Could not load product details."));
    }
  }

  async function handleCreateSubmit(values: ProductFormValues) {
    setFormSubmitting(true);
    setFormError(null);
    try {
      await createProduct(toPayload(values));
      setCreating(false);
      // Re-query rather than splicing the new product into local state — it
      // may not match the currently active category/search filter.
      await refresh();
    } catch (err) {
      setFormError(errorMessage(err, "Could not create product."));
    } finally {
      setFormSubmitting(false);
    }
  }

  async function handleEditSubmit(values: ProductFormValues) {
    if (!editingProduct) return;
    setFormSubmitting(true);
    setFormError(null);
    try {
      await updateProduct(editingProduct.id, toPayload(values));
      setEditingProduct(null);
      // The edit may have moved the product out of the active category
      // filter (or changed its name out of an active search) — re-query
      // instead of patching it in place.
      await refresh();
    } catch (err) {
      setFormError(errorMessage(err, "Could not save changes."));
    } finally {
      setFormSubmitting(false);
    }
  }

  async function handleToggleAvailability(product: ProductRead) {
    setRowBusyId(product.id);
    setListError(null);
    try {
      await setProductAvailability(product.id, !product.is_available);
      // Marking a product unavailable makes it drop out of this list
      // entirely (the public listing endpoint never returns it) — re-query
      // instead of patching it in place so that's reflected immediately.
      await refresh();
    } catch (err) {
      setListError(errorMessage(err, "Could not update availability."));
    } finally {
      setRowBusyId(null);
    }
  }

  async function handleDelete(product: ProductRead) {
    if (!confirm(`Delete "${product.name}"? This cannot be undone.`)) return;
    setRowBusyId(product.id);
    setListError(null);
    try {
      await deleteProduct(product.id);
      setProducts((prev) => prev.filter((p) => p.id !== product.id));
    } catch (err) {
      setListError(errorMessage(err, "Could not delete product."));
    } finally {
      setRowBusyId(null);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          refresh();
        }}
        className="flex flex-wrap items-end gap-3"
      >
        <label className="flex flex-col gap-1 text-sm">
          Category
          <select
            value={categoryFilter}
            onChange={(e) => {
              const value = e.target.value;
              setCategoryFilter(value);
              refresh({ category: value });
            }}
            className="rounded border border-border bg-background px-3 py-2"
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Search
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Product name…"
            className="rounded border border-border bg-background px-3 py-2"
          />
        </label>
        <button
          type="submit"
          disabled={loading}
          className="rounded-full border border-border px-4 py-2 text-sm font-medium hover:border-primary hover:text-primary"
        >
          {loading ? "Filtering…" : "Apply filters"}
        </button>
        <button
          type="button"
          onClick={() => {
            setEditingProduct(null);
            setCreating(true);
            setFormError(null);
          }}
          className="ml-auto rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
        >
          + Add product
        </button>
      </form>

      {listError && <p className="text-sm text-danger">{listError}</p>}

      <p className="text-xs text-muted-foreground">
        Only available products can appear here — the storefront API
        doesn&apos;t expose out-of-stock items in listings, so a product you
        mark unavailable will disappear from this list until it&apos;s toggled
        back on.
      </p>

      {creating && (
        <ProductForm
          categories={categories}
          defaultCategoryId={
            categories.find((c) => c.slug === categoryFilter)?.id ??
            categories[0]?.id
          }
          onSubmit={handleCreateSubmit}
          onCancel={() => setCreating(false)}
          submitting={formSubmitting}
          error={formError}
        />
      )}

      {editingProduct && (
        <ProductForm
          categories={categories}
          editing={editingProduct}
          onSubmit={handleEditSubmit}
          onCancel={() => setEditingProduct(null)}
          submitting={formSubmitting}
          error={formError}
        />
      )}

      <div className="flex flex-col gap-2">
        {products.length === 0 && (
          <p className="text-sm text-muted-foreground">No products found.</p>
        )}
        {products.map((product) => {
          const cover =
            product.images.find((i) => i.is_cover) ?? product.images[0];
          const busy = rowBusyId === product.id;
          return (
            <div
              key={product.id}
              className="flex items-center gap-4 rounded-xl border border-border bg-surface p-3"
            >
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-surface-muted">
                {cover && (
                  <Image
                    src={cover.url}
                    alt=""
                    fill
                    sizes="56px"
                    className="object-cover"
                  />
                )}
              </div>
              <div className="flex-1">
                <p className="font-semibold text-foreground">{product.name}</p>
                <p className="text-xs text-muted-foreground">
                  {product.is_custom_order
                    ? "Custom pricing"
                    : product.base_price
                      ? formatMoney(product.base_price, product.currency)
                      : "—"}
                  {product.is_featured && " · Featured"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleToggleAvailability(product)}
                disabled={busy}
                className={`rounded-full px-3 py-1 text-xs font-medium ${
                  product.is_available
                    ? "bg-primary/10 text-primary"
                    : "bg-foreground/10 text-muted-foreground"
                }`}
              >
                {product.is_available ? "In stock" : "Out of stock"}
              </button>
              <button
                type="button"
                onClick={() => handleEdit(product)}
                disabled={busy}
                className="rounded-full border border-border px-4 py-1.5 text-sm font-medium hover:border-primary hover:text-primary"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(product)}
                disabled={busy}
                className="rounded-full border border-danger px-4 py-1.5 text-sm font-medium text-danger hover:bg-danger/10"
              >
                Delete
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
