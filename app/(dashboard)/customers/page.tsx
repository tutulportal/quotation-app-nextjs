import { getCustomers } from "@/features/customers/actions";
import CustomerList from "./CustomerList";

export const dynamic = "force-dynamic";

export default async function CustomersPage() {
  const customers = await getCustomers();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Customer Directory
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            View customer details, contact info, and quotation history.
          </p>
        </div>
      </div>

      <CustomerList initialCustomers={customers} />
    </div>
  );
}
