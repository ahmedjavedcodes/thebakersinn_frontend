import { getCategories, listProducts } from "@/lib/api";
import { ProductManager } from "@/components/admin/ProductManager";

export default async function AdminProductsPage() {
  const [categories, products] = await Promise.all([
    getCategories(),
    listProducts({ size: 100 }),
  ]);

  return (
    <div>
      <h1 className="text-2xl font-bold text-foreground">Products</h1>
      <p className="mt-1 text-muted-foreground">
        Add products under a category, manage images, sizes, and availability.
      </p>
      <div className="mt-6">
        <ProductManager categories={categories} initialProducts={products.items} />
      </div>
    </div>
  );
}
