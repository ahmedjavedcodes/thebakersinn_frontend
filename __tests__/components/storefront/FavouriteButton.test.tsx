import { afterEach, describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { FavouriteButton } from "@/components/storefront/FavouriteButton";
import { renderWithProviders as render } from "../../test-utils/render";

afterEach(() => {
  localStorage.clear();
});

describe("FavouriteButton", () => {
  it("starts unpressed and toggles to pressed on click", async () => {
    const user = userEvent.setup();
    render(<FavouriteButton slug="black-forest" name="Black Forest Cake" />);

    const button = screen.getByRole("button", {
      name: "Add Black Forest Cake to favourites",
    });
    expect(button).toHaveAttribute("aria-pressed", "false");

    await user.click(button);

    expect(
      screen.getByRole("button", { name: "Remove Black Forest Cake from favourites" }),
    ).toHaveAttribute("aria-pressed", "true");
  });

  it("persists the toggle to localStorage", async () => {
    const user = userEvent.setup();
    render(<FavouriteButton slug="black-forest" name="Black Forest Cake" />);

    await user.click(screen.getByRole("button"));

    expect(JSON.parse(localStorage.getItem("thebakersinn:favourites") ?? "[]")).toEqual([
      "black-forest",
    ]);

    await user.click(screen.getByRole("button"));

    expect(JSON.parse(localStorage.getItem("thebakersinn:favourites") ?? "[]")).toEqual([]);
  });
});
