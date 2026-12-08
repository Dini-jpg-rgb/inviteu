"use client";

import React from "react";
import { AdminUserItem } from "../data";

interface ViewUserDrawerProps {
  user: AdminUserItem | null;
  isOpen: boolean;
  onClose: () => void;
  onDeactivateClick: (user: AdminUserItem) => void;
  onActivateClick: (user: AdminUserItem) => void;
}

export function ViewUserDrawer({
  user,
  isOpen,
  onClose,
  onDeactivateClick,
  onActivateClick,
}: ViewUserDrawerProps) {
  if (!isOpen || !user) return null;

  const isAktif = user.status === "Aktif";
  const isDesigner = user.role === "Designer";
  const isPartner = user.role === "Partner";
  const isAdmin = user.role === "Admin";

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-2xs transition-opacity animate-fadeIn"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white border-l border-[#e5e0db] p-6 shadow-2xl flex flex-col justify-between overflow-y-auto z-10 rounded-none">
          {/* Top Section */}
          <div className="space-y-6">
            {/* Header: Detail Akun & Yellow Close Button */}
            <div className="flex items-center justify-between pb-3 border-b border-[#e5e0db]">
              <h2 className="text-xl font-bold text-[#24140b] tracking-tight">
                Detail Akun
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup"
                className="w-7 h-7 rounded-none bg-[#f5a638] hover:bg-[#e09228] text-[#24140b] font-bold flex items-center justify-center transition-transform hover:scale-105 active:scale-95 cursor-pointer text-xs"
              >
                ✕
              </button>
            </div>

            {/* User Profile Header */}
            <div className="flex items-center gap-3.5">
              <div
                className={`w-12 h-12 rounded-full ${user.avatarBg || "bg-[#c29665]"} text-white font-bold text-base flex items-center justify-center shrink-0 shadow-xs`}
              >
                {user.initials}
              </div>

              <div>
                <h3 className="font-bold text-base text-[#24140b] tracking-tight">
                  {user.fullName || user.name}
                </h3>
                <p className="text-xs text-neutral-500 font-normal">{user.email}</p>

                {/* Badges Row */}
                <div className="flex items-center gap-1.5 mt-1.5">
                  {isAdmin && (
                    <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-[#24140b] text-white">
                      Admin
                    </span>
                  )}
                  {isDesigner && (
                    <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-[#f5a638] text-[#24140b]">
                      Designer
                    </span>
                  )}
                  {isPartner && (
                    <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-[#fef3c7] text-[#92400e] border border-[#fde68a]">
                      Partner
                    </span>
                  )}

                  {/* Status Badge */}
                  {isAktif ? (
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#1b7a42] text-white">
                      Aktif
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-neutral-200 text-neutral-700">
                      Nonaktif
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* DATA AKUN Section */}
            <div>
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 mb-2">
                DATA AKUN
              </h4>
              <div className="divide-y divide-[#e5e0db] text-xs">
                <div className="py-2.5 flex items-center justify-between">
                  <span className="text-neutral-500">Role</span>
                  <span className="font-semibold text-[#24140b]">{user.role}</span>
                </div>
                <div className="py-2.5 flex items-center justify-between">
                  <span className="text-neutral-500">Status</span>
                  <span className="font-semibold text-[#24140b]">{user.status}</span>
                </div>
                <div className="py-2.5 flex items-center justify-between">
                  <span className="text-neutral-500">Dibuat pada</span>
                  <span className="font-semibold text-[#24140b]">{user.createdAt}</span>
                </div>
                <div className="py-2.5 flex items-center justify-between">
                  <span className="text-neutral-500">Aktivitas terakhir</span>
                  <span className="font-semibold text-[#24140b]">{user.lastActive}</span>
                </div>
              </div>
            </div>

            {/* AKTIVITAS AKUN Section */}
            <div>
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 mb-3">
                AKTIVITAS AKUN
              </h4>
              <div className="space-y-3 text-xs">
                {(user.activities || []).map((act, i) => (
                  <div key={i} className="flex items-start gap-2.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#f5a638]/40 border border-[#f5a638] shrink-0 mt-0.5" />
                    <div>
                      <h5 className="font-bold text-xs text-[#24140b] leading-tight">
                        {act.title}
                      </h5>
                      <p className="text-[10px] text-neutral-400 font-normal mt-0.5">
                        {act.time}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Bottom Action Buttons */}
          <div className="pt-4 border-t border-[#e5e0db] flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-none border border-[#e5e0db] py-2 px-4 text-xs font-semibold text-[#24140b] hover:bg-[#faf7f3] transition-colors cursor-pointer text-center"
            >
              Tutup
            </button>

            {isAktif ? (
              <button
                type="button"
                onClick={() => onDeactivateClick(user)}
                className="flex-1 rounded-none bg-[#c5221f] hover:bg-[#b01e1b] text-white py-2 px-4 text-xs font-semibold transition-colors cursor-pointer text-center shadow-xs"
              >
                Nonaktifkan
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onActivateClick(user)}
                className="flex-1 rounded-none bg-[#15803d] hover:bg-[#166534] text-white py-2 px-4 text-xs font-semibold transition-colors cursor-pointer text-center shadow-xs"
              >
                Aktifkan
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
