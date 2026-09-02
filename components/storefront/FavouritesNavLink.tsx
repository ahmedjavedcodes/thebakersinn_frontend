"use client";

import Link from "next/link";
import { useFavourites } from "@/components/storefront/FavouritesProvider";

export function FavouritesNavLink() {
  const { favourites } = useFavourites();

  return (
    <Link href="/favourites" className="relative text-foreground hover:text-primary">
      Favourites
      {favourites.length > 0 && (
        <span className="absolute -right-3 -top-2 rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-semibold leading-none text-primary-foreground">
          {favourites.length}
        </span>
      )}
    </Link>
  );
}
