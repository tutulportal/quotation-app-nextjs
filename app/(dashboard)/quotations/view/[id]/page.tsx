import { notFound } from "next/navigation";
import { getQuotationById } from "@/features/quotations/actions";
import { getSettings } from "@/features/settings/actions";
import QuotationPreview from "./QuotationPreview";

export const dynamic = "force-dynamic";

interface ViewQuotationPageProps {
  params: Promise<{ id: string }>;
}

export default async function ViewQuotationPage({ params }: ViewQuotationPageProps) {
  const { id } = await params;

  const [quotation, settings] = await Promise.all([
    getQuotationById(id),
    getSettings(),
  ]);

  if (!quotation) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <QuotationPreview quotation={quotation} settings={settings} />
    </div>
  );
}
