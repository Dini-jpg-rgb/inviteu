"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { User, Partner } from "@/types/database";
import { upsertRegisteredAdminUser } from "@/app/(admin)/admin/user-management/data";
import {
  ApiError,
  AUTH_PARTNER_STORAGE_KEY,
  AUTH_TOKEN_STORAGE_KEY,
  AUTH_USER_STORAGE_KEY,
  clearStoredAuthSession,
  DEFAULT_SESSION_MAX_AGE_SECONDS,
  getStoredAuthToken,
  isLegacyMockToken,
  readCookieValue,
  setAuthCookies,
} from "@/lib/api-client";
import {
  AuthRole,
  BackendAuthUser,
  getMeApi,
  loginApi,
  logoutApi,
  mapAuthErrorMessage,
  registerApi,
} from "@/lib/auth-api";
import { updateMeApi } from "@/lib/partner-api";

const LEGACY_USER_PASSWORDS_STORAGE_KEY = "inviteu_user_passwords_v1";

function mapBackendUserToFrontendUser(backendUser: BackendAuthUser): User {
  const authProvider = backendUser.auth_provider ?? "password";
  return {
    id: backendUser.id,
    name: backendUser.name,
    email: backendUser.email,
    phone: backendUser.phone ?? undefined,
    role: backendUser.role,
    status: backendUser.status,
    auth_provider: authProvider,
    has_password: authProvider !== "google",
  };
}

function buildPartnerMetadata(
  userData: User,
  businessNameOverride?: string
): Partner | null {
  if (userData.role !== "partner") return null;

  let existingBusinessName = "";
  if (!businessNameOverride && typeof window !== "undefined") {
    try {
      const raw = localStorage.getItem(AUTH_PARTNER_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<Partner>;
        if (
          parsed &&
          String(parsed.user_id) === String(userData.id) &&
          typeof parsed.nama_bisnis === "string"
        ) {
          existingBusinessName = parsed.nama_bisnis;
        }
      }
    } catch {
      // ignore
    }
  }

  return {
    id: `partner_${userData.id}`,
    user_id: userData.id,
    nama_bisnis: businessNameOverride?.trim() || existingBusinessName || userData.name,
    phone: userData.phone ?? undefined,
    status: userData.status === "active" ? "active" : "inactive",
  };
}

function syncRoleDisplayName(userData: User): void {
  if (typeof window === "undefined") return;
  try {
    if (userData.role === "admin") {
      localStorage.setItem("inviteu_admin_name", userData.name);
      window.dispatchEvent(new Event("inviteu_admin_profile_updated"));
    } else if (userData.role === "designer") {
      localStorage.setItem("inviteu_designer_name", userData.name);
      window.dispatchEvent(new Event("inviteu_designer_profile_updated"));
    } else if (userData.role === "partner") {
      localStorage.setItem("inviteu_partner_name", userData.name);
      localStorage.setItem("inviteu_partner_email", userData.email);
      if (userData.phone) {
        localStorage.setItem("inviteu_partner_phone", userData.phone);
      } else {
        localStorage.removeItem("inviteu_partner_phone");
      }
      window.dispatchEvent(new Event("inviteu_profile_updated"));
      window.dispatchEvent(new Event("inviteu_auth_changed"));
    }
  } catch {
    // ignore
  }
}

export interface RegisterPartnerData {
  nama_bisnis: string;
  name: string;
  email: string;
  phone?: string;
  password: string;
}

interface AuthContextType {
  user: User | null;
  partner: Partner | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (
    email: string,
    password: string,
    remember?: boolean,
    selectedRole?: "partner" | "admin" | "designer"
  ) => Promise<{ success: boolean; role?: "partner" | "admin" | "designer"; message?: string }>;
  loginWithGoogle: (
    expectedRole?: AuthRole
  ) => Promise<{ success: boolean; role?: AuthRole; message?: string }>;
  updateUserPassword: (
    newPassword: string,
    currentPassword?: string
  ) => { success: boolean; message?: string };
  updateUserProfile: (data: {
    name?: string;
    phone?: string;
  }) => Promise<{ success: boolean; message?: string }>;
  register: (
    data: RegisterPartnerData
  ) => Promise<{ success: boolean; autoLoggedIn?: boolean; message?: string }>;
  logout: (redirectTo?: unknown) => Promise<void> | void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [partner, setPartner] = useState<Partner | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  const persistAuthSession = (
    authToken: string,
    userData: User,
    partnerData: Partner | null,
    expiresInSeconds = DEFAULT_SESSION_MAX_AGE_SECONDS
  ) => {
    setUser(userData);
    setPartner(partnerData);
    setToken(authToken);

    setAuthCookies(authToken, userData.role, expiresInSeconds);
    try {
      localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, authToken);
      localStorage.setItem(AUTH_USER_STORAGE_KEY, JSON.stringify(userData));
      if (partnerData) {
        localStorage.setItem(AUTH_PARTNER_STORAGE_KEY, JSON.stringify(partnerData));
      } else {
        localStorage.removeItem(AUTH_PARTNER_STORAGE_KEY);
      }
    } catch {
      // ignore
    }

    syncRoleDisplayName(userData);
  };

  // Load & verifikasi auth state ke GET /api/v1/users/me saat aplikasi dimuat
  useEffect(() => {
    let isMounted = true;

    const hydrateSession = async () => {
      try {
        try {
          localStorage.removeItem(LEGACY_USER_PASSWORDS_STORAGE_KEY);
        } catch {
          // ignore
        }

        const storedToken = readCookieValue("token")?.trim() || getStoredAuthToken();
        if (!storedToken || isLegacyMockToken(storedToken)) {
          if (storedToken) {
            clearStoredAuthSession();
          }
          if (isMounted) {
            setToken(null);
            setUser(null);
            setPartner(null);
            setIsLoading(false);
          }
          return;
        }

        // Hydrate cache lokal terlebih dahulu agar UI tidak berkedip
        const storedUserRaw = localStorage.getItem(AUTH_USER_STORAGE_KEY);
        const storedPartnerRaw = localStorage.getItem(AUTH_PARTNER_STORAGE_KEY);
        if (isMounted) {
          setToken(storedToken);
          if (storedUserRaw) {
            try {
              setUser(JSON.parse(storedUserRaw));
            } catch {
              // ignore corrupt cache
            }
          }
          if (storedPartnerRaw) {
            try {
              setPartner(JSON.parse(storedPartnerRaw));
            } catch {
              // ignore corrupt cache
            }
          }
        }

        // Validasi JWT dan segarkan profil user dari backend Golang
        const meData = await getMeApi(storedToken);
        if (!isMounted) return;

        let cachedAuthProvider: "password" | "google" | undefined;
        let cachedHasPassword: boolean | undefined;
        try {
          const latestCachedRaw = localStorage.getItem(AUTH_USER_STORAGE_KEY);
          if (latestCachedRaw) {
            const parsedCached = JSON.parse(latestCachedRaw) as Partial<User>;
            if (String(parsedCached.id) === String(meData.user.id)) {
              cachedAuthProvider = parsedCached.auth_provider;
              cachedHasPassword = parsedCached.has_password;
            }
          }
        } catch {
          // ignore
        }

        const resolvedAuthProvider =
          meData.user.auth_provider ?? cachedAuthProvider ?? "password";
        const freshUser: User = {
          ...mapBackendUserToFrontendUser(meData.user),
          auth_provider: resolvedAuthProvider,
          has_password:
            resolvedAuthProvider === "google"
              ? false
              : typeof cachedHasPassword === "boolean"
              ? cachedHasPassword
              : true,
        };
        const freshPartner = buildPartnerMetadata(freshUser);
        persistAuthSession(storedToken, freshUser, freshPartner);
      } catch (err) {
        if (!isMounted) return;
        if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
          clearStoredAuthSession();
          setToken(null);
          setUser(null);
          setPartner(null);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    void hydrateSession();

    return () => {
      isMounted = false;
    };
  }, []);

  const login = async (
    email: string,
    password: string,
    _remember = false,
    selectedRole?: AuthRole
  ) => {
    setIsLoading(true);
    try {
      const loginData = await loginApi({
        email: email.trim().toLowerCase(),
        password,
      });

      const backendUser = loginData.user;

      // Isolasi Ketat Role per Portal: tolak jika role akun tidak sesuai portal login
      if (selectedRole && backendUser.role !== selectedRole) {
        const roleNames: Record<AuthRole, string> = {
          partner: "Partner",
          admin: "Admin",
          designer: "Designer",
        };
        setIsLoading(false);
        return {
          success: false,
          message: `Akses Ditolak: Akun '${backendUser.email}' adalah akun ${roleNames[backendUser.role]}, tidak dapat masuk di halaman ${roleNames[selectedRole]}. Silakan gunakan link login khusus ${roleNames[backendUser.role]}.`,
        };
      }

      const userData = mapBackendUserToFrontendUser(backendUser);
      const partnerData = buildPartnerMetadata(userData);
      const maxAge =
        typeof loginData.expires_in === "number" && loginData.expires_in > 0
          ? loginData.expires_in
          : DEFAULT_SESSION_MAX_AGE_SECONDS;

      persistAuthSession(loginData.token, userData, partnerData, maxAge);

      setIsLoading(false);
      return { success: true, role: backendUser.role };
    } catch (err) {
      setIsLoading(false);
      return {
        success: false,
        message: mapAuthErrorMessage(err, "Terjadi kesalahan saat masuk"),
      };
    }
  };

  const loginWithGoogle = async (expectedRole?: AuthRole) => {
    setIsLoading(true);
    try {
      // Prioritaskan cookie "token" terbaru yang diset oleh /api/auth/google/callback
      const authToken = readCookieValue("token")?.trim() || getStoredAuthToken();

      if (!authToken || isLegacyMockToken(authToken)) {
        clearStoredAuthSession();
        setUser(null);
        setPartner(null);
        setToken(null);
        setIsLoading(false);
        return {
          success: false,
          message: "Token autentikasi Google tidak ditemukan. Silakan masuk kembali.",
        };
      }

      const meData = await getMeApi(authToken);
      const backendUser = meData.user;

      if (expectedRole && backendUser.role !== expectedRole) {
        const roleNames: Record<AuthRole, string> = {
          partner: "Partner",
          admin: "Admin",
          designer: "Designer",
        };
        clearStoredAuthSession();
        setUser(null);
        setPartner(null);
        setToken(null);
        setIsLoading(false);
        return {
          success: false,
          message: `Akses Ditolak: Akun '${backendUser.email}' adalah akun ${roleNames[backendUser.role]}, tidak dapat masuk di halaman ${roleNames[expectedRole]}. Silakan gunakan halaman login khusus ${roleNames[backendUser.role]}.`,
        };
      }

      const userData: User = {
        ...mapBackendUserToFrontendUser(backendUser),
        auth_provider: "google",
        has_password: false,
      };
      const partnerData = buildPartnerMetadata(userData);

      persistAuthSession(authToken, userData, partnerData, DEFAULT_SESSION_MAX_AGE_SECONDS);

      upsertRegisteredAdminUser({
        name: userData.name,
        email: userData.email,
        role: backendUser.role,
        phone: userData.phone ?? undefined,
        authProvider: "google",
      });

      setIsLoading(false);
      return { success: true, role: backendUser.role };
    } catch (err) {
      clearStoredAuthSession();
      setUser(null);
      setPartner(null);
      setToken(null);
      setIsLoading(false);
      return {
        success: false,
        message: mapAuthErrorMessage(err, "Gagal memverifikasi sesi Google."),
      };
    }
  };

  const updateUserPassword = (newPassword: string, currentPassword?: string) => {
    if (!user) {
      return { success: false, message: "Sesi pengguna tidak ditemukan." };
    }
    const cleanNew = newPassword.trim();
    if (cleanNew.length < 8) {
      return { success: false, message: "Kata sandi baru minimal 8 karakter." };
    }

    const alreadyHasPassword = user.has_password !== false;
    if (alreadyHasPassword && (!currentPassword || !currentPassword.trim())) {
      return { success: false, message: "Masukkan kata sandi saat ini." };
    }

    const updatedUser: User = {
      ...user,
      has_password: true,
    };
    setUser(updatedUser);
    try {
      localStorage.setItem(AUTH_USER_STORAGE_KEY, JSON.stringify(updatedUser));
    } catch {
      // ignore
    }
    return { success: true };
  };

  const updateUserProfile = async (data: { name?: string; phone?: string }) => {
    const cleanName = data.name?.trim();
    const cleanPhone = data.phone?.trim();
    const activeToken = token || getStoredAuthToken();

    if (activeToken && !isLegacyMockToken(activeToken)) {
      try {
        const updatedBackendUser = await updateMeApi({
          ...(cleanName ? { name: cleanName } : {}),
          ...(cleanPhone !== undefined ? { phone: cleanPhone } : {}),
        });
        const mergedUser: User = {
          ...mapBackendUserToFrontendUser(updatedBackendUser),
          auth_provider:
            user?.auth_provider ?? updatedBackendUser.auth_provider ?? "password",
          has_password:
            (user?.auth_provider ?? updatedBackendUser.auth_provider) === "google"
              ? false
              : user?.has_password ?? true,
        };
        const updatedPartner = buildPartnerMetadata(mergedUser);
        persistAuthSession(activeToken, mergedUser, updatedPartner);
        return { success: true };
      } catch (err) {
        return {
          success: false,
          message: mapAuthErrorMessage(err, "Gagal memperbarui profil ke server."),
        };
      }
    }

    if (user) {
      const updatedUser: User = {
        ...user,
        ...(cleanName ? { name: cleanName } : {}),
        ...(cleanPhone !== undefined ? { phone: cleanPhone } : {}),
      };
      setUser(updatedUser);
      try {
        localStorage.setItem(AUTH_USER_STORAGE_KEY, JSON.stringify(updatedUser));
        syncRoleDisplayName(updatedUser);
      } catch {
        // ignore
      }
    }
    return { success: true };
  };

  const register = async (data: RegisterPartnerData) => {
    setIsLoading(true);
    try {
      const cleanEmail = data.email.trim().toLowerCase();
      const cleanName = data.name.trim();
      const cleanPhone = data.phone?.trim();
      const cleanBusinessName = data.nama_bisnis.trim();

      // 1. Daftarkan akun ke backend Golang (POST /api/v1/auth/register)
      await registerApi({
        name: cleanName,
        email: cleanEmail,
        password: data.password,
        phone: cleanPhone,
      });

      // 2. Auto-login ke backend Golang (POST /api/v1/auth/login) untuk memperoleh JWT asli
      try {
        const loginData = await loginApi({
          email: cleanEmail,
          password: data.password,
        });

        const newUser = mapBackendUserToFrontendUser(loginData.user);
        const newPartner = buildPartnerMetadata(newUser, cleanBusinessName);
        const maxAge =
          typeof loginData.expires_in === "number" && loginData.expires_in > 0
            ? loginData.expires_in
            : DEFAULT_SESSION_MAX_AGE_SECONDS;

        persistAuthSession(loginData.token, newUser, newPartner, maxAge);

        upsertRegisteredAdminUser({
          name: newUser.name,
          email: newUser.email,
          role: "partner",
          phone: newUser.phone ?? undefined,
          businessName: cleanBusinessName,
          authProvider: "password",
        });

        setIsLoading(false);
        return { success: true, autoLoggedIn: true };
      } catch {
        // Fallback aman: akun sudah tercatat di backend (201), arahkan ke /login
        setIsLoading(false);
        return {
          success: true,
          autoLoggedIn: false,
          message: "Pendaftaran berhasil! Silakan masuk menggunakan akun yang baru dibuat.",
        };
      }
    } catch (err) {
      setIsLoading(false);
      return {
        success: false,
        message: mapAuthErrorMessage(err, "Gagal melakukan pendaftaran akun partner"),
      };
    }
  };

  const logout = async (redirectTo?: unknown) => {
    const targetUrl =
      typeof redirectTo === "string" && redirectTo.trim()
        ? redirectTo
        : "/login";

    const activeToken = token || getStoredAuthToken();
    if (activeToken && !isLegacyMockToken(activeToken)) {
      try {
        await logoutApi(activeToken);
      } catch {
        // Tetap lanjutkan pembersihan sesi lokal meski request logout gagal
      }
    }

    setUser(null);
    setPartner(null);
    setToken(null);
    clearStoredAuthSession();
    try {
      localStorage.removeItem("inviteu_partner_name");
      localStorage.removeItem("inviteu_partner_email");
      localStorage.removeItem("inviteu_partner_phone");
      window.dispatchEvent(new Event("inviteu_auth_changed"));
    } catch {
      // ignore
    }

    if (typeof window !== "undefined") {
      window.location.replace(targetUrl);
    } else {
      router.replace(targetUrl);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        partner,
        token,
        isAuthenticated: !!token,
        isLoading,
        login,
        loginWithGoogle,
        updateUserPassword,
        updateUserProfile,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth harus digunakan di dalam AuthProvider");
  }
  return context;
}
