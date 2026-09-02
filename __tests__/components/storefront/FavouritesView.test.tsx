import { afterEach, describe, expect, it, vi } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import { FavouritesView } from "@/components/storefront/FavouritesView";
import { ApiError } from "@/lib/api";
import * as api from "@/lib/api";
import { makeProductDetail } from "../../test-utils/fixtures";
import { renderWithProviders as render } from "../../test-utils/render";

const STORAGE_KEY = "thebakersinn:favourites";

afterEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});

describe("FavouritesView", () => {
  it("shows an empty state with no favourites saved", async () => {
    render(<FavouritesView />);

    expect(
      await screen.findByText(/No favourites yet/),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Browse products" })).toHaveAttribute(
      "href",
      "/products",
    );
  });

  it("loads and displays each favourited product", async () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(["black-forest"]));
    vi.spyOn(api, "getProduct").mockResolvedValue(
      makeProductDetail({ slug: "black-forest", name: "Black Forest Cake" }),
    );

    render(<FavouritesView />);

    expect(await screen.findByText("Black Forest Cake")).toBeInTheDocument();
  });

  it("drops a favourite that now 404s and removes it from storage", async () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(["deleted-product"]));
    vi.spyOn(api, "getProduct").mockRejectedValue(new ApiError(404, "Not found"));

    render(<FavouritesView />);

    await waitFor(() =>
      expect(screen.getByText(/No favourites yet/)).toBeInTheDocument(),
    );
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]")).toEqual([]);
  });

  it("shows the backend's error message when loading fails", async () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(["black-forest"]));
    vi.spyOn(api, "getProduct").mockRejectedValue(
      new ApiError(500, "Could not load products."),
    );

    render(<FavouritesView />);

    expect(await screen.findByText("Could not load products.")).toBeInTheDocument();
  });
});
