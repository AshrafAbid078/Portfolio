import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const AUTH_EXEMPT_ROUTES = [
  "/admin/login",
  "/admin/forgot",
  "/admin/reset",
  "/admin/reset-password",
];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Only gate /admin paths
  if (pathname.startsWith("/admin")) {
    const isExempt = AUTH_EXEMPT_ROUTES.some((route) => pathname.startsWith(route));
    if (!isExempt) {
      const sessionCookie = request.cookies.get("session");
      if (!sessionCookie || !sessionCookie.value) {
        const loginUrl = new URL("/admin/login", request.url);
        loginUrl.searchParams.set("from", pathname);
        return NextResponse.redirect(loginUrl);
      }
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};

