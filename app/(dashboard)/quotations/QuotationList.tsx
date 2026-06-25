"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { 
  Plus, 
  Search, 
  Trash2, 
  Edit2, 
  Eye, 
  Copy, 
  Calendar, 
  Loader2, 
  FileText,
  AlertCircle
} from "lucide-react";
import { useToast } from "@/components/ToastProvider";
import { deleteQuotation, cloneQuotation } from "@/features/quotations/actions";

interface Customer {
  name: string;
  phone: string;
}

interface Quotation {
  id: string;
  quotationNumber: string;
  customerId: string;
  customer: Customer;
  quotationDate: Date;
  status: string; // "DRAFT" | "FINAL"
  grandTotal: number;
  createdAt: Date;
}

interface QuotationListProps {
  initialQuotations: any[];
}

export default function QuotationList({ initialQuotations }: QuotationListProps) {
  const router = useRouter();
  const { showToast } = useToast();

  const [quotations, setQuotations] = useState<any[]>(initialQuotations);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "DRAFT" | "FINAL">("ALL");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [cloningId, setCloningId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        if (data?.user) {
          setRole(data.user.role);
        }
      })
      .catch((err) => console.error("Failed to load list user:", err));
  }, []);

  // Apply client-side filters
  const filteredQuotations = quotations.filter((q) => {
    // 1. Search text filter
    const searchLower = search.toLowerCase();
    const matchesSearch = 
      q.quotationNumber.toLowerCase().includes(searchLower) ||
      q.customer.name.toLowerCase().includes(searchLower) ||
      q.customer.phone.includes(searchLower);

    // 2. Status filter
    const matchesStatus = statusFilter === "ALL" || q.status === statusFilter;

    // 3. Date range filter
    let matchesDate = true;
    const qDate = new Date(q.quotationDate);
    
    if (startDate) {
      const start = new Date(`${startDate}T00:00:00`);
      if (qDate < start) matchesDate = false;
    }
    if (endDate) {
      const end = new Date(`${endDate}T23:59:59`);
      if (qDate > end) matchesDate = false;
    }

    return matchesSearch && matchesStatus && matchesDate;
  });

  const handleClone = async (id: string) => {
    setCloningId(id);
    try {
      const cloned = await cloneQuotation(id);
      showToast("Quotation cloned successfully! Opening in edit mode...", "success");
      // Redirect to edit mode
      router.push(`/quotations/edit/${cloned.id}`);
      router.refresh();
    } catch (error: any) {
      showToast(error.message || "Failed to clone quotation", "error");
    } finally {
      setCloningId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setDeleteLoading(true);
    try {
      await deleteQuotation(id);
      setQuotations((prev) => prev.filter((q) => q.id !== id));
      setDeletingId(null);
      showToast("Quotation deleted successfully", "success");
    } catch (error: any) {
      showToast(error.message || "Failed to delete quotation", "error");
    } finally {
      setDeleteLoading(false);
    }
  };

  const formatBDT = (amount: number) => {
    const formatted = new Intl.NumberFormat("en-BD", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
    return `${formatted}/=`;
  };

  return (
    <div className="space-y-4">
      {/* Search and Filters Toolbar Card */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 shadow-sm space-y-4">
        {/* Row 1: Search & New buttons */}
        <div className="flex flex-col md:flex-row items-center gap-4 justify-between">
          <div className="relative w-full md:max-w-md">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
            <input
              type="text"
              placeholder="Search by quote number, customer name, phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-zinc-200 dark:border-zinc-800 rounded-lg text-sm bg-zinc-50 dark:bg-zinc-950 focus:bg-white dark:focus:bg-zinc-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all duration-200"
            />
          </div>

          <Link
            href="/quotations/new"
            className="w-full md:w-auto inline-flex items-center justify-center gap-2 px-4 py-2 bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-50 dark:hover:bg-zinc-200 dark:text-zinc-950 text-white rounded-lg text-sm font-semibold transition-all duration-200 shadow-sm"
          >
            <Plus className="h-4 w-4" />
            New Quotation
          </Link>
        </div>

        {/* Row 2: Status tabs & Date range selection */}
        <div className="flex flex-col lg:flex-row items-start lg:items-center gap-4 pt-3 border-t border-zinc-150 dark:border-zinc-850 justify-between">
          {/* Status filtering tabs */}
          <div className="flex bg-zinc-100 dark:bg-zinc-950 p-1 rounded-lg border border-zinc-200/50 dark:border-zinc-800 shrink-0">
            {(["ALL", "FINAL", "DRAFT"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setStatusFilter(tab)}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${
                  statusFilter === tab
                    ? "bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-sm"
                    : "text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
                }`}
              >
                {tab === "ALL" ? "All Invoices" : tab === "FINAL" ? "Finalized" : "Drafts"}
              </button>
            ))}
          </div>

          {/* Date range filters */}
          <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
            <div className="flex items-center gap-1.5 text-xs text-zinc-500 font-semibold uppercase tracking-wider mr-1">
              <Calendar className="h-4 w-4 text-zinc-400" />
              <span>Date Filter:</span>
            </div>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="px-2.5 py-1.5 border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs bg-zinc-50 dark:bg-zinc-950 focus:bg-white focus:outline-none cursor-pointer"
            />
            <span className="text-zinc-400 text-xs">to</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="px-2.5 py-1.5 border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs bg-zinc-50 dark:bg-zinc-950 focus:bg-white focus:outline-none cursor-pointer"
            />
            {(startDate || endDate) && (
              <button
                type="button"
                onClick={() => {
                  setStartDate("");
                  setEndDate("");
                }}
                className="text-xs text-rose-600 hover:text-rose-500 font-semibold underline pl-1"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Quotation List Table Grid */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-zinc-50 dark:bg-zinc-950 text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider border-b border-zinc-200 dark:border-zinc-800">
                <th className="px-6 py-4">Quote Number</th>
                <th className="px-6 py-4">Customer Name / Company</th>
                <th className="px-6 py-4">Quotation Date</th>
                <th className="px-6 py-4 text-right">Grand Total</th>
                <th className="px-6 py-4 text-center">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {filteredQuotations.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-16 text-center text-zinc-500 dark:text-zinc-400">
                    <div className="flex flex-col items-center justify-center gap-2 max-w-sm mx-auto">
                      <FileText className="h-10 w-10 text-zinc-300 dark:text-zinc-700" />
                      <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                        No quotations found.
                      </p>
                      <p className="text-xs text-zinc-400">
                        Try modifying your search text, status, or date range filters, or create a brand new quotation.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredQuotations.map((q) => {
                  const isDraft = q.status === "DRAFT";

                  return (
                    <tr key={q.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-950/20 transition-colors">
                      {/* Quote Number */}
                      <td className="px-6 py-4">
                        <Link
                          href={`/quotations/view/${q.id}`}
                          className="font-mono text-xs font-bold text-zinc-900 dark:text-white hover:text-emerald-600 dark:hover:text-emerald-500 transition-colors"
                        >
                          {q.quotationNumber}
                        </Link>
                      </td>

                      {/* Customer info */}
                      <td className="px-6 py-4">
                        <div>
                          <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 block">
                            {q.customer.name}
                          </span>
                          <span className="text-[10px] text-zinc-500 dark:text-zinc-400">
                            {q.customer.phone}
                          </span>
                        </div>
                      </td>

                      {/* Date */}
                      <td className="px-6 py-4 text-xs text-zinc-600 dark:text-zinc-400">
                        {new Date(q.quotationDate).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </td>

                      {/* Price */}
                      <td className="px-6 py-4 text-right font-mono font-bold text-zinc-900 dark:text-white">
                        {formatBDT(q.grandTotal)}
                      </td>

                      {/* Status */}
                      <td className="px-6 py-4 text-center">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase border ${
                            isDraft
                              ? "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/20 dark:text-amber-450 dark:border-amber-900/50"
                              : "bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-450 dark:border-emerald-900/50"
                          }`}
                        >
                          {isDraft ? "Draft" : "Finalized"}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2.5">
                          {/* View details */}
                          <Link
                            href={`/quotations/view/${q.id}`}
                            className="p-1.5 hover:bg-zinc-150 dark:hover:bg-zinc-800 text-zinc-500 hover:text-zinc-850 dark:hover:text-zinc-100 rounded-lg transition-all"
                            title="View / Print / PDF"
                          >
                            <Eye className="h-4.5 w-4.5" />
                          </Link>

                          {/* Clone */}
                          <button
                            onClick={() => handleClone(q.id)}
                            disabled={cloningId === q.id}
                            className="p-1.5 hover:bg-zinc-150 dark:hover:bg-zinc-800 text-zinc-500 hover:text-zinc-850 dark:hover:text-zinc-100 rounded-lg transition-all disabled:opacity-50"
                            title="Clone Quotation"
                          >
                            {cloningId === q.id ? (
                              <Loader2 className="h-4.5 w-4.5 animate-spin" />
                            ) : (
                              <Copy className="h-4.5 w-4.5" />
                            )}
                          </button>

                          {/* Edit */}
                          <Link
                            href={`/quotations/edit/${q.id}`}
                            className="p-1.5 hover:bg-zinc-150 dark:hover:bg-zinc-800 text-zinc-500 hover:text-zinc-850 dark:hover:text-zinc-100 rounded-lg transition-all"
                            title="Edit Quotation"
                          >
                            <Edit2 className="h-4.5 w-4.5" />
                          </Link>

                          {/* Delete - Only visible to admin and manager roles */}
                          {role !== "sales" && (
                            <button
                              onClick={() => setDeletingId(q.id)}
                              className="p-1.5 hover:bg-rose-50 dark:hover:bg-rose-950/20 text-zinc-500 hover:text-rose-600 dark:hover:text-rose-450 rounded-lg transition-all"
                              title="Delete Quotation"
                            >
                              <Trash2 className="h-4.5 w-4.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deletingId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 animate-in fade-in-50">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 max-w-sm w-full shadow-xl">
            <div className="flex items-center gap-2.5 text-rose-600 font-semibold text-lg mb-2">
              <AlertCircle className="h-5 w-5" />
              <span>Confirm Delete</span>
            </div>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              Are you sure you want to delete this quotation? This action is permanent and cannot be undone.
            </p>
            <div className="flex items-center justify-end gap-3 mt-6">
              <button
                type="button"
                onClick={() => setDeletingId(null)}
                className="px-4 py-2 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 rounded-lg text-sm font-medium transition-all duration-200"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDelete(deletingId)}
                disabled={deleteLoading}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2 disabled:opacity-50"
              >
                {deleteLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
