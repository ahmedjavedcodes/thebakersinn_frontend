import type { Money, ProductImage } from "@/types/api";

export interface CategoryCreateInput {
  name: string;
  description?: string | null;
  display_order?: number;
  icon_url: string;
}

export interface CategoryUpdateInput {
  name?: string;
  description?: string | null;
  icon_url?: string;
  display_order?: number;
}

export interface CategoryReorderItem {
  id: number;
  display_order: number;
}

export interface ProductVariantInput {
  label: string;
  price: Money | number;
  display_order?: number;
  is_available?: boolean;
}

export interface ProductCreateInput {
  name: string;
  category_id: number;
  description?: string | null;
  base_price?: Money | number | null;
  currency?: string;
  images?: ProductImage[];
  is_available?: boolean;
  is_featured?: boolean;
  is_custom_order?: boolean;
  display_order?: number;
  variants?: ProductVariantInput[];
}

export interface ProductUpdateInput {
  category_id?: number;
  name?: string;
  description?: string | null;
  base_price?: Money | number | null;
  currency?: string;
  images?: ProductImage[];
  is_available?: boolean;
  is_featured?: boolean;
  is_custom_order?: boolean;
  display_order?: number;
  variants?: ProductVariantInput[];
}
