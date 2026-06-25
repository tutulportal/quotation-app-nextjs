"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { 
  Plus, 
  Trash2, 
  ArrowUp, 
  ArrowDown, 
  Save, 
  X, 
  UserPlus, 
  UserCheck,
  Search, 
  Loader2 
} from "lucide-react";
import { useToast } from "@/components/ToastProvider";
import { createQuotation, updateQuotation } from "@/features/quotations/actions";

interface Category {
  id: string;
  name: string;
}

interface Product {
  id: string;
  name: string;
  categoryId: string;
  defaultPrice: number;
  description: string | null;
}

interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  address: string | null;
}

interface QuotationItemInput {
  id: string; // client-side unique id
  categoryId: string;
  productName: string;
  qty: number;
  unitPrice: number;
  total: number;
}

interface QuotationFormProps {
  initialQuotation?: any; // If editing
  categories: Category[];
  products: Product[];
  customers: Customer[];
}

export default function QuotationForm({
  initialQuotation,
  categories,
  products,
  customers,
}: QuotationFormProps) {
  const router = useRouter();
  const { showToast } = useToast();

  const isEditMode = !!initialQuotation;

  // ----------------------------------------------------
  // Customer State
  // ----------------------------------------------------
  const [customerId, setCustomerId] = useState<string | undefined>(
    initialQuotation?.customerId || undefined
  );
  const [customerName, setCustomerName] = useState(initialQuotation?.customer?.name || "");
  const [customerPhone, setCustomerPhone] = useState(initialQuotation?.customer?.phone || "");
  const [customerEmail, setCustomerEmail] = useState(initialQuotation?.customer?.email || "");
  const [customerAddress, setCustomerAddress] = useState(initialQuotation?.customer?.address || "");
  
  const [showCustomerSuggestions, setShowCustomerSuggestions] = useState(false);
  const customerSuggestionsRef = useRef<HTMLDivElement>(null);

  // Filter customers matching customerPhone (only if we haven't selected one yet)
  const filteredCustomers = customers.filter(
    (c) =>
      c.phone.includes(customerPhone) ||
      c.name.toLowerCase().includes(customerPhone.toLowerCase())
  );

  const handleSelectCustomer = (c: Customer) => {
    setCustomerId(c.id);
    setCustomerName(c.name);
    setCustomerPhone(c.phone);
    setCustomerEmail(c.email || "");
    setCustomerAddress(c.address || "");
    setShowCustomerSuggestions(false);
    setCustomerSugIndex(-1);
    showToast(`Linked existing customer: ${c.name}`, "info");
  };

  const handleClearCustomer = () => {
    setCustomerId(undefined);
    setCustomerName("");
    setCustomerPhone("");
    setCustomerEmail("");
    setCustomerAddress("");
  };

  // ----------------------------------------------------
  // Date & Validity States
  // ----------------------------------------------------
  // Format Date to YYYY-MM-DD
  const formatDateString = (d: Date) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  };

  const [quotationDate, setQuotationDate] = useState(
    initialQuotation
      ? formatDateString(new Date(initialQuotation.quotationDate))
      : formatDateString(new Date())
  );
  const [validityText, setValidityText] = useState(
    initialQuotation?.validityText || "Quotation Valid For 48 Hours"
  );

  // ----------------------------------------------------
  // Quotation Items State
  // ----------------------------------------------------
  const [items, setItems] = useState<QuotationItemInput[]>(
    initialQuotation
      ? initialQuotation.items.map((it: any) => ({
          id: it.id,
          categoryId: it.categoryId,
          productName: it.productName,
          qty: it.qty,
          unitPrice: it.unitPrice,
          total: it.total,
        }))
      : [
          {
            id: Math.random().toString(),
            categoryId: categories[0]?.id || "",
            productName: "",
            qty: 1,
            unitPrice: 0,
            total: 0,
          },
        ]
  );

  // Active suggestions state for products
  const [activeProductSugRowId, setActiveProductSugRowId] = useState<string | null>(null);
  const [productSearch, setProductSearch] = useState("");
  const productSuggestionsRef = useRef<HTMLDivElement>(null);
  const [productSugIndex, setProductSugIndex] = useState<number>(-1);
  const [customerSugIndex, setCustomerSugIndex] = useState<number>(-1);

  // Focus tracking for new rows
  const tableContainerRef = useRef<HTMLDivElement>(null);
  const [prevItemsCount, setPrevItemsCount] = useState(items.length);

  useEffect(() => {
    if (items.length > prevItemsCount) {
      setTimeout(() => {
        if (tableContainerRef.current) {
          const inputs = tableContainerRef.current.querySelectorAll('input[placeholder="Type product name or custom item..."]');
          if (inputs.length > 0) {
            const lastInput = inputs[inputs.length - 1] as HTMLInputElement;
            lastInput.focus();
            lastInput.scrollIntoView({ behavior: "smooth", block: "nearest" });
          }
        }
      }, 50);
    }
    setPrevItemsCount(items.length);
  }, [items.length, prevItemsCount]);

  // ----------------------------------------------------
  // Pricing / Totals State
  // ----------------------------------------------------
  const [vatRate, setVatRate] = useState<number>(initialQuotation?.vatRate || 0);
  const [taxRate, setTaxRate] = useState<number>(initialQuotation?.taxRate || 0);
  const [discount, setDiscount] = useState<number>(initialQuotation?.discount || 0);

  const [subtotal, setSubtotal] = useState(0);
  const [vatAmount, setVatAmount] = useState(0);
  const [taxAmount, setTaxAmount] = useState(0);
  const [grandTotal, setGrandTotal] = useState(0);

  const [loading, setLoading] = useState(false);

  // ----------------------------------------------------
  // Side Effect Calculations
  // ----------------------------------------------------
  // Recalculate totals whenever items, VAT, tax, or discount change
  useEffect(() => {
    const calculatedSubtotal = items.reduce((acc, item) => acc + item.qty * item.unitPrice, 0);
    const calculatedVat = calculatedSubtotal * (vatRate / 100);
    const calculatedTax = calculatedSubtotal * (taxRate / 100);
    const calculatedGrand = calculatedSubtotal + calculatedVat + calculatedTax - discount;

    setSubtotal(calculatedSubtotal);
    setVatAmount(calculatedVat);
    setTaxAmount(calculatedTax);
    setGrandTotal(calculatedGrand > 0 ? calculatedGrand : 0);
  }, [items, vatRate, taxRate, discount]);

  // Click outside suggestions
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        customerSuggestionsRef.current &&
        !customerSuggestionsRef.current.contains(event.target as Node)
      ) {
        setShowCustomerSuggestions(false);
      }
      if (
        productSuggestionsRef.current &&
        !productSuggestionsRef.current.contains(event.target as Node)
      ) {
        setActiveProductSugRowId(null);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Scroll customer suggestion into view
  useEffect(() => {
    if (customerSuggestionsRef.current && customerSugIndex >= 0) {
      const activeEl = customerSuggestionsRef.current.children[customerSugIndex] as HTMLElement;
      if (activeEl) {
        activeEl.scrollIntoView({ block: "nearest" });
      }
    }
  }, [customerSugIndex]);

  // Scroll product suggestion into view
  useEffect(() => {
    if (productSuggestionsRef.current && productSugIndex >= 0) {
      const activeEl = productSuggestionsRef.current.children[productSugIndex] as HTMLElement;
      if (activeEl) {
        activeEl.scrollIntoView({ block: "nearest" });
      }
    }
  }, [productSugIndex]);

  // ----------------------------------------------------
  // Item Operations
  // ----------------------------------------------------
  const handleAddItemRow = () => {
    setItems((prev) => [
      ...prev,
      {
        id: Math.random().toString(),
        categoryId: categories[0]?.id || "",
        productName: "",
        qty: 1,
        unitPrice: 0,
        total: 0,
      },
    ]);
  };

  const handleDeleteItemRow = (id: string) => {
    if (items.length === 1) {
      showToast("Quotation must contain at least one item", "warning");
      return;
    }
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleItemChange = (id: string, field: keyof QuotationItemInput, value: any) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;

        const updated = { ...item, [field]: value };
        if (field === "qty" || field === "unitPrice") {
          const q = field === "qty" ? Number(value) : item.qty;
          const p = field === "unitPrice" ? Number(value) : item.unitPrice;
          updated.total = q * p;
        }
        return updated;
      })
    );
  };

  const moveRowUp = (index: number) => {
    if (index === 0) return;
    setItems((prev) => {
      const copy = [...prev];
      const temp = copy[index];
      copy[index] = copy[index - 1];
      copy[index - 1] = temp;
      return copy;
    });
  };

  const moveRowDown = (index: number) => {
    if (index === items.length - 1) return;
    setItems((prev) => {
      const copy = [...prev];
      const temp = copy[index];
      copy[index] = copy[index + 1];
      copy[index + 1] = temp;
      return copy;
    });
  };

  // ----------------------------------------------------
  // Product Autocomplete Helpers
  // ----------------------------------------------------
  const getFilteredProducts = (categoryId: string) => {
    return products.filter(
      (p) =>
        p.categoryId === categoryId &&
        p.name.toLowerCase().includes(productSearch.toLowerCase())
    );
  };

  const handleSelectProduct = (rowId: string, prod: Product) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== rowId) return item;
        return {
          ...item,
          productName: prod.name,
          unitPrice: prod.defaultPrice,
          total: item.qty * prod.defaultPrice,
        };
      })
    );
    setActiveProductSugRowId(null);
    setProductSearch("");
    setProductSugIndex(-1);
  };

  const handleProductKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    rowId: string,
    filteredProds: Product[]
  ) => {
    if (activeProductSugRowId !== rowId || filteredProds.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setProductSugIndex((prev) => {
        const nextIndex = prev + 1;
        return nextIndex < filteredProds.length ? nextIndex : prev;
      });
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setProductSugIndex((prev) => {
        const nextIndex = prev - 1;
        return nextIndex >= 0 ? nextIndex : -1;
      });
    } else if (e.key === "Enter") {
      if (productSugIndex >= 0 && productSugIndex < filteredProds.length) {
        e.preventDefault();
        handleSelectProduct(rowId, filteredProds[productSugIndex]);
      }
    } else if (e.key === "Escape") {
      setActiveProductSugRowId(null);
    }
  };

  const handleCustomerKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    filteredCusts: Customer[]
  ) => {
    if (!showCustomerSuggestions || filteredCusts.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setCustomerSugIndex((prev) => {
        const nextIndex = prev + 1;
        return nextIndex < filteredCusts.length ? nextIndex : prev;
      });
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setCustomerSugIndex((prev) => {
        const nextIndex = prev - 1;
        return nextIndex >= 0 ? nextIndex : -1;
      });
    } else if (e.key === "Enter") {
      if (customerSugIndex >= 0 && customerSugIndex < filteredCusts.length) {
        e.preventDefault();
        e.stopPropagation();
        handleSelectCustomer(filteredCusts[customerSugIndex]);
      }
    } else if (e.key === "Escape") {
      setShowCustomerSuggestions(false);
    }
  };

  // ----------------------------------------------------
  // Save Operations
  // ----------------------------------------------------
  const handleSave = async (status: "DRAFT" | "FINAL") => {
    if (!customerName.trim()) {
      return showToast("Customer name is required", "warning");
    }
    if (!customerPhone.trim()) {
      return showToast("Customer phone is required", "warning");
    }
    
    // Validate rows
    const invalidItem = items.find((it) => !it.productName.trim() || it.qty <= 0);
    if (invalidItem) {
      return showToast("Please check that all items have names and quantities > 0", "warning");
    }

    setLoading(true);
    try {
      const payload = {
        customer: {
          id: customerId,
          name: customerName,
          phone: customerPhone,
          email: customerEmail || undefined,
          address: customerAddress || undefined,
        },
        quotationDate,
        validityText,
        status,
        subtotal,
        vatRate,
        vatAmount,
        taxRate,
        taxAmount,
        discount,
        grandTotal,
        items: items.map((it) => ({
          categoryId: it.categoryId,
          productName: it.productName,
          qty: it.qty,
          unitPrice: it.unitPrice,
        })),
      };

      if (isEditMode) {
        await updateQuotation(initialQuotation.id, payload);
        showToast(`Quotation updated successfully as ${status}`, "success");
      } else {
        await createQuotation(payload);
        showToast(`Quotation created successfully as ${status}`, "success");
      }

      router.push("/quotations");
      router.refresh();
    } catch (error: any) {
      showToast(error.message || "Failed to save quotation", "error");
    } finally {
      setLoading(false);
    }
  };

  const formatBDT = (amount: number) => {
    const formatted = new Intl.NumberFormat("en-BD", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
    return `${formatted}/=`;
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter") {
      const target = e.target as HTMLElement;
      if (
        target.tagName === "INPUT" ||
        target.tagName === "SELECT" ||
        target.tagName === "TEXTAREA"
      ) {
        if (target.tagName === "TEXTAREA") return;
        if (
          target.tagName === "INPUT" &&
          ((target as HTMLInputElement).type === "submit" ||
            (target as HTMLInputElement).type === "button")
        ) {
          return;
        }

        e.preventDefault();
        const container = e.currentTarget;
        const inputs = Array.from(
          container.querySelectorAll("input, select, textarea")
        ).filter((el) => {
          return !(el as any).disabled && (el as any).tabIndex !== -1;
        }) as HTMLElement[];

        const index = inputs.indexOf(target);
        if (index !== -1 && index < inputs.length - 1) {
          inputs[index + 1].focus();
        }
      }
    }
  };

  return (
    <div className="space-y-6" onKeyDown={handleKeyDown}>
      {/* 2-Column top grid: Customer Details & Settings */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Customer Information Panel */}
        <div className="lg:col-span-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-zinc-150 dark:border-zinc-800 pb-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300 flex items-center gap-2">
              {customerId ? (
                <UserCheck className="h-4.5 w-4.5 text-emerald-500" />
              ) : (
                <UserPlus className="h-4.5 w-4.5 text-zinc-400" />
              )}
              Customer Information
            </h3>
            {customerId ? (
              <button
                type="button"
                onClick={handleClearCustomer}
                className="text-xs text-rose-600 hover:text-rose-500 font-semibold"
              >
                Change Customer
              </button>
            ) : (
              <span className="text-[10px] text-zinc-400 font-semibold uppercase bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 rounded border border-zinc-200 dark:border-zinc-700">
                New Customer
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Phone Number with Suggestions */}
            <div className="relative">
              <label className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 mb-1">
                Phone Number *
              </label>
              <input
                type="text"
                placeholder="Type phone number to search or create..."
                value={customerPhone}
                onChange={(e) => {
                  setCustomerPhone(e.target.value);
                  if (customerId) setCustomerId(undefined); // Unlink if they start typing manually
                  setShowCustomerSuggestions(true);
                  setCustomerSugIndex(-1);
                }}
                onFocus={() => {
                  setShowCustomerSuggestions(true);
                  setCustomerSugIndex(-1);
                }}
                onKeyDown={(e) => handleCustomerKeyDown(e, filteredCustomers)}
                className="w-full px-3 py-2 border border-zinc-200 dark:border-zinc-800 rounded-lg text-sm bg-zinc-50 dark:bg-zinc-950 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-medium text-zinc-800 dark:text-zinc-100"
                required
              />

              {/* Suggestions Popup */}
              {showCustomerSuggestions && customerPhone && filteredCustomers.length > 0 && (
                <div
                  ref={customerSuggestionsRef}
                  className="absolute z-10 w-full mt-1.5 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg shadow-xl max-h-56 overflow-y-auto divide-y divide-zinc-150 dark:divide-zinc-850 animate-none"
                >
                  {filteredCustomers.map((c, cIdx) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => handleSelectCustomer(c)}
                      className={`w-full text-left px-4 py-2 text-xs font-medium text-zinc-700 dark:text-zinc-350 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors flex flex-col ${
                        customerSugIndex === cIdx ? "bg-emerald-50 dark:bg-emerald-950/30 border-l-2 border-emerald-500" : ""
                      }`}
                    >
                      <div className="font-semibold text-zinc-900 dark:text-zinc-100">
                        Phone: {c.phone}
                      </div>
                      <div className="text-[10px] text-zinc-550 dark:text-zinc-400">
                        Customer: {c.name} {c.email ? `• Email: ${c.email}` : ""}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Customer Name / Company */}
            <div>
              <label className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 mb-1">
                Customer Name / Company *
              </label>
              <input
                type="text"
                placeholder="Customer name is required..."
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full px-3 py-2 border border-zinc-200 dark:border-zinc-800 rounded-lg text-sm bg-zinc-50 dark:bg-zinc-950 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-medium text-zinc-800 dark:text-zinc-100"
                required
              />
            </div>

            {/* Email Address */}
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 mb-1">
                Email Address
              </label>
              <input
                type="email"
                placeholder="Optional email address..."
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                className="w-full px-3 py-2 border border-zinc-200 dark:border-zinc-800 rounded-lg text-sm bg-zinc-50 dark:bg-zinc-950 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-medium text-zinc-800 dark:text-zinc-100"
              />
            </div>

            {/* Billing Address */}
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 mb-1">
                Address
              </label>
              <input
                type="text"
                placeholder="Billing address..."
                value={customerAddress}
                onChange={(e) => setCustomerAddress(e.target.value)}
                className="w-full px-3 py-2 border border-zinc-200 dark:border-zinc-800 rounded-lg text-sm bg-zinc-50 dark:bg-zinc-950 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-medium text-zinc-800 dark:text-zinc-100"
              />
            </div>
          </div>
        </div>

        {/* Invoice Metadata Panel */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 shadow-sm space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300 border-b border-zinc-150 dark:border-zinc-800 pb-3">
            Quotation Details
          </h3>

          {/* Date Selector */}
          <div>
            <label className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 mb-1">
              Quotation Date
            </label>
            <input
              type="date"
              value={quotationDate}
              onChange={(e) => setQuotationDate(e.target.value)}
              className="w-full px-3 py-2 border border-zinc-200 dark:border-zinc-800 rounded-lg text-sm bg-zinc-50 dark:bg-zinc-950 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-medium text-zinc-800 dark:text-zinc-100 cursor-pointer"
              required
            />
          </div>

          {/* Validity Notice */}
          <div>
            <label className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 mb-1">
              Validity Text
            </label>
            <input
              type="text"
              placeholder="e.g. Quotation Valid For 48 Hours"
              value={validityText}
              onChange={(e) => setValidityText(e.target.value)}
              className="w-full px-3 py-2 border border-zinc-200 dark:border-zinc-800 rounded-lg text-sm bg-zinc-50 dark:bg-zinc-950 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-medium text-zinc-800 dark:text-zinc-100"
              required
            />
          </div>

          {/* Info Banner */}
          <div className="p-3 bg-zinc-50 dark:bg-zinc-950 rounded-lg border border-zinc-150 dark:border-zinc-800 text-[11px] text-zinc-500">
            <span className="font-semibold block text-zinc-700 dark:text-zinc-400 mb-1">
              Quotation Coding Format:
            </span>
            Quotation Numbers automatically generate based on the date. Example: <span className="font-mono">TWBD-20260625-0001</span>
          </div>
        </div>
      </div>

      {/* Quotation Item List Table */}
      <div 
        ref={tableContainerRef}
        className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-sm overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
          <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300">
            Line Items
          </h3>
          <button
            type="button"
            onClick={handleAddItemRow}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold transition-all"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Row
          </button>
        </div>

        <div className="overflow-x-auto min-h-[280px]">
          <table className="w-full border-collapse text-left text-sm min-w-[700px]">
            <thead>
              <tr className="bg-zinc-50 dark:bg-zinc-950 text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider border-b border-zinc-200 dark:border-zinc-800">
                <th className="px-4 py-3 w-16 text-center">Move</th>
                <th className="px-4 py-3 w-48">Category</th>
                <th className="px-4 py-3">Product Name / Custom Entry</th>
                <th className="px-4 py-3 w-24">Qty</th>
                <th className="px-4 py-3 w-36">Unit Price (৳)</th>
                <th className="px-4 py-3 w-32 text-right">Total (৳)</th>
                <th className="px-4 py-3 w-12 text-center"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {items.map((item, index) => {
                const filteredProducts = getFilteredProducts(item.categoryId);

                return (
                  <tr key={item.id} className="hover:bg-zinc-50/20 dark:hover:bg-zinc-950/10">
                    {/* Move controls */}
                    <td className="px-4 py-3 text-center">
                      <div className="flex flex-col items-center justify-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveRowUp(index)}
                          disabled={index === 0}
                          className="p-0.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-250 disabled:opacity-30 rounded transition-all"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveRowDown(index)}
                          disabled={index === items.length - 1}
                          className="p-0.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-250 disabled:opacity-30 rounded transition-all"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>

                    {/* Category Dropdown */}
                    <td className="px-4 py-3">
                      <select
                        value={item.categoryId}
                        onChange={(e) => {
                          handleItemChange(item.id, "categoryId", e.target.value);
                          // Reset product name if category changes
                          handleItemChange(item.id, "productName", "");
                          handleItemChange(item.id, "unitPrice", 0);
                        }}
                        className="w-full px-2 py-1.5 border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs bg-zinc-50 dark:bg-zinc-950 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500 cursor-pointer"
                      >
                        {categories.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.name}
                          </option>
                        ))}
                      </select>
                    </td>

                    {/* Product Name Autocomplete */}
                    <td className="px-4 py-3 relative">
                      <div className="relative">
                        <input
                          type="text"
                          placeholder="Type product name or custom item..."
                          value={item.productName}
                          onChange={(e) => {
                            handleItemChange(item.id, "productName", e.target.value);
                            setProductSearch(e.target.value);
                            setActiveProductSugRowId(item.id);
                            setProductSugIndex(-1);
                          }}
                          onFocus={() => {
                            setProductSearch(item.productName);
                            setActiveProductSugRowId(item.id);
                            setProductSugIndex(-1);
                          }}
                          onKeyDown={(e) => handleProductKeyDown(e, item.id, filteredProducts)}
                          className="w-full px-3 py-1.5 border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs bg-zinc-50 dark:bg-zinc-950 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium text-zinc-855 dark:text-zinc-100"
                        />
                      </div>

                      {/* Product Suggestions Menu */}
                      {activeProductSugRowId === item.id && filteredProducts.length > 0 && (
                        <div
                          ref={productSuggestionsRef}
                          className="absolute z-20 left-4 right-4 mt-1 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg shadow-xl max-h-48 overflow-y-auto divide-y divide-zinc-150 dark:divide-zinc-850 animate-none"
                        >
                          {filteredProducts.map((p, pIdx) => (
                            <button
                              key={p.id}
                              type="button"
                              onClick={() => handleSelectProduct(item.id, p)}
                              className={`w-full text-left px-3 py-2 text-xs hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors flex items-center justify-between ${
                                productSugIndex === pIdx ? "bg-emerald-50 dark:bg-emerald-950/30 border-l-2 border-emerald-500" : ""
                              }`}
                            >
                              <span className="font-semibold text-zinc-900 dark:text-zinc-100 truncate flex-1 pr-2">
                                {p.name}
                              </span>
                              <span className="font-mono text-[10px] bg-zinc-100 dark:bg-zinc-800 text-zinc-650 dark:text-zinc-400 px-1.5 py-0.5 rounded shrink-0 border border-zinc-200 dark:border-zinc-700">
                                {formatBDT(p.defaultPrice)}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}
                    </td>

                    {/* Qty Input */}
                    <td className="px-4 py-3">
                      <input
                        type="number"
                        min="1"
                        value={item.qty}
                        onChange={(e) => handleItemChange(item.id, "qty", Math.max(1, parseInt(e.target.value, 10) || 0))}
                        className="w-full px-2 py-1.5 border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs bg-zinc-50 dark:bg-zinc-950 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500 text-center font-mono font-medium"
                      />
                    </td>

                    {/* Unit Price Input */}
                    <td className="px-4 py-3">
                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={item.unitPrice}
                        onChange={(e) => handleItemChange(item.id, "unitPrice", parseFloat(e.target.value) || 0)}
                        className="w-full px-2 py-1.5 border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs bg-zinc-50 dark:bg-zinc-950 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500 font-mono text-right font-medium"
                      />
                    </td>

                    {/* Row Total */}
                    <td className="px-4 py-3 text-right font-mono font-semibold text-zinc-900 dark:text-zinc-100">
                      {formatBDT(item.qty * item.unitPrice)}
                    </td>

                    {/* Delete Item Button */}
                    <td className="px-4 py-3 text-center">
                      <button
                        type="button"
                        onClick={() => handleDeleteItemRow(item.id)}
                        className="p-1 hover:bg-rose-50 dark:hover:bg-rose-950/20 text-zinc-400 hover:text-rose-600 dark:hover:text-rose-450 rounded-md transition-all"
                        title="Delete line"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="p-4 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-950/20 flex justify-center">
          <button
            type="button"
            onClick={handleAddItemRow}
            className="inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-sm font-bold transition-all shadow-md hover:shadow-lg active:scale-95 cursor-pointer"
          >
            <Plus className="h-4.5 w-4.5" />
            Add New Item Row
          </button>
        </div>
      </div>

      {/* Pricing panel & Action panel */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
        {/* Notes/Instructions */}
        <div className="md:col-span-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 shadow-sm text-xs text-zinc-500 space-y-2">
          <h4 className="font-bold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider text-[10px]">
            Input instructions
          </h4>
          <ul className="list-disc pl-4 space-y-1.5">
            <li>Type in <b>Customer Name</b> to autocomplete search previous customer registries. Phone, Email, and Address will load automatically.</li>
            <li>Change a row's <b>Category</b> to filter matching items in the searchable product list.</li>
            <li>Typing in <b>Product Name</b> suggests entries from the catalog. Selecting a match auto-fills the price. Custom products can be typed freely.</li>
            <li>Calculations for VAT, Tax, and Discount auto-apply dynamically.</li>
          </ul>
        </div>

        {/* Pricing calculations summary panel */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 shadow-sm space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300 border-b border-zinc-150 dark:border-zinc-800 pb-3">
            Pricing Calculation
          </h3>

          <div className="space-y-3.5 text-sm font-medium">
            {/* Subtotal */}
            <div className="flex justify-between items-center text-zinc-600 dark:text-zinc-400">
              <span>Sub Total</span>
              <span className="font-mono text-zinc-950 dark:text-white font-semibold">
                {formatBDT(subtotal)}
              </span>
            </div>

            {/* VAT Rate */}
            <div className="flex justify-between items-center text-zinc-600 dark:text-zinc-400 gap-4">
              <span>VAT Rate (%)</span>
              <div className="flex items-center gap-1.5 max-w-[100px]">
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={vatRate === 0 ? "" : vatRate}
                  onChange={(e) => setVatRate(Math.max(0, Math.min(100, parseFloat(e.target.value) || 0)))}
                  placeholder="0"
                  className="w-full px-2 py-1.5 border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs bg-zinc-50 dark:bg-zinc-950 focus:bg-white text-right font-mono"
                />
              </div>
            </div>
            {vatRate > 0 && (
              <div className="flex justify-between items-center text-xs text-zinc-500 font-medium pl-4 -mt-2">
                <span>VAT Amount</span>
                <span className="font-mono">{formatBDT(vatAmount)}</span>
              </div>
            )}

            {/* Tax Rate */}
            <div className="flex justify-between items-center text-zinc-600 dark:text-zinc-400 gap-4">
              <span>Tax Rate (%)</span>
              <div className="flex items-center gap-1.5 max-w-[100px]">
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={taxRate === 0 ? "" : taxRate}
                  onChange={(e) => setTaxRate(Math.max(0, Math.min(100, parseFloat(e.target.value) || 0)))}
                  placeholder="0"
                  className="w-full px-2 py-1.5 border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs bg-zinc-50 dark:bg-zinc-950 focus:bg-white text-right font-mono"
                />
              </div>
            </div>
            {taxRate > 0 && (
              <div className="flex justify-between items-center text-xs text-zinc-500 font-medium pl-4 -mt-2">
                <span>Tax Amount</span>
                <span className="font-mono">{formatBDT(taxAmount)}</span>
              </div>
            )}

            {/* Discount */}
            <div className="flex justify-between items-center text-zinc-600 dark:text-zinc-400 gap-4">
              <span>Discount (৳)</span>
              <div className="flex items-center gap-1.5 max-w-[120px]">
                <input
                  type="number"
                  min="0"
                  value={discount === 0 ? "" : discount}
                  onChange={(e) => setDiscount(Math.max(0, parseFloat(e.target.value) || 0))}
                  placeholder="0"
                  className="w-full px-2 py-1.5 border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs bg-zinc-50 dark:bg-zinc-950 focus:bg-white text-right font-mono font-semibold text-rose-600"
                />
              </div>
            </div>

            {/* Grand Total */}
            <div className="flex justify-between items-center border-t border-zinc-200 dark:border-zinc-800 pt-3.5 text-base font-bold text-zinc-900 dark:text-white">
              <span>Grand Total</span>
              <span className="font-mono text-emerald-600 dark:text-emerald-500 text-lg">
                {formatBDT(grandTotal)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Form Action Controls Footer */}
      <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-5 border-t border-zinc-200 dark:border-zinc-800">
        <button
          type="button"
          onClick={() => {
            router.push("/quotations");
            router.refresh();
          }}
          className="w-full sm:w-auto px-5 py-2.5 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 rounded-xl text-sm font-semibold transition-all duration-200"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={() => handleSave("DRAFT")}
          disabled={loading}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 rounded-xl text-sm font-semibold transition-all duration-200 disabled:opacity-50"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          Save as Draft
        </button>
        <button
          type="button"
          onClick={() => handleSave("FINAL")}
          disabled={loading}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-zinc-950 dark:bg-zinc-55 hover:bg-zinc-850 dark:hover:bg-zinc-200 dark:text-zinc-950 text-white rounded-xl text-sm font-semibold transition-all duration-200 disabled:opacity-50 shadow-sm"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          <Save className="h-4 w-4" />
          {isEditMode ? "Save Changes" : "Save Final"}
        </button>
      </div>
    </div>
  );
}
