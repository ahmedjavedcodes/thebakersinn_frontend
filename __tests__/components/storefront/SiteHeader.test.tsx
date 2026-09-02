import { describe, expect, it, vi } from "vitest";
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SiteHeader } from "@/components/storefront/SiteHeader";
import { renderWithProviders as render } from "../../test-utils/render";

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
}));

describe("SiteHeader", () => {
  it("links the brand and desktop nav items to the right routes", () => {
    render(<SiteHeader />);

    const desktopNav = screen.getByRole("navigation", { name: "Primary navigation" });
    expect(screen.getByRole("link", { name: /The Bakers Inn/ })).toHaveAttribute("href", "/");
    expect(within(desktopNav).getByRole("link", { name: "Home" })).toHaveAttribute("href", "/");
    expect(within(desktopNav).getByRole("link", { name: "About" })).toHaveAttribute(
      "href",
      "/about",
    );
    expect(within(desktopNav).getByRole("link", { name: "All Products" })).toHaveAttribute(
      "href",
      "/products",
    );
    expect(within(desktopNav).getByRole("link", { name: "Favourites" })).toHaveAttribute(
      "href",
      "/favourites",
    );
    expect(within(desktopNav).getByRole("link", { name: "Cart" })).toHaveAttribute(
      "href",
      "/cart",
    );
  });

  it("stacks every item in a single column in the mobile nav, collapsed until opened", () => {
    render(<SiteHeader />);

    const mobileNav = screen.getByRole("navigation", { name: "Mobile navigation" });
    // Collapsed: not interactive/visible, even though it's in the DOM for the transition.
    expect(mobileNav.firstElementChild).toHaveClass("pointer-events-none", "opacity-0");

    const links = within(mobileNav).getAllByRole("link");
    expect(links.map((link) => link.textContent)).toEqual([
      "Home",
      "About",
      "All Products",
      "Favourites",
      "Cart",
    ]);
    // All five sit as direct children of one single-column (flex-col) list.
    const list = mobileNav.querySelector(".flex-col");
    expect(list).toHaveClass("flex-col");
    expect(list?.children).toHaveLength(5);

    const toggle = screen.getByRole("button", { name: "Open menu" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
  });

  it("opens and closes the mobile menu when the hamburger button is tapped", async () => {
    const user = userEvent.setup();
    render(<SiteHeader />);

    const mobileNav = screen.getByRole("navigation", { name: "Mobile navigation" });
    const toggle = screen.getByRole("button", { name: "Open menu" });
    await user.click(toggle);

    expect(screen.getByRole("button", { name: "Close menu" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    expect(mobileNav.firstElementChild).toHaveClass("opacity-100");
    expect(mobileNav.firstElementChild).not.toHaveClass("pointer-events-none");
    expect(within(mobileNav).getByRole("link", { name: "Home" })).toHaveAttribute("href", "/");

    await user.click(screen.getByRole("button", { name: "Close menu" }));
    expect(screen.getByRole("button", { name: "Open menu" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    expect(mobileNav.firstElementChild).toHaveClass("pointer-events-none", "opacity-0");
  });
});
