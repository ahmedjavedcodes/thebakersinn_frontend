import Link from "next/link";

export default function AdminDashboardPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
      <p className="mt-1 text-muted-foreground">
        Manage the menu shown on the storefront.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <Link
          href="/admin/categories"
          className="rounded-2xl border border-border bg-surface p-6 hover:border-primary"
        >
          <h2 className="text-lg font-semibold text-foreground">Categories</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Create, edit, reorder, and remove menu categories.
          </p>
        </Link>
        <Link
          href="/admin/products"
          className="rounded-2xl border border-border bg-surface p-6 hover:border-primary"
        >
          <h2 className="text-lg font-semibold text-foreground">Products</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Add products, manage images, sizes, and availability.
          </p>
        </Link>
      </div>
    </div>
  );
}
