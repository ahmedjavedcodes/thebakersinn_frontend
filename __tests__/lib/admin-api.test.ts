import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  createCategory,
  createProduct,
  deleteCategory,
  deleteProduct,
  reorderCategories,
  setProductAvailability,
  updateCategory,
  updateProduct,
  uploadImage,
} from "@/lib/admin-api";

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("lib/admin-api", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("createCategory POSTs to the categories proxy route with a JSON body", async () => {
    const created = { id: 1, name: "Cakes", slug: "cakes" };
    vi.mocked(fetch).mockResolvedValueOnce(jsonResponse(created, 201));

    const result = await createCategory({ name: "Cakes", icon_url: "/icon.png" });

    expect(fetch).toHaveBeenCalledWith(
      "/api/admin/categories",
      expect.objectContaining({
        method: "POST",
        headers: expect.objectContaining({ "Content-Type": "application/json" }),
        body: JSON.stringify({ name: "Cakes", icon_url: "/icon.png" }),
      }),
    );
    expect(result).toEqual(created);
  });

  it("updateCategory PATCHes the category by id", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(jsonResponse({ id: 5, name: "New name" }));

    await updateCategory(5, { name: "New name" });

    expect(fetch).toHaveBeenCalledWith(
      "/api/admin/categories/5",
      expect.objectContaining({ method: "PATCH" }),
    );
  });

  it("deleteCategory DELETEs the category and resolves on 204", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(new Response(null, { status: 204 }));

    await expect(deleteCategory(5)).resolves.toBeUndefined();
    expect(fetch).toHaveBeenCalledWith(
      "/api/admin/categories/5",
      expect.objectContaining({ method: "DELETE" }),
    );
  });

  it("deleteCategory surfaces the backend's 409 message on conflict", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(
      jsonResponse({ detail: "This category has 1 product(s); move or delete them first." }, 409),
    );

    await expect(deleteCategory(5)).rejects.toMatchObject({
      status: 409,
      detail: "This category has 1 product(s); move or delete them first.",
    });
  });

  it("reorderCategories PATCHes the reorder route with an items array", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(new Response(null, { status: 204 }));

    await reorderCategories([
      { id: 3, display_order: 0 },
      { id: 1, display_order: 1 },
    ]);

    expect(fetch).toHaveBeenCalledWith(
      "/api/admin/categories/reorder",
      expect.objectContaining({
        method: "PATCH",
        body: JSON.stringify({
          items: [
            { id: 3, display_order: 0 },
            { id: 1, display_order: 1 },
          ],
        }),
      }),
    );
  });

  it("createProduct POSTs to the products proxy route", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(jsonResponse({ id: 1 }, 201));

    await createProduct({ name: "Cake", category_id: 1 });

    expect(fetch).toHaveBeenCalledWith(
      "/api/admin/products",
      expect.objectContaining({ method: "POST" }),
    );
  });

  it("updateProduct PATCHes the product by id", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(jsonResponse({ id: 7 }));

    await updateProduct(7, { name: "Renamed" });

    expect(fetch).toHaveBeenCalledWith(
      "/api/admin/products/7",
      expect.objectContaining({ method: "PATCH" }),
    );
  });

  it("setProductAvailability PATCHes the availability sub-route", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(jsonResponse({ id: 7, is_available: false }));

    await setProductAvailability(7, false);

    expect(fetch).toHaveBeenCalledWith(
      "/api/admin/products/7/availability",
      expect.objectContaining({
        method: "PATCH",
        body: JSON.stringify({ is_available: false }),
      }),
    );
  });

  it("deleteProduct DELETEs the product by id", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(new Response(null, { status: 204 }));

    await deleteProduct(7);

    expect(fetch).toHaveBeenCalledWith(
      "/api/admin/products/7",
      expect.objectContaining({ method: "DELETE" }),
    );
  });

  it("uploadImage POSTs a multipart form with the file under the 'file' field", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(jsonResponse({ url: "/static/uploads/a.png" }, 201));

    const file = new File(["fake-bytes"], "a.png", { type: "image/png" });
    const result = await uploadImage(file);

    expect(fetch).toHaveBeenCalledTimes(1);
    const [url, init] = vi.mocked(fetch).mock.calls[0];
    expect(url).toBe("/api/admin/uploads/image");
    expect(init?.method).toBe("POST");
    const form = init?.body as FormData;
    expect(form.get("file")).toBe(file);
    expect(result).toEqual({ url: "/static/uploads/a.png" });
  });

  it("uploadImage throws an ApiError when the upload is rejected", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(
      jsonResponse({ detail: "File too large." }, 413),
    );

    const file = new File(["x"], "big.png", { type: "image/png" });

    await expect(uploadImage(file)).rejects.toMatchObject({
      status: 413,
      detail: "File too large.",
    });
  });
});
