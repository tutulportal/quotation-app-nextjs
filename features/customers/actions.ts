"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function getCustomers(search?: string) {
  try {
    const whereClause: any = {};

    if (search) {
      whereClause.OR = [
        { name: { contains: search } },
        { phone: { contains: search } },
        { email: { contains: search } },
      ];
    }

    return await prisma.customer.findMany({
      where: whereClause,
      orderBy: { name: "asc" },
    });
  } catch (error) {
    console.error("Failed to fetch customers:", error);
    throw new Error("Failed to fetch customers");
  }
}

export async function getCustomerById(id: string) {
  try {
    return await prisma.customer.findUnique({
      where: { id },
      include: {
        quotations: {
          orderBy: { createdAt: "desc" },
        },
      },
    });
  } catch (error) {
    console.error("Failed to fetch customer by ID:", error);
    throw new Error("Failed to fetch customer by ID");
  }
}

export async function createCustomer(data: {
  name: string;
  phone: string;
  address?: string;
  email?: string;
}) {
  try {
    if (!data.name.trim()) throw new Error("Customer name is required");
    if (!data.phone.trim()) throw new Error("Phone number is required");

    const customer = await prisma.customer.create({
      data: {
        name: data.name.trim(),
        phone: data.phone.trim(),
        address: data.address?.trim() || null,
        email: data.email?.trim() || null,
      },
    });
    revalidatePath("/customers");
    return customer;
  } catch (error: any) {
    console.error("Failed to create customer:", error);
    throw new Error(error.message || "Failed to create customer");
  }
}

export async function updateCustomer(
  id: string,
  data: {
    name: string;
    phone: string;
    address?: string;
    email?: string;
  }
) {
  try {
    if (!data.name.trim()) throw new Error("Customer name is required");
    if (!data.phone.trim()) throw new Error("Phone number is required");

    const customer = await prisma.customer.update({
      where: { id },
      data: {
        name: data.name.trim(),
        phone: data.phone.trim(),
        address: data.address?.trim() || null,
        email: data.email?.trim() || null,
      },
    });
    revalidatePath("/customers");
    revalidatePath("/quotations");
    return customer;
  } catch (error: any) {
    console.error("Failed to update customer:", error);
    throw new Error(error.message || "Failed to update customer");
  }
}

export async function deleteCustomer(id: string) {
  try {
    const customer = await prisma.customer.delete({
      where: { id },
    });
    revalidatePath("/customers");
    return customer;
  } catch (error: any) {
    console.error("Failed to delete customer:", error);
    throw new Error("Failed to delete customer. It might be referenced by active quotations.");
  }
}
