import { notFound } from "next/navigation";
import { getQuotationById } from "@/features/quotations/actions";
import { getCategories } from "@/features/categories/actions";
import { getProducts } from "@/features/products/actions";
import { getCustomers } from "@/features/customers/actions";
import QuotationForm from "../../QuotationForm";

export const dynamic = "force-dynamic";

interface EditQuotationPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditQuotationPage({ params }: EditQuotationPageProps) {
  const { id } = await params;

  const [quotation, categories, products, customers] = await Promise.all([
    getQuotationById(id),
    getCategories(),
    getProducts(),
    getCustomers(),
  ]);

  if (!quotation) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Edit Quotation
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Modify quotation number <span className="font-mono font-semibold">{quotation.quotationNumber}</span>.
        </p>
      </div>

      <QuotationForm
        initialQuotation={quotation}
        categories={categories}
        products={products}
        customers={customers}
      />
    </div>
  );
}
