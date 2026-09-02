// Auto-suggested category icons, bundled locally under /public/category-icons.
// Keyword list is based on The Bakers Inn's real menu categories (cakes, bread,
// pastries, cookies/biscuits, ice cream — instagram.com/thebakers_inn) plus
// common bakery/cafe categories, so a sensible icon can be pre-filled from the
// category name alone. Most specific keywords must come before broader ones
// (e.g. "cupcake" before "cake") since matching is substring-based.

interface CategoryIconRule {
  icon: string;
  keywords: string[];
}

const CATEGORY_ICON_RULES: CategoryIconRule[] = [
  { icon: "/category-icons/cupcake.svg", keywords: ["cupcake", "cup cake", "muffin"] },
  { icon: "/category-icons/ice-cream.svg", keywords: ["ice cream", "icecream", "gelato", "sundae", "kulfi"] },
  { icon: "/category-icons/donut.svg", keywords: ["donut", "doughnut"] },
  { icon: "/category-icons/cake.svg", keywords: ["cake", "gateau", "torte"] },
  { icon: "/category-icons/cookie.svg", keywords: ["cookie", "biscuit", "rusk"] },
  { icon: "/category-icons/pastry.svg", keywords: ["pastry", "pastries", "croissant", "puff", "danish"] },
  { icon: "/category-icons/bread.svg", keywords: ["bread", "loaf", "baguette", "toast"] },
  { icon: "/category-icons/bun.svg", keywords: ["bun", "roll"] },
  { icon: "/category-icons/sandwich.svg", keywords: ["sandwich", "burger", "patty", "patties", "wrap"] },
  { icon: "/category-icons/pizza.svg", keywords: ["pizza"] },
  { icon: "/category-icons/chocolate.svg", keywords: ["chocolate", "choco", "brownie", "fudge"] },
  { icon: "/category-icons/beverage.svg", keywords: ["beverage", "drink", "juice", "shake", "coffee", "tea"] },
];

/** Generic bakery icon used when no keyword matches. */
export const DEFAULT_CATEGORY_ICON = "/category-icons/bakery.svg";

/**
 * True for one of our bundled local icons (as opposed to a photo uploaded via
 * the admin panel). Bundled icons are SVGs, which next/image's optimizer
 * refuses to process, so callers should render them with `unoptimized`.
 */
export function isBundledCategoryIcon(url: string): boolean {
  return url.startsWith("/category-icons/");
}

/**
 * Guesses a bundled icon path for a category name (e.g. "Fresh Cream Cakes" -> cake icon).
 * Returns null for an empty/whitespace name so callers can leave the field blank.
 */
export function guessCategoryIcon(name: string): string | null {
  const normalized = name.trim().toLowerCase();
  if (!normalized) return null;

  for (const rule of CATEGORY_ICON_RULES) {
    if (rule.keywords.some((keyword) => normalized.includes(keyword))) {
      return rule.icon;
    }
  }

  return DEFAULT_CATEGORY_ICON;
}
