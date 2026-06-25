"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function getCategories() {
  try {
    return await prisma.category.findMany({
      orderBy: { name: "asc" },
    });
  } catch (error) {
    console.error("Failed to fetch categories:", error);
    throw new Error("Failed to fetch categories");
  }
}

export async function createCategory(name: string) {
  try {
    const trimmed = name.trim();
    if (!trimmed) throw new Error("Category name cannot be empty");

    const category = await prisma.category.create({
      data: { name: trimmed },
    });
    revalidatePath("/categories");
    return category;
  } catch (error: any) {
    console.error("Failed to create category:", error);
    if (error.code === "P2002") {
      throw new Error("Category already exists");
    }
    throw new Error(error.message || "Failed to create category");
  }
}

export async function updateCategory(id: string, name: string) {
  try {
    const trimmed = name.trim();
    if (!trimmed) throw new Error("Category name cannot be empty");

    const category = await prisma.category.update({
      where: { id },
      data: { name: trimmed },
    });
    revalidatePath("/categories");
    return category;
  } catch (error: any) {
    console.error("Failed to update category:", error);
    if (error.code === "P2002") {
      throw new Error("Category already exists");
    }
    throw new Error(error.message || "Failed to update category");
  }
}

export async function deleteCategory(id: string) {
  try {
    // Check if category is used in products
    const productCount = await prisma.product.count({
      where: { categoryId: id },
    });

    if (productCount > 0) {
      throw new Error("Cannot delete category as it is used by products");
    }

    // Check if category is used in quotation items
    const itemCount = await prisma.quotationItem.count({
      where: { categoryId: id },
    });

    if (itemCount > 0) {
      throw new Error("Cannot delete category as it is referenced in existing quotations");
    }

    const category = await prisma.category.delete({
      where: { id },
    });
    revalidatePath("/categories");
    return category;
  } catch (error: any) {
    console.error("Failed to delete category:", error);
    throw new Error(error.message || "Failed to delete category");
  }
}
