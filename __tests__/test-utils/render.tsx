import type { ReactElement } from "react";
import { render, type RenderResult } from "@testing-library/react";
import { FavouritesProvider } from "@/components/storefront/FavouritesProvider";
import { CartProvider } from "@/components/storefront/CartProvider";

/** Renders storefront components that read favourites and/or cart context. */
export function renderWithProviders(ui: ReactElement): RenderResult {
  return render(
    <FavouritesProvider>
      <CartProvider>{ui}</CartProvider>
    </FavouritesProvider>,
  );
}
