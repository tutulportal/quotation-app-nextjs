import { getQuotations } from "@/features/quotations/actions";
import QuotationList from "./QuotationList";

export const dynamic = "force-dynamic";

export default async function QuotationsPage() {
  const quotations = await getQuotations();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Quotation Management
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Create, duplicate, filter, and export computer part quotations.
          </p>
        </div>
      </div>

      <QuotationList initialQuotations={quotations} />
    </div>
  );
}
