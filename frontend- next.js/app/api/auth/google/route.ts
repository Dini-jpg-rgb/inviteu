import { NextRequest, NextResponse } from "next/server";
import { resolveApiBaseUrl } from "@/lib/api-client";

const GOOGLE_PORTAL_ROLE_COOKIE = "inviteu_google_portal_role";
const OAUTH_TEMP_COOKIE_MAX_AGE = 600; // 10 menit (selaras dengan google_oauth_state backend)

type PortalRole = "partner" | "admin" | "designer";

function normalizePortalRole(raw: string | null): PortalRole {
  if (raw === "admin" || raw === "designer") return raw;
  return "partner";
}

function redirectToGoogleError(
  request: NextRequest,
  role: PortalRole,
  message: string
): NextResponse {
  const errorUrl = new URL("/login/google", request.url);
  errorUrl.searchParams.set("status", "error");
  errorUrl.searchParams.set("role", role);
  errorUrl.searchParams.set("message", message);
  return NextResponse.redirect(errorUrl);
}

export async function GET(request: NextRequest) {
  const role = normalizePortalRole(request.nextUrl.searchParams.get("role"));
  const backendAuthUrl = `${resolveApiBaseUrl()}/auth/google`;

  let backendRes: Response;
  try {
    backendRes = await fetch(backendAuthUrl, {
      method: "GET",
      redirect: "manual",
      cache: "no-store",
    });
  } catch {
    return redirectToGoogleError(
      request,
      role,
      "Tidak dapat terhubung ke server autentikasi. Pastikan backend Golang sedang berjalan."
    );
  }

  const location = backendRes.headers.get("location");
  if (backendRes.status >= 300 && backendRes.status < 400 && location) {
    const response = NextResponse.redirect(location, {
      status: backendRes.status === 307 ? 307 : 302,
    });

    // Teruskan seluruh header Set-Cookie (termasuk google_oauth_state) dari backend ke browser
    const headersWithGetSetCookie = backendRes.headers as Headers & {
      getSetCookie?: () => string[];
    };
    const setCookies =
      typeof headersWithGetSetCookie.getSetCookie === "function"
        ? headersWithGetSetCookie.getSetCookie()
        : (() => {
            const single = backendRes.headers.get("set-cookie");
            return single ? [single] : [];
          })();

    for (const cookieHeader of setCookies) {
      response.headers.append("set-cookie", cookieHeader);
    }

    // Simpan portal role yang diminta agar callback dapat memvalidasi isolasi role
    response.cookies.set(GOOGLE_PORTAL_ROLE_COOKIE, role, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: OAUTH_TEMP_COOKIE_MAX_AGE,
      secure: process.env.NODE_ENV === "production",
    });

    return response;
  }

  let errorMessage = "Gagal memulai autentikasi Google.";
  try {
    const body = (await backendRes.json()) as { message?: string };
    const rawMsg = (body?.message || "").trim();
    if (rawMsg.toLowerCase().includes("not configured")) {
      errorMessage = "Autentikasi Google belum dikonfigurasi pada server backend.";
    } else if (rawMsg) {
      errorMessage = rawMsg;
    }
  } catch {
    // Abaikan jika respons bukan JSON
  }

  return redirectToGoogleError(request, role, errorMessage);
}
