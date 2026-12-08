"use client";

import React, { useState } from "react";
import { AdminUserItem } from "../data";

interface DeactivateUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (user: AdminUserItem, reason?: string) => void;
  user: AdminUserItem | null;
}

export function DeactivateUserModal({
  isOpen,
  onClose,
  onConfirm,
  user,
}: DeactivateUserModalProps) {
  const [reason, setReason] = useState("");

  if (!isOpen || !user) return null;

  const handleDeactivate = () => {
    onConfirm(user, reason);
    setReason("");
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-[1px] animate-fadeIn">
      <div className="bg-white rounded-none border border-[#e5e0db] max-w-md w-full p-6 shadow-2xl space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#e5e0db] pb-3">
          <h3 className="text-base font-bold text-[#24140b]">
            Nonaktifkan akun Partner?
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-neutral-400 hover:text-neutral-800 text-sm cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Target Partner Name */}
        <div>
          <span className="font-bold text-xs text-[#24140b] block">
            {user.businessProfile?.businessName || user.fullName || "Lumina Photography"}
          </span>
        </div>

        {/* Bullet Points */}
        <div className="space-y-2 text-xs text-neutral-600">
          <div className="flex items-start gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#f5a638] shrink-0 mt-1.5" />
            <p>Partner tidak dapat login sampai akun diaktifkan kembali.</p>
          </div>
          <div className="flex items-start gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#f5a638] shrink-0 mt-1.5" />
            <p>Data akun, package, dan transaksi tidak dihapus.</p>
          </div>
          <div className="flex items-start gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#f5a638] shrink-0 mt-1.5" />
            <p>Invitation yang sudah published mengikuti masa aktifnya.</p>
          </div>
        </div>

        {/* Alasan (opsional) */}
        <div className="pt-1">
          <label className="text-xs font-bold text-[#24140b] block mb-1">
            Alasan (opsional)
          </label>
          <input
            type="text"
            placeholder="Contoh: permintaan dari Partner"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full border border-[#e5e0db] rounded-none px-3 py-2 text-xs text-[#24140b] placeholder:text-neutral-400 focus:outline-none focus:border-[#f5a638]"
          />
        </div>

        {/* Footer Buttons */}
        <div className="flex justify-end gap-2.5 pt-3 border-t border-[#e5e0db]">
          <button
            type="button"
            onClick={onClose}
            className="bg-white hover:bg-neutral-50 border border-[#e5e0db] text-[#24140b] font-bold text-xs px-5 py-2 rounded-none transition-colors cursor-pointer"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={handleDeactivate}
            className="bg-[#c5221f] hover:bg-[#b01e1b] text-white font-bold text-xs px-5 py-2 rounded-none transition-colors shadow-2xs cursor-pointer"
          >
            Nonaktifkan
          </button>
        </div>
      </div>
    </div>
  );
}
