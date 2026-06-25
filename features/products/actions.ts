"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function getProducts(search?: string, categoryId?: string) {
  try {
    const whereClause: any = {};

    if (categoryId) {
      whereClause.categoryId = categoryId;
    }

    if (search) {
      whereClause.name = {
        contains: search,
      };
    }

    return await prisma.product.findMany({
      where: whereClause,
      include: {
        category: true,
      },
      orderBy: {
        name: "asc",
      },
    });
  } catch (error) {
    console.error("Failed to fetch products:", error);
    throw new Error("Failed to fetch products");
  }
}

export async function createProduct(data: {
  name: string;
  categoryId: string;
  defaultPrice: number;
  description?: string;
}) {
  try {
    if (!data.name.trim()) throw new Error("Product name is required");
    if (!data.categoryId) throw new Error("Category is required");
    if (data.defaultPrice < 0) throw new Error("Price cannot be negative");

    const product = await prisma.product.create({
      data: {
        name: data.name.trim(),
        categoryId: data.categoryId,
        defaultPrice: data.defaultPrice,
        description: data.description?.trim() || null,
      },
    });
    revalidatePath("/products");
    revalidatePath("/quotations");
    return product;
  } catch (error: any) {
    console.error("Failed to create product:", error);
    throw new Error(error.message || "Failed to create product");
  }
}

export async function updateProduct(
  id: string,
  data: {
    name: string;
    categoryId: string;
    defaultPrice: number;
    description?: string;
  }
) {
  try {
    if (!data.name.trim()) throw new Error("Product name is required");
    if (!data.categoryId) throw new Error("Category is required");
    if (data.defaultPrice < 0) throw new Error("Price cannot be negative");

    const product = await prisma.product.update({
      where: { id },
      data: {
        name: data.name.trim(),
        categoryId: data.categoryId,
        defaultPrice: data.defaultPrice,
        description: data.description?.trim() || null,
      },
    });
    revalidatePath("/products");
    revalidatePath("/quotations");
    return product;
  } catch (error: any) {
    console.error("Failed to update product:", error);
    throw new Error(error.message || "Failed to update product");
  }
}

export async function deleteProduct(id: string) {
  try {
    const product = await prisma.product.delete({
      where: { id },
    });
    revalidatePath("/products");
    return product;
  } catch (error: any) {
    console.error("Failed to delete product:", error);
    throw new Error("Failed to delete product. It might be referenced by other records.");
  }
}
