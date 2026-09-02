"use client";

import type { CategoryRead, ProductRead } from "@/types/api";
import type {
  CategoryCreateInput,
  CategoryReorderItem,
  CategoryUpdateInput,
  ProductCreateInput,
  ProductUpdateInput,
} from "@/types/admin";
import { ApiError } from "@/lib/api";

async function parseErrorBody(res: Response): Promise<unknown> {
  try {
    const body = await res.json();
    return body?.detail ?? body;
  } catch {
    return res.statusText;
  }
}

/** Calls our own /api/admin proxy (never the backend directly) so the httpOnly auth cookies are sent and refreshed automatically. */
async function adminFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`/api/admin${path}`, {
    ...init,
    headers: {
      Accept: "application/json",
      ...init?.headers,
    },
  });

  if (!res.ok) {
    throw new ApiError(res.status, await parseErrorBody(res));
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return res.json() as Promise<T>;
}

function jsonInit(method: string, body: unknown): RequestInit {
  return {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  };
}

export function createCategory(input: CategoryCreateInput): Promise<CategoryRead> {
  return adminFetch<CategoryRead>("/categories", jsonInit("POST", input));
}

export function updateCategory(
  id: number,
  input: CategoryUpdateInput,
): Promise<CategoryRead> {
  return adminFetch<CategoryRead>(`/categories/${id}`, jsonInit("PATCH", input));
}

export function deleteCategory(id: number): Promise<void> {
  return adminFetch<void>(`/categories/${id}`, { method: "DELETE" });
}

export function reorderCategories(items: CategoryReorderItem[]): Promise<void> {
  return adminFetch<void>(
    "/categories/reorder",
    jsonInit("PATCH", { items }),
  );
}

export function createProduct(input: ProductCreateInput): Promise<ProductRead> {
  return adminFetch<ProductRead>("/products", jsonInit("POST", input));
}

export function updateProduct(
  id: number,
  input: ProductUpdateInput,
): Promise<ProductRead> {
  return adminFetch<ProductRead>(`/products/${id}`, jsonInit("PATCH", input));
}

export function setProductAvailability(
  id: number,
  is_available: boolean,
): Promise<ProductRead> {
  return adminFetch<ProductRead>(
    `/products/${id}/availability`,
    jsonInit("PATCH", { is_available }),
  );
}

export function deleteProduct(id: number): Promise<void> {
  return adminFetch<void>(`/products/${id}`, { method: "DELETE" });
}

export async function uploadImage(file: File): Promise<{ url: string }> {
  const form = new FormData();
  form.append("file", file);
  const res = await fetch("/api/admin/uploads/image", {
    method: "POST",
    body: form,
  });
  if (!res.ok) {
    throw new ApiError(res.status, await parseErrorBody(res));
  }
  return res.json();
}
