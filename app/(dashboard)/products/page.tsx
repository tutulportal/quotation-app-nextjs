import { getProducts } from "@/features/products/actions";
import { getCategories } from "@/features/categories/actions";
import ProductList from "./ProductList";

export const dynamic = "force-dynamic";

export default async function ProductsPage() {
  const [products, categories] = await Promise.all([
    getProducts(),
    getCategories(),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Product Master Database
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Manage the central catalog of PC parts, default pricing, and specifications.
          </p>
        </div>
      </div>

      <ProductList initialProducts={products} categories={categories} />
    </div>
  );
}
