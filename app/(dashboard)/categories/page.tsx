import { getCategories } from "@/features/categories/actions";
import CategoryList from "./CategoryList";

export const dynamic = "force-dynamic";

export default async function CategoriesPage() {
  const categories = await getCategories();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Product Categories
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Manage product classification categories for quotation structuring.
          </p>
        </div>
      </div>

      <CategoryList initialCategories={categories} />
    </div>
  );
}
