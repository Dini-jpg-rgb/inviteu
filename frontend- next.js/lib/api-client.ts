/**
 * InviteU Frontend - Shared HTTP API Client & Auth Session Helpers
 *
 * Selaras dengan backend-golang (/api/v1), middleware proxy.ts (cookies token & role),
 * serta kontrak penyimpanan sesi Designer Workspace (localStorage inviteu_token & inviteu_user).
 */

export const DEFAULT_API_BASE_URL = "http://localhost:8080/api/v1";

export const AUTH_TOKEN_STORAGE_KEY = "inviteu_token";
export const AUTH_USER_STORAGE_KEY = "inviteu_user";
export const AUTH_PARTNER_STORAGE_KEY = "inviteu_partner";
export const DEFAULT_SESSION_MAX_AGE_SECONDS = 60 * 60 * 24; // 24 jam (sesuai expires_in JWT 86400)

export interface ApiEnvelope<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: Record<string, string>;
}

export class ApiError extends Error {
  status: number;
  errors?: Record<string, string>;
  isNetworkError: boolean;

  constructor(
    status: number,
    message: string,
    errors?: Record<string, string>,
    isNetworkError = false
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
    this.isNetworkError = isNetworkError;
  }
}

export function resolveApiBaseUrl(): string {
  const raw = (process.env.NEXT_PUBLIC_API_BASE_URL || "").trim();
  if (!raw) return DEFAULT_API_BASE_URL;

  const trimmed = raw.replace(/\/+$/, "");
  if (/\/api\/v1$/i.test(trimmed)) return trimmed;
  if (/\/api$/i.test(trimmed)) return `${trimmed}/v1`;
  return `${trimmed}/api/v1`;
}

export function readCookieValue(name: string): string | null {
  if (typeof document === "undefined") return null;
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = document.cookie.match(new RegExp(`(?:^|;\\s*)${escaped}=([^;]*)`));
  if (!match) return null;
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return match[1];
  }
}

export function getStoredAuthToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const lsToken = localStorage.getItem(AUTH_TOKEN_STORAGE_KEY)?.trim();
    if (lsToken) return lsToken;
  } catch {
    // Abaikan jika localStorage tidak tersedia
  }
  const cookieToken = readCookieValue("token")?.trim();
  return cookieToken || null;
}

export function isLegacyMockToken(token: string | null | undefined): boolean {
  if (!token) return false;
  return token.startsWith("mock_token_") || token.startsWith("mock_google_token_");
}

export function setAuthCookies(
  token: string,
  role: string,
  maxAgeSeconds = DEFAULT_SESSION_MAX_AGE_SECONDS
): void {
  if (typeof document === "undefined") return;
  const safeMaxAge =
    Number.isFinite(maxAgeSeconds) && maxAgeSeconds > 0
      ? Math.floor(maxAgeSeconds)
      : DEFAULT_SESSION_MAX_AGE_SECONDS;
  document.cookie = `token=${encodeURIComponent(token)}; path=/; max-age=${safeMaxAge}; SameSite=Lax`;
  document.cookie = `role=${encodeURIComponent(role)}; path=/; max-age=${safeMaxAge}; SameSite=Lax`;
}

export function removeAuthCookies(): void {
  if (typeof document === "undefined") return;
  document.cookie = "token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax";
  document.cookie = "role=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax";
  document.cookie = "token=; path=/; max-age=0; SameSite=Lax";
  document.cookie = "role=; path=/; max-age=0; SameSite=Lax";
}

export function clearStoredAuthSession(): void {
  removeAuthCookies();
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
    localStorage.removeItem(AUTH_USER_STORAGE_KEY);
    localStorage.removeItem(AUTH_PARTNER_STORAGE_KEY);
  } catch {
    // ignore
  }
}

export interface ApiRequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  headers?: Record<string, string>;
  auth?: boolean;
  token?: string | null;
  signal?: AbortSignal;
}

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {}
): Promise<ApiEnvelope<T>> {
  const { method = "GET", body, headers = {}, auth = true, token, signal } = options;
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = `${resolveApiBaseUrl()}${normalizedPath}`;

  const requestHeaders: Record<string, string> = {
    Accept: "application/json",
    ...headers,
  };

  let requestBody: BodyInit | undefined;
  if (body !== undefined) {
    if (body instanceof FormData) {
      requestBody = body;
    } else {
      requestHeaders["Content-Type"] = requestHeaders["Content-Type"] || "application/json";
      requestBody = JSON.stringify(body);
    }
  }

  if (auth) {
    const resolvedToken = token ?? getStoredAuthToken();
    if (resolvedToken) {
      requestHeaders["Authorization"] = `Bearer ${resolvedToken}`;
    }
  }

  let response: Response;
  try {
    response = await fetch(url, {
      method,
      headers: requestHeaders,
      body: requestBody,
      signal,
    });
  } catch {
    throw new ApiError(
      0,
      "Tidak dapat terhubung ke server. Pastikan backend berjalan dan koneksi internet stabil.",
      undefined,
      true
    );
  }

  let parsed: ApiEnvelope<T> | null = null;
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    try {
      parsed = (await response.json()) as ApiEnvelope<T>;
    } catch {
      parsed = null;
    }
  }

  if (!response.ok || (parsed && parsed.success === false)) {
    const message =
      parsed?.message ||
      (response.status === 401
        ? "Sesi tidak valid atau telah berakhir."
        : response.status === 403
        ? "Anda tidak memiliki izin untuk mengakses fitur ini."
        : "Permintaan ke server gagal diproses.");
    throw new ApiError(response.status, message, parsed?.errors);
  }

  if (!parsed) {
    return { success: true };
  }

  return parsed;
}
