import { ApiError, apiRequest } from "./api-client";

export type AuthRole = "partner" | "admin" | "designer";

export interface BackendAuthUser {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  role: AuthRole;
  status: "active" | "inactive";
  auth_provider?: "password" | "google";
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface LoginResponseData {
  token: string;
  token_type: string;
  expires_in: number;
  user: BackendAuthUser;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  phone?: string;
}

export interface RegisterResponseData {
  user: BackendAuthUser;
}

export interface GetMeResponseData {
  user: BackendAuthUser;
}

export async function loginApi(payload: LoginPayload): Promise<LoginResponseData> {
  const res = await apiRequest<LoginResponseData>("/auth/login", {
    method: "POST",
    body: {
      email: payload.email.trim().toLowerCase(),
      password: payload.password,
    },
    auth: false,
  });

  if (!res.data?.token || !res.data?.user) {
    throw new ApiError(500, "Format respons login dari server tidak valid.");
  }

  return res.data;
}

export async function registerApi(payload: RegisterPayload): Promise<RegisterResponseData> {
  const cleanPhone = payload.phone?.trim();
  const res = await apiRequest<RegisterResponseData>("/auth/register", {
    method: "POST",
    body: {
      name: payload.name.trim(),
      email: payload.email.trim().toLowerCase(),
      password: payload.password,
      ...(cleanPhone ? { phone: cleanPhone } : {}),
    },
    auth: false,
  });

  if (!res.data?.user) {
    throw new ApiError(500, "Format respons pendaftaran dari server tidak valid.");
  }

  return res.data;
}

export async function getMeApi(token?: string): Promise<GetMeResponseData> {
  const res = await apiRequest<GetMeResponseData>("/users/me", {
    method: "GET",
    auth: true,
    token,
  });

  if (!res.data?.user) {
    throw new ApiError(500, "Format respons profil pengguna dari server tidak valid.");
  }

  return res.data;
}

export async function logoutApi(token?: string): Promise<void> {
  await apiRequest("/auth/logout", {
    method: "POST",
    auth: true,
    token,
  });
}

export function mapAuthErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof ApiError) {
    if (err.isNetworkError) {
      return err.message;
    }

    const raw = (err.message || "").trim();
    const lower = raw.toLowerCase();

    if (lower === "invalid email or password") {
      return "Email atau password salah. Silakan periksa kembali.";
    }
    if (lower === "account is not active") {
      return "Akun Anda tidak aktif. Silakan hubungi administrator InviteU.";
    }
    if (lower === "email is already registered") {
      return "Email sudah terdaftar. Silakan gunakan email lain atau masuk ke akun Anda.";
    }
    if (lower === "password must be between 8 and 72 bytes") {
      return "Password harus terdiri dari 8 hingga 72 karakter.";
    }
    if (lower === "name is required") {
      return "Nama lengkap wajib diisi.";
    }
    if (lower === "invalid request data") {
      return "Data yang dimasukkan tidak valid. Pastikan format email dan kolom wajib sudah benar.";
    }

    return raw || fallback;
  }

  if (err instanceof Error && err.message) {
    return err.message;
  }

  return fallback;
}
