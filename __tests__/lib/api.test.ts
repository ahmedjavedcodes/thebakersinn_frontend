import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  API_BASE_URL,
  ApiError,
  getCategories,
  getCategoriesWithProducts,
  getCategory,
  getProduct,
  listProducts,
} from "@/lib/api";

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("lib/api", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("getCategories calls the public categories endpoint", async () => {
    const categories = [{ id: 1, name: "Cakes" }];
    vi.mocked(fetch).mockResolvedValueOnce(jsonResponse(categories));

    const result = await getCategories();

    expect(fetch).toHaveBeenCalledWith(
      `${API_BASE_URL}/api/v1/categories`,
      expect.objectContaining({ headers: expect.objectContaining({ Accept: "application/json" }) }),
    );
    expect(result).toEqual(categories);
  });

  it("getCategory encodes the slug in the path", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(jsonResponse({ id: 1 }));

    await getCategory("special cakes");

    expect(fetch).toHaveBeenCalledWith(
      `${API_BASE_URL}/api/v1/categories/special%20cakes`,
      expect.anything(),
    );
  });

  it("getCategoriesWithProducts calls the with-products endpoint", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(jsonResponse([]));

    await getCategoriesWithProducts();

    expect(fetch).toHaveBeenCalledWith(
      `${API_BASE_URL}/api/v1/categories/with-products`,
      expect.anything(),
    );
  });

  it("listProducts serializes only the provided query params", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(
      jsonResponse({ items: [], total: 0, page: 1, size: 20, pages: 0 }),
    );

    await listProducts({ category_slug: "cakes", search: "choco", page: 2 });

    const calledUrl = vi.mocked(fetch).mock.calls[0][0] as string;
    const url = new URL(calledUrl);
    expect(url.pathname).toBe("/api/v1/products");
    expect(url.searchParams.get("category_slug")).toBe("cakes");
    expect(url.searchParams.get("search")).toBe("choco");
    expect(url.searchParams.get("page")).toBe("2");
    expect(url.searchParams.has("is_featured")).toBe(false);
  });

  it("listProducts omits the query string entirely with no params", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(
      jsonResponse({ items: [], total: 0, page: 1, size: 20, pages: 0 }),
    );

    await listProducts();

    expect(fetch).toHaveBeenCalledWith(
      `${API_BASE_URL}/api/v1/products`,
      expect.anything(),
    );
  });

  it("getProduct fetches the product detail endpoint", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(jsonResponse({ id: 1, slug: "cake" }));

    await getProduct("cake");

    expect(fetch).toHaveBeenCalledWith(
      `${API_BASE_URL}/api/v1/products/cake`,
      expect.anything(),
    );
  });

  it("throws an ApiError carrying the status and parsed detail on a non-2xx response", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(
      jsonResponse({ detail: "Category not found" }, 404),
    );

    await expect(getCategory("missing")).rejects.toMatchObject({
      name: "ApiError",
      status: 404,
      detail: "Category not found",
    });
  });

  it("falls back to statusText when the error body isn't JSON", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(
      new Response("<html>Internal Server Error</html>", {
        status: 500,
        statusText: "Internal Server Error",
      }),
    );

    await expect(getCategories()).rejects.toMatchObject({
      status: 500,
      detail: "Internal Server Error",
    });
  });

  it("returns undefined for a 204 No Content response", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(new Response(null, { status: 204 }));

    const result = await getCategory("cakes");

    expect(result).toBeUndefined();
  });

  it("ApiError.message uses the string detail when available", () => {
    const err = new ApiError(404, "Not found");
    expect(err.message).toBe("Not found");
  });

  it("ApiError.message falls back to a generic message for non-string detail", () => {
    const err = new ApiError(422, [{ msg: "invalid" }]);
    expect(err.message).toBe("Request failed (422)");
  });
});
