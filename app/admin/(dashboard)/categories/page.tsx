import { getCategories } from "@/lib/api";
import { CategoryManager } from "@/components/admin/CategoryManager";

export default async function AdminCategoriesPage() {
  const categories = await getCategories();

  return (
    <div>
      <h1 className="text-2xl font-bold text-foreground">Categories</h1>
      <p className="mt-1 text-muted-foreground">
        Create a category with an icon before adding products into it.
      </p>
      <div className="mt-6">
        <CategoryManager initialCategories={categories} />
      </div>
    </div>
  );
}
