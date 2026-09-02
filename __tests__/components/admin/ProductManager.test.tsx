import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ProductManager } from "@/components/admin/ProductManager";
import { ApiError } from "@/lib/api";
import * as api from "@/lib/api";
import * as adminApi from "@/lib/admin-api";
import { makeCategory, makeProduct, makeProductDetail } from "../../test-utils/fixtures";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("ProductManager", () => {
  it("renders the initial product list with price and stock status", () => {
    const product = makeProduct({ name: "Black Forest", base_price: "2450.00" });
    render(<ProductManager categories={[makeCategory()]} initialProducts={[product]} />);

    expect(screen.getByText("Black Forest")).toBeInTheDocument();
    expect(screen.getByText("Rs 2,450")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "In stock" })).toBeInTheDocument();
  });

  it("shows an empty state when there are no products", () => {
    render(<ProductManager categories={[makeCategory()]} initialProducts={[]} />);
    expect(screen.getByText("No products found.")).toBeInTheDocument();
  });

  it("applies category and search filters via listProducts", async () => {
    const category = makeCategory({ slug: "cakes", name: "Cakes" });
    const filtered = [makeProduct({ id: 2, name: "Filtered Cake" })];
    const listSpy = vi
      .spyOn(api, "listProducts")
      .mockResolvedValue({ items: filtered, total: 1, page: 1, size: 100, pages: 1 });
    const user = userEvent.setup();

    render(<ProductManager categories={[category]} initialProducts={[]} />);

    await user.selectOptions(screen.getByLabelText("Category"), "cakes");
    await user.type(screen.getByLabelText("Search"), "choco");
    await user.click(screen.getByRole("button", { name: "Apply filters" }));

    expect(listSpy).toHaveBeenCalledWith({
      category_slug: "cakes",
      search: "choco",
      size: 100,
    });
    expect(await screen.findByText("Filtered Cake")).toBeInTheDocument();
  });

  it("creates a product from the Add product form", async () => {
    const category = makeCategory({ id: 1 });
    const created = makeProduct({ id: 9, name: "New Cake", base_price: "1999.00" });
    const createSpy = vi.spyOn(adminApi, "createProduct").mockResolvedValue(created);
    const user = userEvent.setup();

    render(<ProductManager categories={[category]} initialProducts={[]} />);

    await user.click(screen.getByRole("button", { name: "+ Add product" }));
    await user.type(screen.getByRole("textbox", { name: "Name" }), "New Cake");
    await user.type(screen.getByLabelText(/Base price/), "1999.00");
    await user.click(screen.getByRole("button", { name: "Create product" }));

    expect(createSpy).toHaveBeenCalledWith(
      expect.objectContaining({ name: "New Cake", base_price: "1999.00", category_id: 1 }),
    );
    expect(await screen.findByText("New Cake")).toBeInTheDocument();
  });

  it("loads full product detail (including variants) before opening the edit form", async () => {
    const category = makeCategory({ id: 1 });
    const product = makeProduct({ id: 5, slug: "black-forest", name: "Black Forest" });
    const detail = makeProductDetail({ ...product, name: "Black Forest" });
    const getProductSpy = vi.spyOn(api, "getProduct").mockResolvedValue(detail);
    const user = userEvent.setup();

    render(<ProductManager categories={[category]} initialProducts={[product]} />);

    await user.click(screen.getByRole("button", { name: "Edit" }));

    expect(getProductSpy).toHaveBeenCalledWith("black-forest");
    expect(await screen.findByRole("button", { name: "Save changes" })).toBeInTheDocument();
  });

  it("saves an edited product", async () => {
    const category = makeCategory({ id: 1 });
    const product = makeProduct({ id: 5, slug: "black-forest", name: "Black Forest" });
    const detail = makeProductDetail({ ...product });
    vi.spyOn(api, "getProduct").mockResolvedValue(detail);
    const updated = { ...product, name: "Black Forest Special" };
    const updateSpy = vi.spyOn(adminApi, "updateProduct").mockResolvedValue(updated);
    const user = userEvent.setup();

    render(<ProductManager categories={[category]} initialProducts={[product]} />);

    await user.click(screen.getByRole("button", { name: "Edit" }));
    const nameInput = await screen.findByDisplayValue("Black Forest");
    await user.type(nameInput, " Special");
    await user.click(screen.getByRole("button", { name: "Save changes" }));

    expect(updateSpy).toHaveBeenCalledWith(
      5,
      expect.objectContaining({ name: "Black Forest Special" }),
    );
    expect(await screen.findByText("Black Forest Special")).toBeInTheDocument();
  });

  it("toggles availability", async () => {
    const product = makeProduct({ id: 3, is_available: true });
    const toggled = { ...product, is_available: false };
    const toggleSpy = vi.spyOn(adminApi, "setProductAvailability").mockResolvedValue(toggled);
    const user = userEvent.setup();

    render(<ProductManager categories={[makeCategory()]} initialProducts={[product]} />);

    await user.click(screen.getByRole("button", { name: "In stock" }));

    expect(toggleSpy).toHaveBeenCalledWith(3, false);
    expect(await screen.findByRole("button", { name: "Out of stock" })).toBeInTheDocument();
  });

  it("deletes a product after confirmation", async () => {
    const product = makeProduct({ id: 4, name: "Doomed Cake" });
    const deleteSpy = vi.spyOn(adminApi, "deleteProduct").mockResolvedValue(undefined);
    vi.spyOn(window, "confirm").mockReturnValue(true);
    const user = userEvent.setup();

    render(<ProductManager categories={[makeCategory()]} initialProducts={[product]} />);

    await user.click(screen.getByRole("button", { name: "Delete" }));

    expect(deleteSpy).toHaveBeenCalledWith(4);
    await waitFor(() => expect(screen.queryByText("Doomed Cake")).not.toBeInTheDocument());
  });

  it("shows an error message when deletion fails", async () => {
    const product = makeProduct({ id: 4, name: "Stubborn Cake" });
    vi.spyOn(adminApi, "deleteProduct").mockRejectedValue(
      new ApiError(500, "Could not delete product."),
    );
    vi.spyOn(window, "confirm").mockReturnValue(true);
    const user = userEvent.setup();

    render(<ProductManager categories={[makeCategory()]} initialProducts={[product]} />);

    await user.click(screen.getByRole("button", { name: "Delete" }));

    expect(await screen.findByText("Could not delete product.")).toBeInTheDocument();
  });
});
