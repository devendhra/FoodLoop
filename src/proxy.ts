import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/lib/auth.config";
import { AUTH_PAGES, matches, PROTECTED_PREFIXES, ROLE_HOME } from "@/lib/auth-routes";
import type { Role } from "@/types";

const { auth } = NextAuth(authConfig);

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const user = req.auth?.user;
  const role = user?.role as Role | undefined;

  if (AUTH_PAGES.some((p) => matches(pathname, p))) {
    return user && role ? NextResponse.redirect(new URL(ROLE_HOME[role], req.nextUrl)) : NextResponse.next();
  }

  if (!PROTECTED_PREFIXES.some((p) => matches(pathname, p))) return NextResponse.next();

  if (!user || !role) {
    const url = new URL("/login", req.nextUrl);
    url.searchParams.set("callbackUrl", pathname + req.nextUrl.search);
    return NextResponse.redirect(url);
  }

  if (matches(pathname, "/admin") && role !== "admin") return NextResponse.redirect(new URL(ROLE_HOME[role], req.nextUrl));
  if (matches(pathname, "/ngo") && role !== "ngo") return NextResponse.redirect(new URL(ROLE_HOME[role], req.nextUrl));
  if (pathname === "/dashboard" && role !== "donor") return NextResponse.redirect(new URL(ROLE_HOME[role], req.nextUrl));
  if (matches(pathname, "/donate") && role === "ngo") return NextResponse.redirect(new URL(ROLE_HOME[role], req.nextUrl));

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|svg|webp|ico)$).*)"],
};
