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
  const { logout, user } = useAuth();
  const { activePackage, quotaBalance, lang } = usePartner();
  const isEn = lang === "EN";

  const [partnerName, setPartnerName] = useState("Undiksha Team");

  React.useEffect(() => {
    const syncProfile = () => {
      if (user?.name && user.name.trim()) {
        setPartnerName(user.name);
        return;
      }
      try {
        const savedName = localStorage.getItem("inviteu_partner_name");
        if (savedName && savedName.trim()) {
          setPartnerName(savedName);
        }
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
  }, [user?.name]);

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
      name: isEn ? "Packages" : "Package",
      href: "/packages",
      icon: (
        <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
        </svg>
      ),
    },
    {
      name: isEn ? "Templates" : "Template",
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
      name: isEn ? "Catalog" : "Catalog",
      href: "/catalog",
      icon: (
        <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h12a2 2 0 012 2v12a2 2 0 01-2 2H6a2 2 0 01-2-2V6z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 9h8M8 13h5M8 17h3" />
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
      name: isEn ? "Invoices & Payment History" : "Invoice & Riwayat Pembayaran",
      href: "/invoice",
      icon: (
        <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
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
        className={`fixed md:sticky top-0 inset-y-0 left-0 z-50 md:z-auto w-[220px] md:w-[210px] shrink-0 h-screen overflow-y-auto bg-[#2d180d] text-[#e3d1c4] p-3.5 flex flex-col justify-between border-r border-[#3e2214] select-none shadow-2xl md:shadow-none transition-transform duration-300 ease-in-out print:hidden ${isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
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
                  key={item.href}
                  href={item.href}
                  onClick={() => onClose?.()}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-[4px] text-xs font-semibold transition-all duration-150 ${isActive
                    ? "bg-[#f5a638] text-[#24140b] font-bold shadow-xs"
                    : "text-[#e0cec0] hover:bg-white/5 hover:text-white"
                    }`}
                >
                  {item.icon}
                  <span className="leading-snug">{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Area: Package Status Card & User Profile Card */}
        <div className="mt-auto pt-4 space-y-2.5">
          {!activePackage ? (
            <div className="rounded-[4px] p-3.5 border border-[#4a2c1c] bg-[#3a2214]/90 text-[#e3d1c4] space-y-1.5 select-none">
              <p className="text-[9px] uppercase tracking-wider text-[#b59c8b] font-semibold">
                PACKAGE
              </p>
              <h4 className="text-xs font-bold text-white leading-snug">
                {isEn ? "No active package" : "Belum ada package"}
              </h4>
              <Link
                href="/packages"
                onClick={() => onClose?.()}
                className="text-[11px] text-[#f5a638] hover:underline font-bold inline-block pt-0.5"
              >
                {isEn ? "View Packages →" : "Lihat Package →"}
              </Link>
            </div>
          ) : (
            <div className="rounded-[4px] p-3.5 border border-[#4a2c1c] bg-[#3a2214]/90 text-[#e3d1c4] space-y-1 select-none">
              <p className="text-[9px] uppercase tracking-wider text-[#b59c8b] font-semibold">
                {isEn ? "REMAINING QUOTA" : "SISA QUOTA"}
              </p>
              <p
                suppressHydrationWarning
                className="text-xl font-extrabold text-white leading-tight"
              >
                {quotaBalance}
              </p>
              <p className="text-[10px] text-[#c5b0a2] leading-snug">
                {isEn ? "Active quota" : "Quota aktif"}
              </p>
              <Link
                href="/packages"
                onClick={() => onClose?.()}
                className="text-[11px] text-[#f5a638] hover:underline font-bold inline-block pt-1"
              >
                {isEn ? "View Packages →" : "Lihat Package →"}
              </Link>
            </div>
          )}

          {/* Bottom White Profile Card */}
          <div
            className={`bg-white rounded-[4px] p-3.5 shadow-xs border transition-all space-y-2.5 ${isProfileActive
              ? "border-[#f5a638] ring-2 ring-[#f5a638]/50"
              : "border-[#e8dfd5]"
              }`}
          >
            <Link
              href="/profile"
              onClick={() => onClose?.()}
              title={isEn ? "Open Partner Profile" : "Buka Profil Partner"}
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
                onClick={(e) => {
                  e.stopPropagation();
                  onClose?.();
                  logout("/login");
                }}
                title={isEn ? "Sign out of account" : "Keluar dari akun"}
                className="bg-white hover:bg-neutral-50 border border-[#e0d8ce] text-[#24140b] font-semibold text-[11px] px-3.5 py-1 rounded-[4px] transition-colors cursor-pointer"
              >
                {isEn ? "Sign Out" : "Keluar"}
              </button>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
