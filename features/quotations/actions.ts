"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth";

// Helper to format date as YYYYMMDD
const yyyymmdd = (date: Date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}${m}${d}`;
};

// Generates the next sequential quotation number for a given date
async function getNextQuotationNumber(date: Date): Promise<string> {
  const prefix = `TWBD-${yyyymmdd(date)}-`;
  
  // Find all quotations starting with this prefix
  const list = await prisma.quotation.findMany({
    where: {
      quotationNumber: {
        startsWith: prefix,
      },
    },
    select: { quotationNumber: true },
  });

  let maxSeq = 0;
  for (const q of list) {
    const parts = q.quotationNumber.split("-");
    const seqStr = parts[parts.length - 1];
    const seq = parseInt(seqStr, 10);
    if (!isNaN(seq) && seq > maxSeq) {
      maxSeq = seq;
    }
  }

  const nextSeq = String(maxSeq + 1).padStart(4, "0");
  return `${prefix}${nextSeq}`;
}

export async function getQuotations(filters?: {
  query?: string;
  startDate?: string;
  endDate?: string;
}) {
  try {
    const whereClause: any = {};

    if (filters?.query) {
      const q = filters.query.trim();
      whereClause.OR = [
        { quotationNumber: { contains: q } },
        {
          customer: {
            OR: [
              { name: { contains: q } },
              { phone: { contains: q } },
            ],
          },
        },
      ];
    }

    if (filters?.startDate || filters?.endDate) {
      whereClause.quotationDate = {};
      if (filters.startDate) {
        whereClause.quotationDate.gte = new Date(`${filters.startDate}T00:00:00.000Z`);
      }
      if (filters.endDate) {
        whereClause.quotationDate.lte = new Date(`${filters.endDate}T23:59:59.999Z`);
      }
    }

    return await prisma.quotation.findMany({
      where: whereClause,
      include: {
        customer: true,
        items: {
          include: {
            category: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });
  } catch (error) {
    console.error("Failed to fetch quotations:", error);
    throw new Error("Failed to fetch quotations");
  }
}

export async function getQuotationById(id: string) {
  try {
    return await prisma.quotation.findUnique({
      where: { id },
      include: {
        customer: true,
        items: {
          include: {
            category: true,
          },
        },
      },
    });
  } catch (error) {
    console.error("Failed to fetch quotation by ID:", error);
    throw new Error("Failed to fetch quotation details");
  }
}

interface CustomerInput {
  id?: string;
  name: string;
  phone: string;
  address?: string;
  email?: string;
}

interface QuotationItemInput {
  categoryId: string;
  productName: string;
  qty: number;
  unitPrice: number;
}

interface QuotationInput {
  customer: CustomerInput;
  quotationDate: string; // ISO string or YYYY-MM-DD
  validityText: string;
  status: string; // "DRAFT" or "FINAL"
  subtotal: number;
  vatRate: number;
  vatAmount: number;
  taxRate: number;
  taxAmount: number;
  discount: number;
  grandTotal: number;
  items: QuotationItemInput[];
}

export async function createQuotation(data: QuotationInput) {
  try {
    const qDate = new Date(data.quotationDate);
    if (isNaN(qDate.getTime())) throw new Error("Invalid quotation date");
    if (!data.customer.name.trim()) throw new Error("Customer name is required");
    if (!data.customer.phone.trim()) throw new Error("Customer phone is required");
    if (data.items.length === 0) throw new Error("Quotation must have at least one item");

    // Use transaction to ensure consistency
    const result = await prisma.$transaction(async (tx) => {
      // 1. Resolve or Create Customer
      let customerId = data.customer.id;
      if (customerId) {
        // Update existing customer info with new inputs if they are changed
        await tx.customer.update({
          where: { id: customerId },
          data: {
            name: data.customer.name.trim(),
            phone: data.customer.phone.trim(),
            address: data.customer.address?.trim() || null,
            email: data.customer.email?.trim() || null,
          },
        });
      } else {
        // Try to find customer by phone first to avoid duplicates
        const existingCustomer = await tx.customer.findFirst({
          where: { phone: data.customer.phone.trim() },
        });

        if (existingCustomer) {
          customerId = existingCustomer.id;
          await tx.customer.update({
            where: { id: customerId },
            data: {
              name: data.customer.name.trim(),
              address: data.customer.address?.trim() || existingCustomer.address,
              email: data.customer.email?.trim() || existingCustomer.email,
            },
          });
        } else {
          const newCust = await tx.customer.create({
            data: {
              name: data.customer.name.trim(),
              phone: data.customer.phone.trim(),
              address: data.customer.address?.trim() || null,
              email: data.customer.email?.trim() || null,
            },
          });
          customerId = newCust.id;
        }
      }

      // 2. Generate quotation number
      const qNumber = await getNextQuotationNumber(qDate);

      // 3. Create Quotation
      const quotation = await tx.quotation.create({
        data: {
          quotationNumber: qNumber,
          customerId,
          quotationDate: qDate,
          validityText: data.validityText.trim(),
          status: data.status,
          subtotal: data.subtotal,
          vatRate: data.vatRate,
          vatAmount: data.vatAmount,
          taxRate: data.taxRate,
          taxAmount: data.taxAmount,
          discount: data.discount,
          grandTotal: data.grandTotal,
        },
      });

      // 4. Create Quotation Items
      for (const item of data.items) {
        await tx.quotationItem.create({
          data: {
            quotationId: quotation.id,
            categoryId: item.categoryId,
            productName: item.productName.trim(),
            qty: item.qty,
            unitPrice: item.unitPrice,
            total: item.qty * item.unitPrice,
          },
        });
      }

      return quotation;
    });

    revalidatePath("/");
    revalidatePath("/quotations");
    revalidatePath("/customers");
    return result;
  } catch (error: any) {
    console.error("Failed to create quotation:", error);
    throw new Error(error.message || "Failed to create quotation");
  }
}

export async function updateQuotation(id: string, data: QuotationInput) {
  try {
    const qDate = new Date(data.quotationDate);
    if (isNaN(qDate.getTime())) throw new Error("Invalid quotation date");
    if (!data.customer.name.trim()) throw new Error("Customer name is required");
    if (!data.customer.phone.trim()) throw new Error("Customer phone is required");
    if (data.items.length === 0) throw new Error("Quotation must have at least one item");

    const result = await prisma.$transaction(async (tx) => {
      // 1. Resolve customer
      let customerId = data.customer.id;
      if (customerId) {
        await tx.customer.update({
          where: { id: customerId },
          data: {
            name: data.customer.name.trim(),
            phone: data.customer.phone.trim(),
            address: data.customer.address?.trim() || null,
            email: data.customer.email?.trim() || null,
          },
        });
      } else {
        const existingCustomer = await tx.customer.findFirst({
          where: { phone: data.customer.phone.trim() },
        });

        if (existingCustomer) {
          customerId = existingCustomer.id;
          await tx.customer.update({
            where: { id: customerId },
            data: {
              name: data.customer.name.trim(),
              address: data.customer.address?.trim() || existingCustomer.address,
              email: data.customer.email?.trim() || existingCustomer.email,
            },
          });
        } else {
          const newCust = await tx.customer.create({
            data: {
              name: data.customer.name.trim(),
              phone: data.customer.phone.trim(),
              address: data.customer.address?.trim() || null,
              email: data.customer.email?.trim() || null,
            },
          });
          customerId = newCust.id;
        }
      }

      // 2. Fetch original quotation to see if the date has changed
      const original = await tx.quotation.findUnique({
        where: { id },
        select: { quotationDate: true, quotationNumber: true },
      });
      if (!original) throw new Error("Quotation not found");

      let qNumber = original.quotationNumber;
      const dateChanged = 
        original.quotationDate.getFullYear() !== qDate.getFullYear() ||
        original.quotationDate.getMonth() !== qDate.getMonth() ||
        original.quotationDate.getDate() !== qDate.getDate();

      // If the user modified the date, generate a new number appropriate for that date
      if (dateChanged) {
        qNumber = await getNextQuotationNumber(qDate);
      }

      // 3. Update Quotation Header
      const quotation = await tx.quotation.update({
        where: { id },
        data: {
          quotationNumber: qNumber,
          customerId,
          quotationDate: qDate,
          validityText: data.validityText.trim(),
          status: data.status,
          subtotal: data.subtotal,
          vatRate: data.vatRate,
          vatAmount: data.vatAmount,
          taxRate: data.taxRate,
          taxAmount: data.taxAmount,
          discount: data.discount,
          grandTotal: data.grandTotal,
        },
      });

      // 4. Update Quotation Items (Delete old ones and write new ones)
      await tx.quotationItem.deleteMany({
        where: { quotationId: id },
      });

      for (const item of data.items) {
        await tx.quotationItem.create({
          data: {
            quotationId: id,
            categoryId: item.categoryId,
            productName: item.productName.trim(),
            qty: item.qty,
            unitPrice: item.unitPrice,
            total: item.qty * item.unitPrice,
          },
        });
      }

      return quotation;
    });

    revalidatePath("/");
    revalidatePath("/quotations");
    revalidatePath(`/quotations/edit/${id}`);
    revalidatePath(`/quotations/view/${id}`);
    return result;
  } catch (error: any) {
    console.error("Failed to update quotation:", error);
    throw new Error(error.message || "Failed to update quotation");
  }
}

export async function deleteQuotation(id: string) {
  const user = await getCurrentUser();
  if (!user || (user.role !== "admin" && user.role !== "manager")) {
    throw new Error("Unauthorized: Only administrators and managers can delete quotations.");
  }

  try {
    const result = await prisma.quotation.delete({
      where: { id },
    });
    revalidatePath("/");
    revalidatePath("/quotations");
    return result;
  } catch (error: any) {
    console.error("Failed to delete quotation:", error);
    throw new Error(error.message || "Failed to delete quotation");
  }
}

export async function cloneQuotation(id: string) {
  try {
    const source = await prisma.quotation.findUnique({
      where: { id },
      include: {
        items: true,
      },
    });

    if (!source) throw new Error("Quotation not found");

    const today = new Date();
    const qNumber = await getNextQuotationNumber(today);

    const cloned = await prisma.$transaction(async (tx) => {
      // Create new quotation header
      const quotation = await tx.quotation.create({
        data: {
          quotationNumber: qNumber,
          customerId: source.customerId,
          quotationDate: today,
          validityText: source.validityText,
          status: "DRAFT", // Clone as draft
          subtotal: source.subtotal,
          vatRate: source.vatRate,
          vatAmount: source.vatAmount,
          taxRate: source.taxRate,
          taxAmount: source.taxAmount,
          discount: source.discount,
          grandTotal: source.grandTotal,
        },
      });

      // Copy all items
      for (const item of source.items) {
        await tx.quotationItem.create({
          data: {
            quotationId: quotation.id,
            categoryId: item.categoryId,
            productName: item.productName,
            qty: item.qty,
            unitPrice: item.unitPrice,
            total: item.total,
          },
        });
      }

      return quotation;
    });

    revalidatePath("/");
    revalidatePath("/quotations");
    return cloned;
  } catch (error: any) {
    console.error("Failed to clone quotation:", error);
    throw new Error(error.message || "Failed to clone quotation");
  }
}
