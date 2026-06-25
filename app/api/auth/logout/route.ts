import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import type { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    cookieStore.delete("session_token");
  } catch (error) {
    console.error("Failed to delete session token:", error);
  }

  // Redirect to login page relative to the current host
  return NextResponse.redirect(new URL("/login", request.url));
}
