import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const token = request.cookies.get("token")?.value;
  const userRole = request.cookies.get("role")?.value || "";

  // Rewrite / redirect helper jika user mengetikkan /partner/templates
  if (pathname.startsWith("/partner/templates/builder")) {
    const url = new URL("/templates/builder", request.url);
    url.search = request.nextUrl.search;
    return NextResponse.redirect(url);
  }
  if (pathname === "/partner/templates") {
    return NextResponse.redirect(new URL("/templates", request.url));
  }

  // 1. Rute Terlindungi untuk Partner
  const isPartnerRoute =
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/invitations") ||
    pathname.startsWith("/invoice") ||
    pathname.startsWith("/packages") ||
    pathname.startsWith("/profile") ||
    pathname.startsWith("/templates") ||
    pathname.startsWith("/catalog");

  const isAdminRoute = pathname.startsWith("/admin");
  const isDesignerRoute = pathname.startsWith("/designer");

  if (pathname === "/logout") {
    return NextResponse.next();
  }

  // 2. Akses halaman Login/Register diizinkan langsung agar pengguna dapat melihat form masuk/daftar
  // Tidak ada auto-redirect paksa ke dashboard agar halaman login dan register selalu dapat diakses

  // 3. Jika rute butuh autentikasi dan token belum ada
  if (isPartnerRoute || isAdminRoute || isDesignerRoute) {
    if (!token) {
      const targetLoginPath = isAdminRoute
        ? "/login/admin"
        : isDesignerRoute
        ? "/login/designer"
        : "/login";
      const loginUrl = new URL(targetLoginPath, request.url);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }

    // Role-Based Access Control (RBAC) Logic
    if (isAdminRoute && userRole !== "admin") {
      return NextResponse.redirect(
        new URL(
          userRole === "designer" ? "/designer/dashboard" : "/dashboard",
          request.url
        )
      );
    }

    if (isDesignerRoute && userRole !== "designer" && userRole !== "admin") {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }

    if (
      isPartnerRoute &&
      userRole !== "partner" &&
      userRole !== "customer" &&
      userRole !== "admin"
    ) {
      if (userRole === "designer") {
        return NextResponse.redirect(new URL("/designer/dashboard", request.url));
      }
      return NextResponse.redirect(new URL("/login?error=unauthorized", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
