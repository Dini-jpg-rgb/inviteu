"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { PartnerProvider } from "@/context/PartnerContext";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const [adminProfile, setAdminProfile] = React.useState({
    name: "Admin InviteU",
    role: "Administrator",
    photo: null as string | null,
  });

  React.useEffect(() => {
    const loadProfile = () => {
      try {
        const savedName = localStorage.getItem("inviteu_admin_name");
        const savedRole = localStorage.getItem("inviteu_admin_role");
        const savedPhoto = localStorage.getItem("inviteu_admin_photo");
        setAdminProfile({
          name: user?.name || savedName || "Admin InviteU",
          role: savedRole || user?.email || "Administrator",
          photo: savedPhoto || null,
        });
      } catch {
        setAdminProfile({
          name: user?.name || "Admin InviteU",
          role: user?.email || "Administrator",
          photo: null,
        });
      }
    };

    loadProfile();
    window.addEventListener("inviteu_admin_profile_updated", loadProfile);
    return () => window.removeEventListener("inviteu_admin_profile_updated", loadProfile);
  }, [user?.name, user?.email]);

  // Menu Utama Admin persis sesuai contoh gambar
  const navigation = [
    {
      name: "Dashboard",
      href: "/admin/dashboard",
      icon: (
        <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <rect x="3" y="3" width="7" height="8" rx="1.5" strokeWidth={2} />
          <rect x="3" y="14" width="7" height="7" rx="1.5" strokeWidth={2} />
          <rect x="14" y="3" width="7" height="18" rx="1.5" strokeWidth={2} />
        </svg>
      ),
    },
    {
      name: "Package Management",
      href: "/admin/packages",
      icon: (
        <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
        </svg>
      ),
    },
    {
      name: "User Management",
      href: "/admin/user-management",
      icon: (
        <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      ),
    },
    {
      name: "Widget Management",
      href: "/admin/widgets",
      icon: (
        <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 2l4 4-4 4-4-4 4-4zm0 12l4 4-4 4-4-4 4-4zm-6-6l4 4-4 4-4-4 4-4zm12 0l4 4-4 4-4-4 4-4z" />
        </svg>
      ),
    },
    {
      name: "Template Management",
      href: "/admin/templates",
      icon: (
        <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <rect x="3" y="4" width="18" height="16" rx="2" strokeWidth={2} />
          <line x1="3" y1="9" x2="21" y2="9" strokeWidth={2} />
          <line x1="9" y1="9" x2="9" y2="20" strokeWidth={2} />
        </svg>
      ),
    },
    {
      name: "Catalog Management",
      href: "/admin/catalogs",
      icon: (
        <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h12a2 2 0 012 2v12a2 2 0 01-2 2H6a2 2 0 01-2-2V6z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 9h8M8 13h5M8 17h3" />
        </svg>
      ),
    },
    {
      name: "Transaction Monitoring",
      href: "/admin/transactions",
      icon: (
        <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7V5a2 2 0 012-2h2m10 0h2a2 2 0 012 2v2m0 10v2a2 2 0 01-2 2h-2M7 21H5a2 2 0 01-2-2v-2" />
          <rect x="6" y="8" width="12" height="8" rx="1.5" strokeWidth={1.8} />
        </svg>
      ),
    },
    {
      name: "Add-on Management",
      href: "/admin/add-on",
      icon: (
        <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 4a2 2 0 10-4 0v1a1 1 0 01-1 1H5a2 2 0 00-2 2v3a1 1 0 01-1 1 2 2 0 100 4 1 1 0 011 1v3a2 2 0 002 2h3a1 1 0 011 1 2 2 0 104 0v-1a1 1 0 011-1h3a2 2 0 002-2v-3a1 1 0 011-1 2 2 0 100-4 1 1 0 01-1-1V8a2 2 0 00-2-2h-3a1 1 0 01-1-1V4z" />
        </svg>
      ),
    },
    {
      name: "Reports",
      href: "/admin/reports",
      icon: (
        <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-6m3 6v-3m3 3v-9m4 13H5a2 2 0 01-2-2V5a2 2 0 012-2h8l6 6v10a2 2 0 01-2 2z" />
        </svg>
      ),
    },
  ];

  return (
    <PartnerProvider>
      <div className="flex h-screen overflow-hidden bg-[#f6efe6] text-zinc-900 selection:bg-[#2d1b11] selection:text-white">
        {/* Left Sidebar Espresso Brown - Ramping & Proporsional Sesuai Contoh Gambar */}
        <aside className="w-[220px] shrink-0 h-screen sticky top-0 overflow-y-auto bg-[#24140b] text-[#e3d1c4] p-4 flex flex-col justify-between border-r border-[#3a2012] select-none no-scrollbar">
          <div className="flex flex-col gap-4">
            {/* InviteU Brand Lockup */}
            <div className="flex items-center gap-2.5 px-1 pt-1 pb-1">
              <Link href="/admin/dashboard" className="flex items-center gap-2.5 group">
                <div className="w-9 h-9 rounded-full bg-white flex items-center justify-center p-1 shadow-sm shrink-0 group-hover:scale-105 transition-transform">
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
                  item.href === "/admin/dashboard"
                    ? pathname === "/admin/dashboard"
                    : pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={`flex items-center gap-2.5 px-3 py-2 text-xs font-semibold transition-all duration-150 ${isActive
                      ? "bg-[#f5a638] text-[#2d1b11] font-bold shadow-2xs"
                      : "text-[#d8c2b3] hover:bg-white/5 hover:text-white"
                      }`}
                  >
                    {item.icon}
                    <span className="truncate">{item.name}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Bottom Profile Card - Sharp Kotak Matching Screenshot */}
          <div className="mt-auto pt-4">
            <div
              className={`bg-white rounded-none p-2.5 text-zinc-900 border transition-all ${pathname === "/admin/profile"
                ? "border-[#f5a638] ring-1 ring-[#f5a638] bg-[#fffdfa]"
                : "border-[#e5e0db] hover:border-[#d5cdc5]"
                } shadow-none`}
            >
              <Link
                href="/admin/profile"
                className="flex items-center gap-2 group cursor-pointer"
                title="Buka Halaman Profil Admin"
              >
                {/* Gray User Avatar Circle */}
                <div className="w-8 h-8 rounded-full bg-neutral-200 flex items-center justify-center shrink-0 text-neutral-500 border border-neutral-300 group-hover:border-[#f5a638] transition-colors overflow-hidden">
                  {adminProfile.photo ? (
                    <Image
                      src={adminProfile.photo}
                      alt="Foto Profil Admin"
                      width={32}
                      height={32}
                      unoptimized
                      className="w-full h-full object-cover rounded-full"
                    />
                  ) : (
                    <svg className="w-4.5 h-4.5 text-neutral-400 group-hover:text-neutral-600 transition-colors" viewBox="0 0 24 24" fill="currentColor">
                      <path
                        fillRule="evenodd"
                        d="M12 2a5 5 0 100 10 5 5 0 000-10zm-7 18a7 7 0 0114 0H5z"
                        clipRule="evenodd"
                      />
                    </svg>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <h4 className="text-[11px] font-bold text-[#2d1b11] group-hover:text-[#b85d19] transition-colors truncate leading-tight">
                    {adminProfile.name}
                  </h4>
                  <p className="text-[9px] text-neutral-400 font-medium leading-none mt-0.5 truncate">
                    {adminProfile.role}
                  </p>
                </div>
              </Link>

              {/* Orange Logout Button at bottom-right */}
              <div className="flex justify-end mt-1.5">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    logout("/login/admin");
                  }}
                  title="Keluar dari akun admin"
                  className="bg-[#f5a638] hover:bg-[#e09228] text-[#2d1b11] text-[10px] font-bold px-2 py-0.5 rounded-none border border-[#e09228] transition-colors flex items-center gap-1 shadow-2xs cursor-pointer"
                >
                  <svg className="w-3 h-3 text-[#2d1b11]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                  <span>Logout</span>
                </button>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden bg-[#fbf8f3]">
          <main className="flex-1 p-4 md:p-6 lg:p-7 overflow-y-auto">
            {children}
          </main>
        </div>
      </div>
    </PartnerProvider>
  );
}
