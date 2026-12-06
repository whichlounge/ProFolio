import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig, homeFor } from "@/auth.config";

// Edge-safe Auth.js instance (no DB) - only decodes the session cookie.
const { auth } = NextAuth(authConfig);

// First line of defence only. Every page / Route Handler / Server Action re-checks on the server.
export const proxy = auth((req) => {
  const { pathname, search } = req.nextUrl;
  const user = req.auth?.user;
  const role = user?.role;

  const isAuthPage = pathname === "/login" || pathname === "/register";

  // logged-in users don't need the login/register pages
  if (isAuthPage) {
    return user ? NextResponse.redirect(new URL(homeFor(role), req.url)) : NextResponse.next();
  }

  // everything else in the matcher needs a login
  if (!user) {
    const login = new URL("/login", req.url);
    login.searchParams.set("callbackUrl", pathname + search);
    return NextResponse.redirect(login);
  }

  // role checks: show the 403 page (status 403) instead of the requested page
  const forbidden =
    (pathname.startsWith("/admin") && role !== "ADMIN") ||
    (pathname.startsWith("/recruiter") && role !== "RECRUITER" && role !== "ADMIN");
  if (forbidden) {
    return NextResponse.rewrite(new URL("/forbidden", req.url), { status: 403 });
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/admin/:path*",
    "/recruiter/:path*",
    "/editor/:path*",
    "/preview/:path*",
    "/login",
    "/register",
  ],
};
