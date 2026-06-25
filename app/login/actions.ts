"use server";

import { prisma } from "@/lib/db";
import { verifyPassword, signJWT } from "@/lib/auth";
import { cookies } from "next/headers";

export async function loginAction(prevState: any, formData: FormData) {
  const username = formData.get("username") as string;
  const password = formData.get("password") as string;

  if (!username || !password) {
    return { error: "Username and password are required" };
  }

  try {
    const user = await prisma.user.findUnique({
      where: { username: username.trim().toLowerCase() },
    });

    if (!user) {
      return { error: "Invalid credentials" };
    }

    const isValid = await verifyPassword(password, user.password);
    if (!isValid) {
      return { error: "Invalid credentials" };
    }

    // Sign JWT session token
    const token = await signJWT({
      id: user.id,
      username: user.username,
      role: user.role,
      name: user.name,
    });

    // Save token as a secure HttpOnly cookie
    const cookieStore = await cookies();
    cookieStore.set("session_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24, // 24 hours
      path: "/",
    });

    return { success: true };
  } catch (error: any) {
    console.error("Login execution error:", error);
    return { error: error.message || "Authentication failed. Please contact your system administrator." };
  }
}
