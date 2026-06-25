"use client";

import { useState } from "react";
import { 
  Plus, 
  Search, 
  Trash2, 
  Edit2, 
  X, 
  Loader2, 
  History, 
  ExternalLink, 
  Mail, 
  Phone, 
  MapPin 
} from "lucide-react";
import { useToast } from "@/components/ToastProvider";
import { 
  createCustomer, 
  updateCustomer, 
  deleteCustomer,
  getCustomerById
} from "@/features/customers/actions";
import Link from "next/link";

interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  address: string | null;
  createdAt: Date;
}

interface CustomerListProps {
  initialCustomers: Customer[];
}

export default function CustomerList({ initialCustomers }: CustomerListProps) {
  const [customers, setCustomers] = useState<Customer[]>(initialCustomers);
  const [search, setSearch] = useState("");
  const { showToast } = useToast();

  // Modal form states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalLoading, setModalLoading] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);

  // Form fields
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");

  // History modal states
  const [activeHistoryCustomer, setActiveHistoryCustomer] = useState<any | null>(null);
  const [historyLoading, setHistoryLoading] = useState(false);

  // Delete states
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Filtered list
  const filteredCustomers = customers.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.phone.includes(search) ||
    (c.email && c.email.toLowerCase().includes(search.toLowerCase()))
  );

  const openAddModal = () => {
    setEditingCustomer(null);
    setName("");
    setPhone("");
    setEmail("");
    setAddress("");
    setIsModalOpen(true);
  };

  const openEditModal = (c: Customer) => {
    setEditingCustomer(c);
    setName(c.name);
    setPhone(c.phone);
    setEmail(c.email || "");
    setAddress(c.address || "");
    setIsModalOpen(true);
  };

  const openHistoryModal = async (customerId: string) => {
    setHistoryLoading(true);
    try {
      const details = await getCustomerById(customerId);
      setActiveHistoryCustomer(details);
    } catch (error: any) {
      showToast(error.message || "Failed to load customer history", "error");
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return showToast("Customer name is required", "warning");
    if (!phone.trim()) return showToast("Phone number is required", "warning");

    setModalLoading(true);
    try {
      if (editingCustomer) {
        // Edit Mode
        const updated = await updateCustomer(editingCustomer.id, {
          name,
          phone,
          email,
          address,
        });
        setCustomers((prev) =>
          prev.map((c) => (c.id === editingCustomer.id ? updated : c))
        );
        showToast("Customer updated successfully", "success");
      } else {
        // Add Mode
        const created = await createCustomer({
          name,
          phone,
          email,
          address,
        });
        setCustomers((prev) => [created, ...prev]);
        showToast("Customer created successfully", "success");
      }
      setIsModalOpen(false);
    } catch (error: any) {
      showToast(error.message || "Operation failed", "error");
    } finally {
      setModalLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeleteLoading(true);
    try {
      await deleteCustomer(id);
      setCustomers((prev) => prev.filter((c) => c.id !== id));
      setDeletingId(null);
      showToast("Customer deleted successfully", "success");
    } catch (error: any) {
      showToast(error.message || "Failed to delete customer", "error");
    } finally {
      setDeleteLoading(false);
    }
  };

  // Helper to format currency
  const formatBDT = (amount: number) => {
    const formatted = new Intl.NumberFormat("en-BD", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
    return `${formatted}/=`;
  };

  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-sm overflow-hidden">
      {/* Table Filters/Toolbar */}
      <div className="p-5 border-b border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row items-center gap-4 justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
          <input
            type="text"
            placeholder="Search by name, phone, or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-zinc-200 dark:border-zinc-800 rounded-lg text-sm bg-zinc-50 dark:bg-zinc-950 focus:bg-white dark:focus:bg-zinc-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all duration-200"
          />
        </div>

        <button
          onClick={openAddModal}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2 bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-50 dark:hover:bg-zinc-200 dark:text-zinc-950 text-white rounded-lg text-sm font-medium transition-all duration-200"
        >
          <Plus className="h-4 w-4" />
          Add Customer
        </button>
      </div>

      {/* Table Data */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-zinc-50 dark:bg-zinc-950 text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider border-b border-zinc-200 dark:border-zinc-800">
              <th className="px-6 py-4">Customer Name</th>
              <th className="px-6 py-4">Contact Info</th>
              <th className="px-6 py-4">Billing Address</th>
              <th className="px-6 py-4">Registered Date</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {filteredCustomers.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-zinc-500 dark:text-zinc-400">
                  No customers found matching search filters.
                </td>
              </tr>
            ) : (
              filteredCustomers.map((c) => (
                <tr key={c.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-950/20 transition-colors">
                  <td className="px-6 py-4">
                    <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 block">
                      {c.name}
                    </span>
                  </td>
                  <td className="px-6 py-4 space-y-1">
                    <div className="flex items-center gap-1.5 text-xs text-zinc-600 dark:text-zinc-400">
                      <Phone className="h-3.5 w-3.5 text-zinc-400" />
                      <span>{c.phone}</span>
                    </div>
                    {c.email && (
                      <div className="flex items-center gap-1.5 text-xs text-zinc-500">
                        <Mail className="h-3.5 w-3.5 text-zinc-400" />
                        <span className="truncate">{c.email}</span>
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    {c.address ? (
                      <div className="flex items-start gap-1.5 text-xs text-zinc-600 dark:text-zinc-400 max-w-xs line-clamp-2">
                        <MapPin className="h-3.5 w-3.5 text-zinc-400 shrink-0 mt-0.5" />
                        <span>{c.address}</span>
                      </div>
                    ) : (
                      <span className="text-xs text-zinc-400">-</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-xs text-zinc-500 dark:text-zinc-400">
                    {new Date(c.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => openHistoryModal(c.id)}
                        disabled={historyLoading}
                        className="p-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 rounded-lg transition-all duration-200"
                        title="View Quotation History"
                      >
                        <History className="h-4 w-4" />
                      </button>

                      <button
                        onClick={() => openEditModal(c)}
                        className="p-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 rounded-lg transition-all duration-200"
                        title="Edit Customer Details"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>

                      <button
                        onClick={() => setDeletingId(c.id)}
                        className="p-1.5 hover:bg-rose-50 dark:hover:bg-rose-950/20 text-zinc-500 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg transition-all duration-200"
                        title="Delete Customer Profile"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Customer Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 animate-in fade-in-50">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl max-w-md w-full shadow-xl overflow-hidden">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
                {editingCustomer ? "Edit Customer" : "Add Customer"}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form
              onSubmit={handleFormSubmit}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  const target = e.target as HTMLElement;
                  if (target.tagName === "INPUT" || target.tagName === "SELECT") {
                    if (target.tagName === "INPUT" && (target as HTMLInputElement).type === "submit") {
                      return;
                    }
                    e.preventDefault();
                    const form = e.currentTarget;
                    const index = Array.prototype.indexOf.call(form.elements, target);
                    for (let i = index + 1; i < form.elements.length; i++) {
                      const nextEl = form.elements[i] as HTMLElement;
                      if (
                        (nextEl.tagName === "INPUT" ||
                          nextEl.tagName === "SELECT" ||
                          nextEl.tagName === "TEXTAREA") &&
                        !(nextEl as any).disabled
                      ) {
                        nextEl.focus();
                        break;
                      }
                    }
                  }
                }
              }}
              className="p-6 space-y-4"
            >
              {/* Customer Name */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5">
                  Customer / Company Name *
                </label>
                <input
                  type="text"
                  placeholder="e.g. John Doe / ABC Corp"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 border border-zinc-200 dark:border-zinc-800 rounded-lg text-sm bg-zinc-50 dark:bg-zinc-950 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                  required
                  autoFocus
                />
              </div>

              {/* Phone & Email Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5">
                    Phone Number *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 01850-158889"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3 py-2 border border-zinc-200 dark:border-zinc-800 rounded-lg text-sm bg-zinc-50 dark:bg-zinc-950 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    placeholder="e.g. name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2 border border-zinc-200 dark:border-zinc-800 rounded-lg text-sm bg-zinc-50 dark:bg-zinc-950 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                  />
                </div>
              </div>

              {/* Address */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5">
                  Billing Address
                </label>
                <input
                  type="text"
                  placeholder="Street address, City, Postal Code"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-3 py-2 border border-zinc-200 dark:border-zinc-800 rounded-lg text-sm bg-zinc-50 dark:bg-zinc-950 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-200 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 rounded-lg text-sm font-medium transition-all duration-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={modalLoading}
                  className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-50 dark:hover:bg-zinc-200 dark:text-zinc-950 text-white rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2 disabled:opacity-50"
                >
                  {modalLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                  {editingCustomer ? "Save Changes" : "Create Customer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Quotation History Drawer / Modal */}
      {activeHistoryCustomer && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 animate-in fade-in-50">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl max-w-2xl w-full shadow-xl overflow-hidden flex flex-col max-h-[85vh]">
            {/* Header */}
            <div className="px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
                  Quotation History
                </h3>
                <p className="text-xs text-zinc-500">
                  Customer: <span className="font-semibold">{activeHistoryCustomer.name}</span> • {activeHistoryCustomer.phone}
                </p>
              </div>
              <button
                onClick={() => setActiveHistoryCustomer(null)}
                className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* List */}
            <div className="p-6 overflow-y-auto flex-1 space-y-4">
              {activeHistoryCustomer.quotations?.length === 0 ? (
                <p className="text-center text-sm text-zinc-500 py-8">
                  No quotations created for this customer yet.
                </p>
              ) : (
                <div className="border border-zinc-200 dark:border-zinc-800 rounded-lg overflow-hidden">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead className="bg-zinc-50 dark:bg-zinc-950 text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase">
                      <tr>
                        <th className="px-4 py-3">Quotation No.</th>
                        <th className="px-4 py-3">Date</th>
                        <th className="px-4 py-3 text-right">Grand Total</th>
                        <th className="px-4 py-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                      {activeHistoryCustomer.quotations.map((q: any) => (
                        <tr key={q.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-950/20">
                          <td className="px-4 py-3 font-mono text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                            {q.quotationNumber}
                          </td>
                          <td className="px-4 py-3 text-xs text-zinc-500">
                            {new Date(q.quotationDate).toLocaleDateString()}
                          </td>
                          <td className="px-4 py-3 text-right font-mono font-medium text-zinc-900 dark:text-zinc-100">
                            {formatBDT(q.grandTotal)}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <Link
                              href={`/quotations/view/${q.id}`}
                              className="inline-flex items-center gap-1 text-xs text-emerald-600 hover:text-emerald-500 font-medium"
                              onClick={() => setActiveHistoryCustomer(null)}
                            >
                              View
                              <ExternalLink className="h-3 w-3" />
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-zinc-200 dark:border-zinc-800 text-right bg-zinc-50 dark:bg-zinc-950">
              <button
                type="button"
                onClick={() => setActiveHistoryCustomer(null)}
                className="px-4 py-2 bg-zinc-900 text-white dark:bg-zinc-50 dark:text-zinc-950 hover:bg-zinc-800 dark:hover:bg-zinc-200 rounded-lg text-sm font-medium transition-all"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 animate-in fade-in-50">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 max-w-sm w-full shadow-xl">
            <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
              Confirm Delete Customer
            </h3>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-2">
              Are you sure you want to delete this customer? This will fail if the customer has existing quotation history.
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
