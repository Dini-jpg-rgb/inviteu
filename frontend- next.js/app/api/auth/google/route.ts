import { NextRequest, NextResponse } from "next/server";
import { resolveApiBaseUrl } from "@/lib/api-client";

const GOOGLE_PORTAL_ROLE_COOKIE = "inviteu_google_portal_role";
const GOOGLE_CALLBACK_URL_COOKIE = "inviteu_google_callback_url";
const OAUTH_TEMP_COOKIE_MAX_AGE = 600; // 10 menit (selaras dengan google_oauth_state backend)

type PortalRole = "partner" | "admin" | "designer";

function normalizePortalRole(raw: string | null): PortalRole {
  if (raw === "admin" || raw === "designer") return raw;
  return "partner";
}

function sanitizeCallbackUrl(raw: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) return null;
  if (trimmed.startsWith("/login") || trimmed.startsWith("/register")) return null;
  return trimmed;
}

function resolvePublicOrigin(request: NextRequest): string {
  const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const hostHeader = forwardedHost || request.headers.get("host")?.trim();
  const forwardedProto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const proto = forwardedProto || request.nextUrl.protocol.replace(/:$/, "") || "http";

  if (
    hostHeader &&
    !hostHeader.startsWith("0.0.0.0") &&
    !hostHeader.startsWith("[::]") &&
    !hostHeader.startsWith("::")
  ) {
    return `${proto}://${hostHeader}`;
  }

  const fallback = new URL(request.url);
  if (
    fallback.hostname === "0.0.0.0" ||
    fallback.hostname === "::" ||
    fallback.hostname === "[::]"
  ) {
    fallback.hostname = "localhost";
  }
  return fallback.origin;
}

function redirectToGoogleError(
  request: NextRequest,
  role: PortalRole,
  message: string
): NextResponse {
  const errorUrl = new URL("/login/google", resolvePublicOrigin(request));
  errorUrl.searchParams.set("status", "error");
  errorUrl.searchParams.set("role", role);
  errorUrl.searchParams.set("message", message);
  return NextResponse.redirect(errorUrl);
}

export async function GET(request: NextRequest) {
  const role = normalizePortalRole(request.nextUrl.searchParams.get("role"));

  // Login Google hanya tersedia untuk Portal Partner
  if (role !== "partner") {
    return redirectToGoogleError(
      request,
      role,
      "Login dengan Google hanya tersedia untuk akun Partner."
    );
  }

  const callbackUrl = sanitizeCallbackUrl(
    request.nextUrl.searchParams.get("callbackUrl")
  );
  const backendAuthUrl = `${resolveApiBaseUrl()}/auth/google?flow=web`;

  // Arahkan browser langsung ke backend agar cookie google_oauth_state tersimpan di origin backend
  // dan selaras dengan Authorized Redirect URI di Google Cloud Console.
  const response = NextResponse.redirect(backendAuthUrl, { status: 302 });
  const secure = process.env.NODE_ENV === "production";

  response.cookies.set(GOOGLE_PORTAL_ROLE_COOKIE, "partner", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: OAUTH_TEMP_COOKIE_MAX_AGE,
    secure,
  });

  if (callbackUrl) {
    response.cookies.set(GOOGLE_CALLBACK_URL_COOKIE, callbackUrl, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: OAUTH_TEMP_COOKIE_MAX_AGE,
      secure,
    });
  } else {
    response.cookies.set(GOOGLE_CALLBACK_URL_COOKIE, "", {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 0,
      secure,
    });
  }

  return response;
}
