import { describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import { ProductCard } from "@/components/storefront/ProductCard";
import { makeImage, makeProduct } from "../../test-utils/fixtures";
import { renderWithProviders as render } from "../../test-utils/render";

describe("ProductCard", () => {
  it("links to the product detail page", () => {
    const product = makeProduct({ slug: "black-forest" });
    render(<ProductCard product={product} />);

    expect(screen.getByRole("link")).toHaveAttribute(
      "href",
      "/products/black-forest",
    );
  });

  it("shows a 'From <price>' label for a priced product", () => {
    render(<ProductCard product={makeProduct({ base_price: "2450.00" })} />);
    expect(screen.getByText("From Rs 2,450")).toBeInTheDocument();
  });

  it("shows 'Custom pricing' for a custom-order product regardless of base_price", () => {
    render(
      <ProductCard
        product={makeProduct({ is_custom_order: true, base_price: null })}
      />,
    );
    expect(screen.getByText("Custom pricing")).toBeInTheDocument();
  });

  it("renders the cover image, not a non-cover image", () => {
    const product = makeProduct({
      images: [
        makeImage({ url: "/angle-1.jpg", is_cover: false, sort: 0, alt: "Angle 1" }),
        makeImage({ url: "/angle-2.jpg", is_cover: true, sort: 1, alt: "Angle 2" }),
      ],
    });
    render(<ProductCard product={product} />);
    expect(screen.getByAltText("Angle 2")).toBeInTheDocument();
    expect(screen.queryByAltText("Angle 1")).not.toBeInTheDocument();
  });

  it("falls back to the first image when none is marked as cover", () => {
    const product = makeProduct({
      images: [makeImage({ url: "/only.jpg", is_cover: false, alt: "Only image" })],
    });
    render(<ProductCard product={product} />);
    expect(screen.getByAltText("Only image")).toBeInTheDocument();
  });

  it("shows a placeholder when there are no images", () => {
    render(<ProductCard product={makeProduct({ images: [] })} />);
    expect(screen.getByText("No image")).toBeInTheDocument();
  });

  it("shows an out-of-stock badge and hides the featured badge when unavailable", () => {
    render(
      <ProductCard
        product={makeProduct({ is_available: false, is_featured: true })}
      />,
    );
    expect(screen.getByText("Out of stock")).toBeInTheDocument();
    expect(screen.queryByText("Featured")).not.toBeInTheDocument();
  });

  it("shows a featured badge for an available, featured product", () => {
    render(
      <ProductCard
        product={makeProduct({ is_available: true, is_featured: true })}
      />,
    );
    expect(screen.getByText("Featured")).toBeInTheDocument();
  });
});
