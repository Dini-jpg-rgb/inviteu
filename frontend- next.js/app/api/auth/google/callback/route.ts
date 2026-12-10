import { NextRequest, NextResponse } from "next/server";
import {
  DEFAULT_SESSION_MAX_AGE_SECONDS,
  resolveApiBaseUrl,
} from "@/lib/api-client";
import type { AuthRole, LoginResponseData } from "@/lib/auth-api";

const GOOGLE_PORTAL_ROLE_COOKIE = "inviteu_google_portal_role";
const GOOGLE_STATE_COOKIE = "google_oauth_state";

function normalizePortalRole(raw: string | undefined): AuthRole {
  if (raw === "admin" || raw === "designer") return raw;
  return "partner";
}

function clearTempOAuthCookies(response: NextResponse): void {
  const secure = process.env.NODE_ENV === "production";
  response.cookies.set(GOOGLE_PORTAL_ROLE_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
    secure,
  });
  response.cookies.set(GOOGLE_STATE_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
    secure,
  });
}

function redirectToGoogleError(
  request: NextRequest,
  role: AuthRole,
  message: string
): NextResponse {
  const errorUrl = new URL("/login/google", request.url);
  errorUrl.searchParams.set("status", "error");
  errorUrl.searchParams.set("role", role);
  errorUrl.searchParams.set("message", message);

  const response = NextResponse.redirect(errorUrl);
  clearTempOAuthCookies(response);
  return response;
}

function mapGoogleCallbackError(status: number, rawMessage?: string): string {
  const trimmed = (rawMessage || "").trim();
  const lower = trimmed.toLowerCase();

  if (status === 409 || lower.includes("already exists")) {
    return "Email ini sudah terdaftar secara manual. Silakan masuk menggunakan email dan password Anda.";
  }
  if (status === 403 || lower.includes("not active")) {
    return "Akun Anda tidak aktif. Silakan hubungi administrator InviteU.";
  }
  if (lower.includes("cancelled") || lower.includes("denied")) {
    return "Login dengan Google dibatalkan.";
  }
  if (lower.includes("invalid oauth state")) {
    return "Sesi verifikasi Google tidak valid atau sudah kedaluwarsa. Silakan coba lagi.";
  }
  if (lower.includes("not configured")) {
    return "Autentikasi Google belum dikonfigurasi pada server backend.";
  }
  if (lower.includes("email is not verified")) {
    return "Email akun Google Anda belum terverifikasi.";
  }
  return trimmed || "Gagal memverifikasi akun Google. Silakan coba lagi.";
}

export async function GET(request: NextRequest) {
  const portalRoleCookie = request.cookies.get(GOOGLE_PORTAL_ROLE_COOKIE)?.value;
  const portalRole = normalizePortalRole(portalRoleCookie);
  const stateCookie = request.cookies.get(GOOGLE_STATE_COOKIE)?.value;

  const backendCallbackUrl = `${resolveApiBaseUrl()}/auth/google/callback${request.nextUrl.search}`;

  let backendRes: Response;
  try {
    backendRes = await fetch(backendCallbackUrl, {
      method: "GET",
      headers: stateCookie
        ? {
            Cookie: `${GOOGLE_STATE_COOKIE}=${stateCookie}`,
            Accept: "application/json",
          }
        : { Accept: "application/json" },
      redirect: "manual",
      cache: "no-store",
    });
  } catch {
    return redirectToGoogleError(
      request,
      portalRole,
      "Tidak dapat terhubung ke server autentikasi. Pastikan backend Golang sedang berjalan."
    );
  }

  let payload: {
    success?: boolean;
    message?: string;
    data?: LoginResponseData;
  } | null = null;

  try {
    payload = (await backendRes.json()) as {
      success?: boolean;
      message?: string;
      data?: LoginResponseData;
    };
  } catch {
    payload = null;
  }

  if (
    !backendRes.ok ||
    !payload?.success ||
    !payload.data?.token ||
    !payload.data?.user
  ) {
    return redirectToGoogleError(
      request,
      portalRole,
      mapGoogleCallbackError(backendRes.status, payload?.message)
    );
  }

  const backendUser = payload.data.user;

  // Isolasi role per portal: tolak jika role akun dari backend tidak cocok dengan portal login asal
  if (portalRoleCookie && backendUser.role !== portalRole) {
    const roleNames: Record<AuthRole, string> = {
      partner: "Partner",
      admin: "Admin",
      designer: "Designer",
    };
    const mismatchMsg = `Akses Ditolak: Akun '${backendUser.email}' adalah akun ${roleNames[backendUser.role]}, tidak dapat masuk di halaman ${roleNames[portalRole]}. Silakan gunakan halaman login khusus ${roleNames[backendUser.role]}.`;
    return redirectToGoogleError(request, portalRole, mismatchMsg);
  }

  const maxAge =
    typeof payload.data.expires_in === "number" && payload.data.expires_in > 0
      ? Math.floor(payload.data.expires_in)
      : DEFAULT_SESSION_MAX_AGE_SECONDS;

  const successUrl = new URL("/login/google", request.url);
  successUrl.searchParams.set("status", "success");
  successUrl.searchParams.set("role", backendUser.role);

  const response = NextResponse.redirect(successUrl);

  // Simpan cookie token & role (dibaca oleh proxy.ts dan disinkronkan ke localStorage oleh AuthContext)
  response.cookies.set("token", payload.data.token, {
    httpOnly: false,
    sameSite: "lax",
    path: "/",
    maxAge,
    secure: process.env.NODE_ENV === "production",
  });
  response.cookies.set("role", backendUser.role, {
    httpOnly: false,
    sameSite: "lax",
    path: "/",
    maxAge,
    secure: process.env.NODE_ENV === "production",
  });

  clearTempOAuthCookies(response);
  return response;
}
