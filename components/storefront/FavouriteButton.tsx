"use client";

import { useFavourites } from "@/components/storefront/FavouritesProvider";

export function FavouriteButton({
  slug,
  name,
  className = "",
}: {
  slug: string;
  name: string;
  className?: string;
}) {
  const { isFavourite, toggleFavourite } = useFavourites();
  const active = isFavourite(slug);

  return (
    <button
      type="button"
      aria-label={active ? `Remove ${name} from favourites` : `Add ${name} to favourites`}
      aria-pressed={active}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleFavourite(slug);
      }}
      className={`flex items-center justify-center rounded-full transition-colors ${
        active ? "text-primary" : "text-muted-foreground hover:text-primary"
      } ${className}`}
    >
      <svg
        viewBox="0 0 24 24"
        className="h-5 w-5"
        fill={active ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 21s-7.5-4.8-10-9.3C.3 8.3 2 4.5 5.6 4c2-.3 3.9.7 5 2.3l1.4 2 1.4-2c1.1-1.6 3-2.6 5-2.3 3.6.5 5.3 4.3 3.6 7.7-2.5 4.5-10 9.3-10 9.3z" />
      </svg>
    </button>
  );
}
