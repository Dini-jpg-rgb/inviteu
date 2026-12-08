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
  const { activePackage, invitations } = usePartner();

  const [partnerName, setPartnerName] = useState("Undiksha Team");
  const [customPhoto, setCustomPhoto] = useState<string | null>(null);

  // Sync profile from localStorage on client-side only (prevents SSR hydration mismatch)
  React.useEffect(() => {
    const syncProfile = () => {
      try {
        const savedName = localStorage.getItem("inviteu_partner_name");
        if (savedName) setPartnerName(savedName);
        const savedPhoto = localStorage.getItem("inviteu_partner_photo");
        setCustomPhoto(savedPhoto || null);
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

  const maxQuota =
    activePackage === "basic"
      ? 5
      : activePackage === "medium"
      ? 20
      : 15;

  const usedQuota = invitations.filter((i) => i.status === "Published").length;
  const remainingQuota = Math.max(0, maxQuota - usedQuota);

  const navigation = [
    {
      name: "Dashboard",
      href: "/dashboard",
      icon: (
        <svg className="w-[18px] h-[18px] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
        </svg>
      ),
    },
    {
      name: "My Invitations",
      href: "/invitations",
      icon: (
        <svg className="w-[18px] h-[18px] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="9" y1="13" x2="15" y2="13" />
          <line x1="9" y1="17" x2="13" y2="17" />
        </svg>
      ),
    },
    {
      name: "Template",
      href: "/templates",
      icon: (
        <svg className="w-[18px] h-[18px] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="9" cy="11" r="4" />
          <rect x="13" y="5" width="7" height="6" rx="1" />
          <path d="M14 14l4 6h-8l4-6z" />
        </svg>
      ),
    },
    {
      name: "Package",
      href: "/packages",
      icon: (
        <svg className="w-[18px] h-[18px] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
          <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
          <line x1="12" y1="22.08" x2="12" y2="12" />
        </svg>
      ),
    },
    {
      name: "Invoice & Pembayaran",
      href: "/invoice",
      icon: (
        <svg className="w-[18px] h-[18px] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="17 2 21 6 17 10" />
          <line x1="3" y1="6" x2="21" y2="6" />
          <polyline points="7 22 3 18 7 14" />
          <line x1="21" y1="18" x2="3" y2="18" />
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
        style={{ fontFamily: "'Poppins', sans-serif" }}
        className={`fixed md:sticky top-0 inset-y-0 left-0 z-50 md:z-auto w-[270px] md:w-[250px] shrink-0 h-screen overflow-y-auto bg-[#361e0f] text-[#e3d1c4] p-4 sm:p-5 flex flex-col justify-between border-r border-[#492915] select-none shadow-2xl md:shadow-none transition-transform duration-300 ease-in-out print:hidden ${
          isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <div className="flex flex-col gap-6 relative">
          {/* Mobile Close Button (✕) */}
          <button
            type="button"
            onClick={onClose}
            className="md:hidden absolute -top-1 right-0 text-[#d8c2b3] hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Tutup Menu"
          >
            <span className="text-lg leading-none">✕</span>
          </button>

          {/* InviteU Circular Logo + Title & Subtitle (Matches Photo 2) */}
          <div className="pt-1">
            <Link
              href="/dashboard"
              onClick={() => onClose?.()}
              className="flex items-center gap-3 group"
            >
              <div className="w-14 h-14 rounded-full bg-white flex items-center justify-center p-1.5 shadow-md shrink-0 group-hover:scale-105 transition-transform">
                <Image
                  src="/logo-inviteu.svg.svg"
                  alt="InviteU Logo"
                  width={48}
                  height={48}
                  priority
                  unoptimized
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="min-w-0">
                <h2 className="text-[20px] font-bold text-[#f5a638] leading-tight tracking-tight">
                  InviteU
                </h2>
                <p className="text-[11px] text-[#d8c2b3] font-normal leading-tight mt-0.5 truncate">
                  Undangan Digital Online
                </p>
              </div>
            </Link>
          </div>

          {/* Navigation List with Icons (Matches Photo 2) */}
          <nav className="flex flex-col gap-1.5">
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
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13px] font-medium transition-all duration-150 ${
                    isActive
                      ? "bg-[#f5a638] text-[#2d1b11] font-semibold shadow-xs"
                      : "text-[#e7d8cc] hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <span className={isActive ? "text-[#2d1b11]" : "text-[#e7d8cc]"}>
                    {item.icon}
                  </span>
                  <span className="truncate">{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Area: Quota Tersisa & User Profile (Matches Photo 2) */}
        <div className="mt-auto pt-4 space-y-2.5">
          {/* Kotak QUOTA TERSISA bergaya Dark Outline seperti Foto 2 */}
          {activePackage && (
            <div className="bg-[#3d2312] rounded-2xl p-3.5 border border-[#724a2b] space-y-2 text-white select-none">
              <p className="text-[10px] uppercase tracking-wider text-[#d8b89c] font-semibold">
                QUOTA TERSISA
              </p>

              <div className="flex items-baseline gap-1.5">
                <span
                  suppressHydrationWarning
                  className="text-xl font-bold text-white leading-none"
                >
                  {remainingQuota}
                </span>
                <span
                  suppressHydrationWarning
                  className="text-xs text-[#d8c2b3] font-normal"
                >
                  dari {maxQuota}
                </span>
              </div>

              {/* Progress bar */}
              <div className="w-full h-1.5 rounded-full bg-white overflow-hidden">
                <div
                  suppressHydrationWarning
                  className="h-full bg-[#f5a638] rounded-full transition-all duration-300"
                  style={{
                    width: `${Math.min(100, Math.max(12, (remainingQuota / maxQuota) * 100))}%`,
                  }}
                />
              </div>

              <div className="pt-0.5">
                <Link
                  href="/packages"
                  onClick={() => onClose?.()}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-[#f5a638] hover:text-[#ffc168] transition-colors"
                >
                  <span>Lihat Package</span>
                  <span>→</span>
                </Link>
              </div>
            </div>
          )}

          {/* Profile Section at Bottom Left (Matches Photo 2) */}
          <div
            className={`bg-white rounded-2xl p-3 flex items-center gap-3 shadow-sm border transition-all ${
              isProfileActive
                ? "border-[#f5a638] ring-2 ring-[#f5a638]/50"
                : "border-white/90 hover:border-zinc-300"
            }`}
          >
            {/* Avatar Icon */}
            <Link
              href="/profile"
              onClick={() => onClose?.()}
              title="Buka Profil Partner"
              className="w-10 h-10 rounded-full bg-zinc-200 overflow-hidden flex items-center justify-center shrink-0 text-zinc-500 border border-zinc-300 hover:scale-105 transition-transform"
            >
              {customPhoto ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={customPhoto}
                  alt="Avatar"
                  className="w-full h-full object-cover"
                />
              ) : (
                <svg className="w-6 h-6 text-zinc-400" viewBox="0 0 24 24" fill="currentColor">
                  <path
                    fillRule="evenodd"
                    d="M12 2a5 5 0 100 10 5 5 0 000-10zm-7 18a7 7 0 0114 0H5z"
                    clipRule="evenodd"
                  />
                </svg>
              )}
            </Link>

            {/* User Info + Keluar Button */}
            <div className="min-w-0 flex-1 flex flex-col">
              <Link
                href="/profile"
                onClick={() => onClose?.()}
                className="group"
              >
                <h4
                  suppressHydrationWarning
                  className="text-xs font-bold text-zinc-900 truncate leading-tight group-hover:text-amber-700 transition-colors"
                >
                  {partnerName}
                </h4>
                <p className="text-[11px] text-zinc-500 font-normal leading-tight mt-0.5">
                  Partner
                </p>
              </Link>

              <div className="flex justify-end mt-1.5">
                <button
                  onClick={() => logout()}
                  title="Keluar dari akun"
                  className="bg-[#f2b357] hover:bg-[#e09e3e] text-[#2d1b11] text-[10px] font-semibold px-3 py-0.5 rounded-full transition-colors cursor-pointer"
                >
                  Keluar
                </button>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
