import type {
  CategoryRead,
  ProductDetail,
  ProductImage,
  ProductRead,
  ProductVariantRead,
} from "@/types/api";

export function makeImage(overrides: Partial<ProductImage> = {}): ProductImage {
  return {
    url: "/static/uploads/cake.jpg",
    alt: "Chocolate cake",
    is_cover: true,
    sort: 0,
    ...overrides,
  };
}

export function makeProduct(overrides: Partial<ProductRead> = {}): ProductRead {
  return {
    id: 1,
    category_id: 1,
    name: "Chocolate Fudge Cake",
    slug: "chocolate-fudge-cake",
    description: "Rich chocolate sponge layered with fudge frosting.",
    base_price: "2450.00",
    currency: "PKR",
    images: [makeImage()],
    is_available: true,
    is_featured: false,
    is_custom_order: false,
    display_order: 0,
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
    ...overrides,
  };
}

export function makeVariant(overrides: Partial<ProductVariantRead> = {}): ProductVariantRead {
  return {
    id: 1,
    label: "1 lb",
    price: "1450.00",
    display_order: 0,
    is_available: true,
    ...overrides,
  };
}

export function makeProductDetail(overrides: Partial<ProductDetail> = {}): ProductDetail {
  return {
    ...makeProduct(),
    variants: [],
    ...overrides,
  };
}

export function makeCategory(overrides: Partial<CategoryRead> = {}): CategoryRead {
  return {
    id: 1,
    name: "Cakes",
    slug: "cakes",
    description: "Our signature layered cakes.",
    icon_url: "/static/uploads/icon.png",
    display_order: 0,
    is_active: true,
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
    ...overrides,
  };
}
