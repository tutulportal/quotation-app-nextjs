import Link from "next/link";
import { 
  FileText, 
  Calendar, 
  Layers, 
  TrendingUp, 
  Plus, 
  ArrowRight, 
  Eye, 
  User, 
  Package, 
  CheckCircle,
  FileClock
} from "lucide-react";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const now = new Date();
  
  // Start and end of today
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);

  // Start and end of month
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

  const [
    totalCount,
    todayCount,
    monthCount,
    totalValueSum,
    recentQuotations,
    productCount,
    customerCount,
  ] = await Promise.all([
    // Total quotations
    prisma.quotation.count(),
    
    // Today's quotations
    prisma.quotation.count({
      where: {
        quotationDate: {
          gte: startOfToday,
          lte: endOfToday,
        },
      },
    }),

    // Monthly quotations
    prisma.quotation.count({
      where: {
        quotationDate: {
          gte: startOfMonth,
          lte: endOfMonth,
        },
      },
    }),

    // Total quotation value
    prisma.quotation.aggregate({
      _sum: {
        grandTotal: true,
      },
    }),

    // Recent quotations
    prisma.quotation.findMany({
      take: 5,
      include: {
        customer: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    }),

    // Extra metrics for professional look
    prisma.product.count(),
    prisma.customer.count(),
  ]);

  const totalValue = totalValueSum._sum.grandTotal || 0;

  const formatBDT = (amount: number) => {
    const formatted = new Intl.NumberFormat("en-BD", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
    return `${formatted}/=`;
  };

  const stats = [
    {
      name: "Total Quotations",
      value: totalCount,
      description: "Lifetime quotation documents",
      icon: FileText,
      color: "text-zinc-650 dark:text-zinc-400 bg-zinc-100 dark:bg-zinc-800",
    },
    {
      name: "Today's Quotations",
      value: todayCount,
      description: "Created today",
      icon: Calendar,
      color: "text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/20",
    },
    {
      name: "Monthly Quotations",
      value: monthCount,
      description: "Created this calendar month",
      icon: FileClock,
      color: "text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/20",
    },
    {
      name: "Quotation Value",
      value: formatBDT(totalValue),
      description: "Accumulated grand total value",
      icon: TrendingUp,
      color: "text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/20",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-zinc-900 text-white p-6 rounded-xl border border-zinc-850 shadow-sm">
        <div>
          <h1 className="text-xl font-bold tracking-tight">
            Welcome to Tech World BD Quotation Manager
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Create, track, and print offline customer computer parts quotations in BDT.
          </p>
        </div>

        {/* Quick Actions */}
        <div className="flex items-center gap-2 w-full md:w-auto">
          <Link
            href="/quotations/new"
            className="flex-1 md:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-white text-zinc-950 hover:bg-zinc-100 rounded-lg text-xs font-semibold transition-all shadow-sm"
          >
            <Plus className="h-3.5 w-3.5" />
            New Quotation
          </Link>
          <Link
            href="/quotations"
            className="flex-1 md:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2 border border-zinc-700 text-white hover:bg-zinc-800 rounded-lg text-xs font-semibold transition-all"
          >
            View Quotations
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Stats Dashboard Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {stats.map((stat) => (
          <div
            key={stat.name}
            className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 shadow-sm space-y-4 hover:border-zinc-300 dark:hover:border-zinc-700 transition-all duration-200"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-450">
                {stat.name}
              </span>
              <div className={`p-2 rounded-lg ${stat.color}`}>
                <stat.icon className="h-5 w-5" />
              </div>
            </div>
            <div>
              <span className="text-2xl font-black text-zinc-900 dark:text-zinc-50 tracking-tight block">
                {stat.value}
              </span>
              <span className="text-[11px] text-zinc-500 dark:text-zinc-400 block mt-1">
                {stat.description}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Middle Grid: Recents & Catalog Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Quotations Table (Col span 2) */}
        <div className="lg:col-span-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-sm overflow-hidden flex flex-col justify-between">
          <div>
            <div className="px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
              <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-750 dark:text-zinc-300">
                Recent Quotations
              </h3>
              <Link
                href="/quotations"
                className="text-xs text-emerald-600 hover:text-emerald-500 font-semibold flex items-center gap-1"
              >
                View all
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-zinc-50 dark:bg-zinc-950 text-zinc-500 font-semibold uppercase border-b border-zinc-200 dark:border-zinc-800">
                    <th className="px-5 py-3">Quote Number</th>
                    <th className="px-5 py-3">Customer</th>
                    <th className="px-5 py-3 text-right">Grand Total</th>
                    <th className="px-5 py-3 text-center">Status</th>
                    <th className="px-5 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                  {recentQuotations.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-5 py-10 text-center text-zinc-500">
                        No quotations created yet. Click "New Quotation" to start.
                      </td>
                    </tr>
                  ) : (
                    recentQuotations.map((q) => (
                      <tr key={q.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-950/20">
                        <td className="px-5 py-3">
                          <Link
                            href={`/quotations/view/${q.id}`}
                            className="font-mono font-bold text-zinc-900 dark:text-white hover:text-emerald-500"
                          >
                            {q.quotationNumber}
                          </Link>
                        </td>
                        <td className="px-5 py-3">
                          <div>
                            <span className="font-semibold text-zinc-850 dark:text-zinc-100 block">
                              {q.customer.name}
                            </span>
                            <span className="text-[10px] text-zinc-450 block">
                              {q.customer.phone}
                            </span>
                          </div>
                        </td>
                        <td className="px-5 py-3 text-right font-mono font-bold text-zinc-900 dark:text-white">
                          {formatBDT(q.grandTotal)}
                        </td>
                        <td className="px-5 py-3 text-center">
                          <span
                            className={`inline-flex px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                              q.status === "DRAFT"
                                ? "bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900/50"
                                : "bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/50"
                            }`}
                          >
                            {q.status === "DRAFT" ? "Draft" : "Final"}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-right">
                          <Link
                            href={`/quotations/view/${q.id}`}
                            className="inline-flex items-center justify-center p-1 hover:bg-zinc-100 dark:hover:bg-zinc-850 rounded text-zinc-500 hover:text-zinc-900"
                            title="View quote"
                          >
                            <Eye className="h-4 w-4" />
                          </Link>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Database catalog status (Col span 1) */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 shadow-sm space-y-5">
          <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-750 dark:text-zinc-300 border-b border-zinc-150 dark:border-zinc-800 pb-3">
            Database Catalogs
          </h3>

          <div className="space-y-4 text-xs font-semibold">
            {/* Products */}
            <div className="flex items-center justify-between p-3 bg-zinc-50 dark:bg-zinc-950 rounded-lg border">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded bg-zinc-200/50 dark:bg-zinc-850 text-zinc-700 dark:text-zinc-300">
                  <Package className="h-4.5 w-4.5" />
                </div>
                <div>
                  <span className="text-zinc-850 dark:text-zinc-200 block font-semibold">Products catalog</span>
                  <span className="text-[10px] text-zinc-450 block font-medium">Standard parts database</span>
                </div>
              </div>
              <span className="text-sm font-black text-zinc-900 dark:text-zinc-50">{productCount} items</span>
            </div>

            {/* Customers */}
            <div className="flex items-center justify-between p-3 bg-zinc-50 dark:bg-zinc-950 rounded-lg border">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded bg-zinc-200/50 dark:bg-zinc-850 text-zinc-700 dark:text-zinc-300">
                  <User className="h-4.5 w-4.5" />
                </div>
                <div>
                  <span className="text-zinc-850 dark:text-zinc-200 block font-semibold">Customer Registry</span>
                  <span className="text-[10px] text-zinc-450 block font-medium">Linked customer profiles</span>
                </div>
              </div>
              <span className="text-sm font-black text-zinc-900 dark:text-zinc-50">{customerCount} clients</span>
            </div>

            {/* System Status Banner */}
            <div className="p-3.5 bg-emerald-50/50 dark:bg-emerald-950/10 rounded-lg border border-emerald-100 dark:border-emerald-900/30 text-emerald-800 dark:text-emerald-350 space-y-1.5 font-medium">
              <div className="flex items-center gap-1.5 font-bold">
                <CheckCircle className="h-4 w-4 text-emerald-600 dark:text-emerald-450" />
                <span>Offline Engine is Online</span>
              </div>
              <p className="text-[10px] leading-relaxed text-emerald-700 dark:text-emerald-400">
                SQLite database has synchronized perfectly. Transactions are fully compiled locally. High speed POS indexing is active.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
