import { getCategories } from "@/features/categories/actions";
import { getProducts } from "@/features/products/actions";
import { getCustomers } from "@/features/customers/actions";
import QuotationForm from "../QuotationForm";

export const dynamic = "force-dynamic";

export default async function NewQuotationPage() {
  const [categories, products, customers] = await Promise.all([
    getCategories(),
    getProducts(),
    getCustomers(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Create New Quotation
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Draft a new quotation with real-time price calculation and customer indexing.
        </p>
      </div>

      <QuotationForm 
        categories={categories} 
        products={products} 
        customers={customers} 
      />
    </div>
  );
}
