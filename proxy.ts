import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import * as jose from "jose";

const SECRET_KEY = new TextEncoder().encode(
  process.env.SESSION_SECRET || "techworld-bd-default-secret-key-2026-06"
);

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip static assets, login page, and Next.js internal paths
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon.ico") ||
    pathname === "/login"
  ) {
    return NextResponse.next();
  }

  const token = request.cookies.get("session_token")?.value;

  if (!token) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  try {
    const { payload } = await jose.jwtVerify(token, SECRET_KEY);
    const role = payload.role as string;

    // Role-based route authorization
    if (pathname.startsWith("/settings")) {
      // "sales" cannot access settings at all
      if (role === "sales") {
        return NextResponse.redirect(new URL("/", request.url));
      }
      
      // Only "admin" can access user accounts settings subpage
      if (pathname.startsWith("/settings/users") && role !== "admin") {
        return NextResponse.redirect(new URL("/settings", request.url));
      }
    }

    return NextResponse.next();
  } catch (error) {
    // Token is invalid or expired
    const response = NextResponse.redirect(new URL("/login", request.url));
    response.cookies.delete("session_token");
    return response;
  }
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    "/((?!api|_next/static|_next/image|favicon.ico).*)",
  ],
};
