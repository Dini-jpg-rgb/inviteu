"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { usePartner } from "@/context/PartnerContext";

export interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export function Sidebar({ isOpen = false, onClose }: SidebarProps) {
  const pathname = usePathname();
  const { logout } = useAuth();
  const { activePackage } = usePartner();

  const [partnerName, setPartnerName] = useState("Undiksha Team");

  React.useEffect(() => {
    const syncProfile = () => {
      try {
        const savedName = localStorage.getItem("inviteu_partner_name");
        if (savedName) setPartnerName(savedName);
      } catch {
        // ignore
      }
    };

    syncProfile();
    window.addEventListener("inviteu_profile_updated", syncProfile);
    window.addEventListener("storage", syncProfile);
    return () => {
      window.removeEventListener("inviteu_profile_updated", syncProfile);
      window.removeEventListener("storage", syncProfile);
    };
  }, []);

  const activePackageName =
    activePackage === "basic"
      ? "Basic"
      : activePackage === "medium"
      ? "Medium"
      : activePackage === "pro" || activePackage === "premium"
      ? "Pro"
      : "";

  const maxQuota = activePackage === "medium" ? 15 : activePackage === "pro" ? 20 : 10;
  const usedQuota = activePackage === "medium" ? 13 : 8;
  const remainingQuota = Math.max(0, maxQuota - usedQuota);

  // Menu order matching Gambar 1 & Gambar 2 exactly:
  // Dashboard -> Package -> Template -> My Invitations -> Invoice & Pembayaran
  const navigation = [
    {
      name: "Dashboard",
      href: "/dashboard",
      icon: (
        <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <rect x="3" y="3" width="7" height="7" rx="1.5" strokeWidth={2} />
          <rect x="14" y="3" width="7" height="7" rx="1.5" strokeWidth={2} />
          <rect x="3" y="14" width="7" height="7" rx="1.5" strokeWidth={2} />
          <rect x="14" y="14" width="7" height="7" rx="1.5" strokeWidth={2} />
        </svg>
      ),
    },
    {
      name: "Package",
      href: "/packages",
      icon: (
        <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
        </svg>
      ),
    },
    {
      name: "Template",
      href: "/templates",
      icon: (
        <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <rect x="3" y="4" width="18" height="16" rx="2" strokeWidth={2} />
          <line x1="3" y1="9" x2="21" y2="9" strokeWidth={2} />
          <line x1="9" y1="9" x2="9" y2="20" strokeWidth={2} />
        </svg>
      ),
    },
    {
      name: "My Invitations",
      href: "/invitations",
      icon: (
        <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      ),
    },
    {
      name: "Invoice & Pembayaran",
      href: "/invoice",
      icon: (
        <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
        </svg>
      ),
    },
  ];

  const isProfileActive = pathname === "/profile";

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40 md:hidden transition-opacity"
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed md:sticky top-0 inset-y-0 left-0 z-50 md:z-auto w-[220px] md:w-[210px] shrink-0 h-screen overflow-y-auto bg-[#2d180d] text-[#e3d1c4] p-3.5 flex flex-col justify-between border-r border-[#3e2214] select-none shadow-2xl md:shadow-none transition-transform duration-300 ease-in-out print:hidden ${
          isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <div className="flex flex-col gap-4 relative">
          {/* Mobile Close Button (✕) */}
          <button
            type="button"
            onClick={onClose}
            className="md:hidden absolute -top-1 right-0 text-[#d8c2b3] hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Tutup Menu"
          >
            <span className="text-lg leading-none">✕</span>
          </button>

          {/* InviteU Horizontal Logo & Brand */}
          <div className="pt-1 px-0.5">
            <Link
              href="/dashboard"
              onClick={() => onClose?.()}
              className="flex items-center gap-2.5 group"
            >
              <div className="w-9 h-9 rounded-full bg-white flex items-center justify-center p-1 shadow-md shrink-0 group-hover:scale-105 transition-transform">
                <Image
                  src="/logo-inviteu.svg.svg"
                  alt="InviteU Logo"
                  width={28}
                  height={28}
                  priority
                  unoptimized
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="min-w-0">
                <span className="font-serif font-bold text-base text-white tracking-wide block leading-tight">
                  Invite<span className="text-[#f5a638]">U</span>
                </span>
                <span className="text-[9px] text-[#d8c2b3] block leading-tight font-light truncate">
                  Undangan Digital Online
                </span>
              </div>
            </Link>
          </div>

          {/* Navigation List */}
          <nav className="flex flex-col gap-1 mt-1">
            {navigation.map((item) => {
              const isActive =
                item.href === "/dashboard"
                  ? pathname === "/dashboard"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => onClose?.()}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-semibold transition-all duration-150 ${
                    isActive
                      ? "bg-[#f5a638] text-[#24140b] font-bold shadow-xs"
                      : "text-[#e0cec0] hover:bg-white/5 hover:text-white"
                  }`}
                >
                  {item.icon}
                  <span className="truncate">{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Area: Package Status Card & User Profile Card (Matches Gambar 1 & 2) */}
        <div className="mt-auto pt-4 space-y-2.5">
          {!activePackage ? (
            <div className="rounded-xl p-3.5 border border-[#4a2c1c] bg-[#3a2214]/90 text-[#e3d1c4] space-y-1.5 select-none">
              <p className="text-[9px] uppercase tracking-wider text-[#b59c8b] font-semibold">
                PACKAGE
              </p>
              <h4 className="text-xs font-bold text-white leading-snug">
                Belum ada package
              </h4>
              <Link
                href="/packages"
                onClick={() => onClose?.()}
                className="text-[11px] text-[#f5a638] hover:underline font-bold inline-block pt-0.5"
              >
                Lihat Package →
              </Link>
            </div>
          ) : (
            <div className="bg-white rounded-xl p-3.5 shadow-xs border border-[#3e2417]/15 space-y-1.5 text-zinc-900 select-none">
              <p className="text-[10px] text-zinc-500 font-medium leading-none">
                Package aktif
              </p>
              <h4
                suppressHydrationWarning
                className="text-xs font-bold text-zinc-900 leading-tight"
              >
                {activePackageName}
              </h4>

              <div className="space-y-1 pt-0.5">
                <div className="flex items-center justify-between text-[10px] text-zinc-500 font-medium">
                  <span>Quota invitation</span>
                  <span className="font-bold text-zinc-800 text-[10px]">
                    {usedQuota} / {maxQuota}
                  </span>
                </div>

                <div className="w-full h-1.5 rounded-full bg-[#f0e6d8] overflow-hidden">
                  <div
                    suppressHydrationWarning
                    className="h-full bg-[#f5a638] rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.min(100, Math.max(0, (usedQuota / maxQuota) * 100))}%`,
                    }}
                  />
                </div>

                <div className="text-[10px] text-zinc-500 font-medium pt-0.5">
                  <span suppressHydrationWarning>Sisa {remainingQuota}</span>
                </div>
              </div>
            </div>
          )}

          {/* Bottom White Profile Card matching Gambar 1 & 2 */}
          <div
            className={`bg-white rounded-xl p-3.5 shadow-xs border transition-all space-y-2.5 ${
              isProfileActive
                ? "border-[#f5a638] ring-2 ring-[#f5a638]/50"
                : "border-[#e8dfd5]"
            }`}
          >
            <Link
              href="/profile"
              onClick={() => onClose?.()}
              title="Buka Profil Partner"
              className="block group cursor-pointer"
            >
              <h4
                suppressHydrationWarning
                className="text-xs font-bold text-[#24140b] truncate leading-tight group-hover:text-[#b45309] transition-colors"
              >
                {partnerName}
              </h4>
              <p className="text-[10px] text-[#8c827a] font-medium leading-none mt-1">
                Partner
              </p>
            </Link>

            <div>
              <button
                type="button"
                onClick={() => logout()}
                title="Keluar dari akun"
                className="bg-white hover:bg-neutral-50 border border-[#e0d8ce] text-[#24140b] font-semibold text-[11px] px-3.5 py-1 rounded-md transition-colors cursor-pointer"
              >
                Keluar
              </button>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
