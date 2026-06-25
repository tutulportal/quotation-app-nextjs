"use server";

import { prisma } from "@/lib/db";
import { getCurrentUser, hashPassword } from "@/lib/auth";
import { revalidatePath } from "next/cache";

// Helper to enforce admin authorization
async function requireAdmin() {
  const currentUser = await getCurrentUser();
  if (!currentUser || currentUser.role !== "admin") {
    throw new Error("Unauthorized: Only administrators can manage user accounts.");
  }
  return currentUser;
}

export async function getUsers() {
  await requireAdmin();
  try {
    return await prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        username: true,
        name: true,
        role: true,
        createdAt: true,
      },
    });
  } catch (error: any) {
    throw new Error(error.message || "Failed to retrieve user accounts.");
  }
}

export async function createUser(data: {
  username: string;
  name?: string;
  password?: string;
  role: string;
}) {
  await requireAdmin();

  const { username, name, password, role } = data;

  if (!username.trim()) throw new Error("Username is required.");
  if (!password || password.length < 6) throw new Error("Password must be at least 6 characters.");
  if (!["admin", "manager", "sales"].includes(role)) throw new Error("Invalid user role.");

  const cleanUsername = username.trim().toLowerCase();

  // Check if username is already taken
  const existing = await prisma.user.findUnique({
    where: { username: cleanUsername },
  });
  if (existing) throw new Error("Username is already taken.");

  try {
    const hashedPassword = await hashPassword(password);
    const user = await prisma.user.create({
      data: {
        username: cleanUsername,
        name: name?.trim() || null,
        password: hashedPassword,
        role,
      },
    });

    revalidatePath("/settings");
    return { success: true, userId: user.id };
  } catch (error: any) {
    throw new Error(error.message || "Failed to create user account.");
  }
}

export async function updateUser(
  id: string,
  data: {
    username: string;
    name?: string;
    role: string;
    password?: string; // Optional password reset
  }
) {
  await requireAdmin();

  const { username, name, role, password } = data;

  if (!username.trim()) throw new Error("Username is required.");
  if (!["admin", "manager", "sales"].includes(role)) throw new Error("Invalid user role.");

  const cleanUsername = username.trim().toLowerCase();

  // Check if username is already taken by another user
  const existing = await prisma.user.findFirst({
    where: {
      username: cleanUsername,
      id: { not: id },
    },
  });
  if (existing) throw new Error("Username is already taken.");

  try {
    const updateData: any = {
      username: cleanUsername,
      name: name?.trim() || null,
      role,
    };

    if (password && password.trim().length > 0) {
      if (password.length < 6) throw new Error("Password must be at least 6 characters.");
      updateData.password = await hashPassword(password);
    }

    await prisma.user.update({
      where: { id },
      data: updateData,
    });

    revalidatePath("/settings");
    return { success: true };
  } catch (error: any) {
    throw new Error(error.message || "Failed to update user account.");
  }
}

export async function deleteUser(id: string) {
  const admin = await requireAdmin();

  // Prevent users from deleting their own account
  if (admin.id === id) {
    throw new Error("Constraint Error: You cannot delete your own account.");
  }

  try {
    await prisma.user.delete({
      where: { id },
    });

    revalidatePath("/settings");
    return { success: true };
  } catch (error: any) {
    throw new Error(error.message || "Failed to delete user account.");
  }
}
