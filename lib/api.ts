import type {
  CategoryRead,
  CategoryWithProducts,
  PaginatedProducts,
  ProductDetail,
} from "@/types/api";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";

export class ApiError extends Error {
  status: number;
  detail: unknown;

  constructor(status: number, detail: unknown) {
    super(typeof detail === "string" ? detail : `Request failed (${status})`);
    this.name = "ApiError";
    this.status = status;
    this.detail = detail;
  }
}

async function parseErrorBody(res: Response): Promise<unknown> {
  try {
    const body = await res.json();
    return body?.detail ?? body;
  } catch {
    return res.statusText;
  }
}

/** Direct-to-backend fetch for the public, unauthenticated endpoints. */
export async function apiFetch<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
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

export function getCategories(init?: RequestInit): Promise<CategoryRead[]> {
  return apiFetch<CategoryRead[]>("/api/v1/categories", init);
}

export function getCategory(slug: string, init?: RequestInit): Promise<CategoryRead> {
  return apiFetch<CategoryRead>(`/api/v1/categories/${encodeURIComponent(slug)}`, init);
}

export function getCategoriesWithProducts(
  init?: RequestInit,
): Promise<CategoryWithProducts[]> {
  return apiFetch<CategoryWithProducts[]>("/api/v1/categories/with-products", init);
}

export interface ListProductsParams {
  category_slug?: string;
  search?: string;
  is_featured?: boolean;
  min_price?: number | string;
  max_price?: number | string;
  sort?: "display_order" | "price" | "name" | "created_at";
  page?: number;
  size?: number;
}

export function listProducts(
  params: ListProductsParams = {},
  init?: RequestInit,
): Promise<PaginatedProducts> {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") {
      search.set(key, String(value));
    }
  }
  const qs = search.toString();
  return apiFetch<PaginatedProducts>(`/api/v1/products${qs ? `?${qs}` : ""}`, init);
}

export function getProduct(slug: string, init?: RequestInit): Promise<ProductDetail> {
  return apiFetch<ProductDetail>(`/api/v1/products/${encodeURIComponent(slug)}`, init);
}
