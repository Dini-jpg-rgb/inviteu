"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { User, Partner } from "@/types/database";
import { upsertRegisteredAdminUser } from "@/app/(admin)/admin/user-management/data";

const USER_PASSWORDS_STORAGE_KEY = "inviteu_user_passwords_v1";

function readUserPasswords(): Record<string, string> {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(USER_PASSWORDS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") return parsed;
    }
  } catch {
    // ignore
  }
  return {};
}

function saveUserPasswordForEmail(email: string, password: string): void {
  if (typeof window === "undefined") return;
  try {
    const map = readUserPasswords();
    map[email.trim().toLowerCase()] = password;
    localStorage.setItem(USER_PASSWORDS_STORAGE_KEY, JSON.stringify(map));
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
  loginWithGoogle: (params: {
    name: string;
    email: string;
    role: "partner" | "admin" | "designer";
  }) => Promise<{ success: boolean; role: "partner" | "admin" | "designer" }>;
  updateUserPassword: (
    newPassword: string,
    currentPassword?: string
  ) => { success: boolean; message?: string };
  register: (data: RegisterPartnerData) => Promise<{ success: boolean; message?: string }>;
  logout: (redirectTo?: unknown) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const COOKIE_MAX_AGE = 60 * 60 * 24 * 7; // 7 hari

// Helper untuk set cookie
function setAuthCookies(token: string, role: string, remember = false) {
  const maxAge = remember ? COOKIE_MAX_AGE : 60 * 60 * 24; // 1 hari jika tidak remember
  document.cookie = `token=${token}; path=/; max-age=${maxAge}; SameSite=Lax`;
  document.cookie = `role=${role}; path=/; max-age=${maxAge}; SameSite=Lax`;
}

// Helper untuk hapus cookie
function removeAuthCookies() {
  document.cookie = "token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax";
  document.cookie = "role=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax";
  document.cookie = "token=; path=/; max-age=0; SameSite=Lax";
  document.cookie = "role=; path=/; max-age=0; SameSite=Lax";
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [partner, setPartner] = useState<Partner | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  // Load auth state saat aplikasi pertama kali dimuat
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    try {
      const storedToken = localStorage.getItem("inviteu_token");
      const storedUser = localStorage.getItem("inviteu_user");
      const storedPartner = localStorage.getItem("inviteu_partner");

      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
        if (storedPartner) {
          setPartner(JSON.parse(storedPartner));
        }
      }
    } catch (e) {
      console.error("Gagal membaca auth state:", e);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const login = async (
    email: string,
    password: string,
    remember = false,
    selectedRole?: "partner" | "admin" | "designer"
  ) => {
    setIsLoading(true);
    try {
      // 1. Coba hubungi backend jika tersedia
      const apiUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
      let loginSuccess = false;
      let userData: User | null = null;
      let partnerData: Partner | null = null;
      let authToken = "";

      if (apiUrl) {
        try {
          const res = await fetch(`${apiUrl}/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password, role: selectedRole }),
          });
          if (res.ok) {
            const json = await res.json();
            authToken = json.token;
            userData = json.user;
            partnerData = json.partner;
            loginSuccess = true;
          }
        } catch {
          // Backend offline, fallback ke simulasi development
        }
      }

      // 2. Fallback mode offline/development agar FE langsung bisa dites
      if (!loginSuccess) {
        await new Promise((r) => setTimeout(r, 400)); // Simulasi network delay

        const cleanEmail = email.trim().toLowerCase();
        const cleanPassword = password.trim();
        const savedPasswords = readUserPasswords();

        // Akun terdaftar resmi sesuai spesifikasi
        const registeredUsers: Record<
          string,
          { password: string; role: "partner" | "admin" | "designer"; name: string; business?: string }
        > = {
          "admin@gmail.com": {
            password: "111111",
            role: "admin",
            name: "Superadmin InviteU",
          },
          "designer@gmail.com": {
            password: "222222",
            role: "designer",
            name: "Lead Designer InviteU",
          },
          "partner@gmail.com": {
            password: "333333",
            role: "partner",
            name: "Dwi Mahardika (Partner)",
            business: "Mahardika Wedding Planner",
          },
          // Dukungan akun inviteu.id sebelumnya
          "admin@inviteu.id": {
            password: "password123",
            role: "admin",
            name: "Superadmin InviteU",
          },
          "designer@inviteu.id": {
            password: "password123",
            role: "designer",
            name: "Lead Designer InviteU",
          },
          "partner@inviteu.id": {
            password: "password123",
            role: "partner",
            name: "Artha Wedding Partner",
            business: "Artha Wedding & Event",
          },
        };

        // 1. Cek apakah email terdaftar di sistem
        const registeredUser = registeredUsers[cleanEmail];
        const savedCustomPassword = savedPasswords[cleanEmail];

        if (registeredUser) {
          // Isolasi Ketat Role: Jika halaman login dikhususkan untuk role tertentu, tolak jika role tidak cocok
          if (selectedRole && registeredUser.role !== selectedRole) {
            setIsLoading(false);
            const roleNames: Record<string, string> = {
              partner: "Partner",
              admin: "Admin",
              designer: "Designer",
            };
            return {
              success: false,
              message: `Akses Ditolak: Akun '${cleanEmail}' adalah akun ${roleNames[registeredUser.role]}, tidak dapat masuk di halaman ${roleNames[selectedRole]}. Silakan gunakan link login khusus ${roleNames[registeredUser.role]}.`,
            };
          }

          const expectedPassword = savedCustomPassword ?? registeredUser.password;
          if (cleanPassword !== expectedPassword) {
            setIsLoading(false);
            return {
              success: false,
              message: `Kata sandi salah untuk akun ${registeredUser.role}. Silakan periksa kembali.`,
            };
          }

          authToken = `mock_token_${Date.now()}`;
          const targetRole = registeredUser.role;

          if (targetRole === "admin") {
            userData = {
              id: "user_admin_01",
              name: registeredUser.name,
              email: cleanEmail,
              role: "admin",
              status: "active",
              auth_provider: "password",
              has_password: true,
            };
            partnerData = null;
          } else if (targetRole === "designer") {
            userData = {
              id: "user_designer_01",
              name: registeredUser.name,
              email: cleanEmail,
              role: "designer",
              status: "active",
              auth_provider: "password",
              has_password: true,
            };
            partnerData = null;
          } else {
            userData = {
              id: "user_partner_01",
              name: registeredUser.name,
              email: cleanEmail,
              role: "partner",
              status: "active",
              auth_provider: "password",
              has_password: true,
            };
            partnerData = {
              id: "partner_01",
              user_id: "user_partner_01",
              nama_bisnis: registeredUser.business || "Mitra Partner InviteU",
              status: "active",
              active_package_id: "pkg_pro",
            };
          }

          loginSuccess = true;
        } else {
          // Jika akun Google / baru sudah mengatur password di profil, izinkan login di semua role
          if (savedCustomPassword) {
            if (cleanPassword !== savedCustomPassword) {
              setIsLoading(false);
              return {
                success: false,
                message: "Kata sandi salah. Silakan periksa kembali.",
              };
            }
          } else if (selectedRole === "admin" || selectedRole === "designer") {
            setIsLoading(false);
            return {
              success: false,
              message: `Akun ${selectedRole} belum memiliki password atau belum terdaftar. Silakan masuk melalui Google.`,
            };
          }

          // Akun partner umum / pendaftaran baru (fallback)
          if (cleanPassword.length < 6) {
            setIsLoading(false);
            return { success: false, message: "Kata sandi minimal 6 karakter" };
          }

          const targetRole: "partner" | "admin" | "designer" =
            selectedRole ||
            (cleanEmail.includes("admin")
              ? "admin"
              : cleanEmail.includes("designer")
              ? "designer"
              : "partner");

          authToken = `mock_token_${Date.now()}`;
          userData = {
            id: `user_${Date.now()}`,
            name: cleanEmail.split("@")[0].toUpperCase(),
            email: cleanEmail,
            role: targetRole,
            status: "active",
            auth_provider: "password",
            has_password: true,
          };

          if (targetRole === "partner") {
            partnerData = {
              id: `partner_${Date.now()}`,
              user_id: userData.id,
              nama_bisnis: "Bisnis Partner Saya",
              status: "active",
            };
          } else {
            partnerData = null;
          }

          loginSuccess = true;
        }
      }

      if (userData && authToken) {
        setUser(userData);
        setPartner(partnerData);
        setToken(authToken);

        // Simpan ke Cookies & LocalStorage
        setAuthCookies(authToken, userData.role, remember);
        localStorage.setItem("inviteu_token", authToken);
        localStorage.setItem("inviteu_user", JSON.stringify(userData));
        if (partnerData) {
          localStorage.setItem("inviteu_partner", JSON.stringify(partnerData));
        } else {
          localStorage.removeItem("inviteu_partner");
        }

        try {
          if (userData.role === "admin") {
            localStorage.setItem("inviteu_admin_name", userData.name);
            window.dispatchEvent(new Event("inviteu_admin_profile_updated"));
          } else if (userData.role === "designer") {
            localStorage.setItem("inviteu_designer_name", userData.name);
            window.dispatchEvent(new Event("inviteu_designer_profile_updated"));
          } else if (userData.role === "partner") {
            localStorage.setItem("inviteu_partner_name", userData.name);
            window.dispatchEvent(new Event("inviteu_profile_updated"));
          }
        } catch {
          // ignore
        }

        setIsLoading(false);
        return { success: true, role: userData.role as "partner" | "admin" | "designer" };
      }

      setIsLoading(false);
      return { success: false, message: "Terjadi kesalahan saat masuk" };
    } catch {
      setIsLoading(false);
      return { success: false, message: "Gagal terhubung ke server" };
    }
  };

  const loginWithGoogle = async ({
    name,
    email,
    role,
  }: {
    name: string;
    email: string;
    role: "partner" | "admin" | "designer";
  }) => {
    setIsLoading(true);
    await new Promise((r) => setTimeout(r, 350));

    const cleanEmail = email.trim().toLowerCase();
    const cleanName = name.trim() || cleanEmail.split("@")[0];
    const savedPasswords = readUserPasswords();
    const hasCustomPassword = Boolean(savedPasswords[cleanEmail]);

    const authToken = `mock_google_token_${Date.now()}`;
    const userData: User = {
      id: `user_google_${role}_${Date.now()}`,
      name: cleanName,
      email: cleanEmail,
      role,
      status: "active",
      auth_provider: "google",
      has_password: hasCustomPassword,
    };

    const partnerData: Partner | null =
      role === "partner"
        ? {
            id: `partner_google_${Date.now()}`,
            user_id: userData.id,
            nama_bisnis: cleanName,
            status: "active",
          }
        : null;

    setUser(userData);
    setPartner(partnerData);
    setToken(authToken);

    setAuthCookies(authToken, role, true);
    localStorage.setItem("inviteu_token", authToken);
    localStorage.setItem("inviteu_user", JSON.stringify(userData));
    if (partnerData) {
      localStorage.setItem("inviteu_partner", JSON.stringify(partnerData));
    } else {
      localStorage.removeItem("inviteu_partner");
    }

    try {
      if (role === "admin") localStorage.setItem("inviteu_admin_name", cleanName);
      if (role === "designer") localStorage.setItem("inviteu_designer_name", cleanName);
      if (role === "partner") localStorage.setItem("inviteu_partner_name", cleanName);
    } catch {
      // ignore
    }

    upsertRegisteredAdminUser({
      name: cleanName,
      email: cleanEmail,
      role,
      authProvider: "google",
    });

    setIsLoading(false);
    return { success: true, role };
  };

  const updateUserPassword = (newPassword: string, currentPassword?: string) => {
    if (!user) {
      return { success: false, message: "Sesi pengguna tidak ditemukan." };
    }
    const cleanNew = newPassword.trim();
    if (cleanNew.length < 8) {
      return { success: false, message: "Kata sandi baru minimal 8 karakter." };
    }

    const cleanEmail = user.email.trim().toLowerCase();
    const savedPasswords = readUserPasswords();
    const alreadyHasPassword = user.has_password !== false;

    if (alreadyHasPassword) {
      if (!currentPassword || !currentPassword.trim()) {
        return { success: false, message: "Masukkan kata sandi saat ini." };
      }
      const existingSaved = savedPasswords[cleanEmail];
      if (existingSaved && currentPassword.trim() !== existingSaved) {
        return { success: false, message: "Kata sandi saat ini tidak sesuai." };
      }
    }

    saveUserPasswordForEmail(cleanEmail, cleanNew);
    const updatedUser: User = {
      ...user,
      has_password: true,
    };
    setUser(updatedUser);
    try {
      localStorage.setItem("inviteu_user", JSON.stringify(updatedUser));
    } catch {
      // ignore
    }
    return { success: true };
  };

  const register = async (data: RegisterPartnerData) => {
    setIsLoading(true);
    try {
      await new Promise((r) => setTimeout(r, 700));

      const cleanEmail = data.email.trim().toLowerCase();
      saveUserPasswordForEmail(cleanEmail, data.password.trim());

      const authToken = `mock_token_${Date.now()}`;
      const newUser: User = {
        id: `user_${Date.now()}`,
        name: data.name,
        email: cleanEmail,
        phone: data.phone,
        role: "partner",
        status: "active",
        auth_provider: "password",
        has_password: true,
      };

      const newPartner: Partner = {
        id: `partner_${Date.now()}`,
        user_id: newUser.id,
        nama_bisnis: data.nama_bisnis,
        phone: data.phone,
        status: "active",
      };

      setUser(newUser);
      setPartner(newPartner);
      setToken(authToken);

      setAuthCookies(authToken, "partner", true);
      localStorage.setItem("inviteu_token", authToken);
      localStorage.setItem("inviteu_user", JSON.stringify(newUser));
      localStorage.setItem("inviteu_partner", JSON.stringify(newPartner));
      try {
        localStorage.setItem("inviteu_partner_name", data.name);
        window.dispatchEvent(new Event("inviteu_profile_updated"));
      } catch {
        // ignore
      }

      upsertRegisteredAdminUser({
        name: data.name,
        email: cleanEmail,
        role: "partner",
        phone: data.phone,
        businessName: data.nama_bisnis,
        authProvider: "password",
      });

      setIsLoading(false);
      return { success: true };
    } catch {
      setIsLoading(false);
      return { success: false, message: "Gagal melakukan pendaftaran akun partner" };
    }
  };

  const logout = (redirectTo?: unknown) => {
    const targetUrl =
      typeof redirectTo === "string" && redirectTo.trim()
        ? redirectTo
        : "/login";
    setUser(null);
    setPartner(null);
    setToken(null);
    removeAuthCookies();
    try {
      localStorage.removeItem("inviteu_token");
      localStorage.removeItem("inviteu_user");
      localStorage.removeItem("inviteu_partner");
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
