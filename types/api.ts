export type Money = string; // NUMERIC(10,2) serialized as a decimal string, e.g. "2450.00" — never parse into a float for calculations, only for display formatting

export interface ProductImage {
  url: string;
  alt: string | null;
  is_cover: boolean; // exactly one true per non-empty images array, enforced by the backend
  sort: number;
}

export interface CategoryRead {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  icon_url: string | null;
  display_order: number;
  is_active: boolean;
  created_at: string; // ISO 8601, UTC
  updated_at: string;
}

export interface CategoryWithProducts extends CategoryRead {
  products: ProductRead[];
}

export interface ProductRead {
  id: number;
  category_id: number;
  name: string;
  slug: string;
  description: string | null;
  base_price: Money | null; // null only when is_custom_order is true; the "from" price when variants exist
  currency: string; // "PKR"
  images: ProductImage[];
  is_available: boolean;
  is_featured: boolean;
  is_custom_order: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface ProductVariantRead {
  id: number;
  label: string; // free text, e.g. "1 lb", "2 lb" — don't assume it's parseable as a number
  price: Money;
  display_order: number;
  is_available: boolean;
}

export interface ProductDetail extends ProductRead {
  variants: ProductVariantRead[]; // empty means: no size picker, just show base_price
}

export interface PaginatedProducts {
  items: ProductRead[];
  total: number;
  page: number;
  size: number;
  pages: number;
}

export interface TokenPair {
  access_token: string;
  refresh_token: string;
  token_type: "bearer";
}
