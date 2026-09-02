import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Pagination } from "@/components/storefront/Pagination";

describe("Pagination", () => {
  it("renders nothing when there is only one page", () => {
    const { container } = render(
      <Pagination page={1} pages={1} basePath="/products" />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it("shows the current page and total", () => {
    render(<Pagination page={2} pages={5} basePath="/products" />);
    expect(screen.getByText("Page 2 of 5")).toBeInTheDocument();
  });

  it("links Previous/Next to page - 1 / page + 1, preserving extra search params", () => {
    render(
      <Pagination
        page={2}
        pages={5}
        basePath="/products"
        searchParams={{ search: "cake" }}
      />,
    );
    expect(screen.getByRole("link", { name: "Previous" })).toHaveAttribute(
      "href",
      "/products?search=cake&page=1",
    );
    expect(screen.getByRole("link", { name: "Next" })).toHaveAttribute(
      "href",
      "/products?search=cake&page=3",
    );
  });

  it("clamps Previous to page 1 and marks it disabled on the first page", () => {
    render(<Pagination page={1} pages={3} basePath="/products" />);
    const prev = screen.getByRole("link", { name: "Previous" });
    expect(prev).toHaveAttribute("href", "/products?page=1");
    expect(prev).toHaveAttribute("aria-disabled", "true");
  });

  it("clamps Next to the last page and marks it disabled there", () => {
    render(<Pagination page={3} pages={3} basePath="/products" />);
    const next = screen.getByRole("link", { name: "Next" });
    expect(next).toHaveAttribute("href", "/products?page=3");
    expect(next).toHaveAttribute("aria-disabled", "true");
  });

  it("omits empty search param values from the generated href", () => {
    render(
      <Pagination
        page={2}
        pages={3}
        basePath="/products"
        searchParams={{ search: undefined }}
      />,
    );
    expect(screen.getByRole("link", { name: "Next" })).toHaveAttribute(
      "href",
      "/products?page=3",
    );
  });
});
