import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { SiteFooter } from "@/components/storefront/SiteFooter";

describe("SiteFooter", () => {
  it("shows the current year in the copyright line", () => {
    render(<SiteFooter />);
    const year = new Date().getFullYear().toString();
    expect(screen.getByText(new RegExp(year))).toBeInTheDocument();
  });

  it("shows the bakery name and branch locations", () => {
    render(<SiteFooter />);
    expect(screen.getByText("The Bakers Inn")).toBeInTheDocument();
    expect(screen.getByText(/D-Ground/)).toBeInTheDocument();
  });
});
