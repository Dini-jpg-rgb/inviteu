import { NextResponse } from "next/server";

function resolvePublicOrigin(request: Request): string {
  const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const hostHeader = forwardedHost || request.headers.get("host")?.trim();
  const fallback = new URL(request.url);
  const forwardedProto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const proto = forwardedProto || fallback.protocol.replace(/:$/, "") || "http";

  if (
    hostHeader &&
    !hostHeader.startsWith("0.0.0.0") &&
    !hostHeader.startsWith("[::]") &&
    !hostHeader.startsWith("::")
  ) {
    return `${proto}://${hostHeader}`;
  }

  if (
    fallback.hostname === "0.0.0.0" ||
    fallback.hostname === "::" ||
    fallback.hostname === "[::]"
  ) {
    fallback.hostname = "localhost";
  }
  return fallback.origin;
}

export async function GET(request: Request) {
  const loginUrl = new URL("/login", resolvePublicOrigin(request));
  const response = NextResponse.redirect(loginUrl);

  // Hapus cookie sesi
  response.cookies.set("token", "", { path: "/", maxAge: 0 });
  response.cookies.set("role", "", { path: "/", maxAge: 0 });

  return response;
}
