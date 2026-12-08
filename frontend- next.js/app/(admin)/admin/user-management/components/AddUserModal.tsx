"use client";

import React, { useState } from "react";
import { addNewAdminUser, UserRole, UserStatus } from "../data";

interface AddUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (name: string) => void;
}

export function AddUserModal({ isOpen, onClose, onSuccess }: AddUserModalProps) {
  const [role, setRole] = useState<"Admin" | "Designer">("Designer");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState<UserStatus>("Aktif");

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !password.trim()) return;

    const initials = name
      .trim()
      .split(" ")
      .map((s) => s[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "U";

    addNewAdminUser({
      id: `user-${Date.now()}`,
      name: name.trim(),
      fullName: name.trim(),
      email: email.trim(),
      password: password,
      role: role,
      package: "-",
      lastActive: "Baru saja",
      createdAt: "Hari ini",
      status: status,
      initials: initials,
      avatarBg: role === "Admin" ? "bg-[#24140b]" : "bg-[#d97706]",
      totalPaid: "Rp 0",
      businessProfile: {
        businessName: name.trim(),
        personInCharge: name.trim(),
        email: email.trim(),
        phone: "-",
        city: "Indonesia",
        registeredDate: "Hari ini",
      },
      activePackage: {
        name: role === "Admin" ? "Admin Access" : "Designer Access",
        price: "Rp 0",
        quotaUsed: 0,
        quotaMax: 100,
        remainingText: "Akses Penuh",
        purchaseDate: "Hari ini",
        tierTemplate: "Semua Tier",
        addonText: "-",
      },
      transactions: [],
      activities: [
        { title: `Akun ${role} dibuat`, time: "Baru saja oleh Admin InviteU" },
      ],
    });

    onSuccess(name.trim());
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-[1px] animate-fadeIn">
      <div className="bg-white rounded-none border border-[#e5e0db] max-w-md w-full p-6 shadow-2xl space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#e5e0db] pb-3">
          <h3 className="text-base font-bold text-[#24140b]">
            Tambah akun
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-neutral-400 hover:text-neutral-800 text-sm cursor-pointer"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Role Toggle Selector */}
          <div>
            <label className="text-xs font-bold text-[#24140b] block mb-1.5">
              Role
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole("Admin")}
                className={`p-3 border rounded-none flex items-center gap-2.5 text-xs font-bold transition-all cursor-pointer ${
                  role === "Admin"
                    ? "bg-[#f5a638] border-[#e09228] text-[#24140b]"
                    : "bg-white border-[#e5e0db] text-neutral-700 hover:bg-neutral-50"
                }`}
              >
                <span
                  className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${
                    role === "Admin"
                      ? "border-[#24140b] bg-[#24140b]"
                      : "border-neutral-300 bg-white"
                  }`}
                >
                  {role === "Admin" && (
                    <span className="w-1.5 h-1.5 rounded-full bg-white" />
                  )}
                </span>
                <span>Admin</span>
              </button>

              <button
                type="button"
                onClick={() => setRole("Designer")}
                className={`p-3 border rounded-none flex items-center gap-2.5 text-xs font-bold transition-all cursor-pointer ${
                  role === "Designer"
                    ? "bg-[#f5a638] border-[#e09228] text-[#24140b]"
                    : "bg-white border-[#e5e0db] text-neutral-700 hover:bg-neutral-50"
                }`}
              >
                <span
                  className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${
                    role === "Designer"
                      ? "border-[#24140b] bg-[#24140b]"
                      : "border-neutral-300 bg-white"
                  }`}
                >
                  {role === "Designer" && (
                    <span className="w-1.5 h-1.5 rounded-full bg-white" />
                  )}
                </span>
                <span>Designer</span>
              </button>
            </div>
          </div>

          {/* Nama lengkap */}
          <div>
            <label className="text-xs font-bold text-[#24140b] block mb-1">
              Nama lengkap
            </label>
            <input
              type="text"
              required
              placeholder="Contoh: Jack Mintabae"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border border-[#e5e0db] rounded-none px-3 py-2 text-xs text-[#24140b] focus:outline-none focus:border-[#f5a638]"
            />
          </div>

          {/* Email */}
          <div>
            <label className="text-xs font-bold text-[#24140b] block mb-1">
              Email
            </label>
            <input
              type="email"
              required
              placeholder="jack@inviteu.id"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-[#e5e0db] rounded-none px-3 py-2 text-xs text-[#24140b] focus:outline-none focus:border-[#f5a638]"
            />
          </div>

          {/* Password */}
          <div>
            <label className="text-xs font-bold text-[#24140b] block mb-1">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                minLength={6}
                placeholder="Minimal 6 karakter"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border border-[#e5e0db] rounded-none pl-3 pr-9 py-2 text-xs text-[#24140b] focus:outline-none focus:border-[#f5a638]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-[#24140b] cursor-pointer"
              >
                {showPassword ? (
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                  </svg>
                ) : (
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {/* Status awal */}
          <div>
            <label className="text-xs font-bold text-[#24140b] block mb-1">
              Status awal
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as UserStatus)}
              className="w-full border border-[#e5e0db] rounded-none px-3 py-2 text-xs font-medium text-[#24140b] focus:outline-none focus:border-[#f5a638] bg-white cursor-pointer"
            >
              <option value="Aktif">Aktif</option>
              <option value="Nonaktif">Nonaktif</option>
            </select>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-2.5 pt-3 border-t border-[#e5e0db]">
            <button
              type="button"
              onClick={onClose}
              className="bg-white hover:bg-neutral-50 border border-[#e5e0db] text-[#24140b] font-bold text-xs px-5 py-2 rounded-none transition-colors cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="bg-[#24140b] hover:bg-black text-white font-bold text-xs px-6 py-2 rounded-none transition-colors cursor-pointer shadow-2xs"
            >
              Buat Akun
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
