"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

const STORAGE_KEY = "thebakersinn:favourites";

interface FavouritesContextValue {
  favourites: string[];
  isFavourite: (slug: string) => boolean;
  toggleFavourite: (slug: string) => void;
}

const FavouritesContext = createContext<FavouritesContextValue | null>(null);

function readStoredFavourites(): string[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter((v) => typeof v === "string") : [];
  } catch {
    return [];
  }
}

export function FavouritesProvider({ children }: { children: ReactNode }) {
  // There's no customer login (CLAUDE.md §7 — one shared admin account, no
  // customer accounts), so favourites are per-browser only, kept in
  // localStorage rather than synced to the backend.
  const [favourites, setFavourites] = useState<string[]>([]);

  useEffect(() => {
    setFavourites(readStoredFavourites());
  }, []);

  const toggleFavourite = useCallback((slug: string) => {
    setFavourites((prev) => {
      const next = prev.includes(slug)
        ? prev.filter((s) => s !== slug)
        : [...prev, slug];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const value = useMemo<FavouritesContextValue>(
    () => ({
      favourites,
      isFavourite: (slug: string) => favourites.includes(slug),
      toggleFavourite,
    }),
    [favourites, toggleFavourite],
  );

  return (
    <FavouritesContext.Provider value={value}>
      {children}
    </FavouritesContext.Provider>
  );
}

export function useFavourites(): FavouritesContextValue {
  const ctx = useContext(FavouritesContext);
  if (!ctx) {
    throw new Error("useFavourites must be used within a FavouritesProvider");
  }
  return ctx;
}
