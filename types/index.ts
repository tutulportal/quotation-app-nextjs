export interface Customer {
  id: string;
  name: string;
  address?: string | null;
  phone: string;
  email?: string | null;
  createdAt: Date;
}

export interface Category {
  id: string;
  name: string;
}

export interface Product {
  id: string;
  categoryId: string;
  category?: Category;
  name: string;
  defaultPrice: number;
  description?: string | null;
}

export interface Settings {
  id: number;
  companyName: string;
  address: string;
  email: string;
  phone: string;
  website: string;
}

export interface QuotationItem {
  id: string;
  quotationId: string;
  categoryId: string;
  categoryName?: string;
  productName: string;
  qty: number;
  unitPrice: number;
  total: number;
}

export interface Quotation {
  id: string;
  quotationNumber: string;
  customerId: string;
  customer: Customer;
  quotationDate: Date;
  validityText: string;
  status: string;
  subtotal: number;
  vatRate: number;
  vatAmount: number;
  taxRate: number;
  taxAmount: number;
  discount: number;
  grandTotal: number;
  items: QuotationItem[];
  createdAt: Date;
  updatedAt: Date;
}
