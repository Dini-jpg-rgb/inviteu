"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";

const NAV_LINKS = [
  { label: "Beranda", href: "#beranda" },
  { label: "Template", href: "#katalog" },
  { label: "Harga", href: "#harga" },
  { label: "Cara Kerja", href: "#cara-kerja" },
  { label: "FAQ", href: "#faq" },
];

export function LandingNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-[#1B100A]/95 backdrop-blur-md border-b border-white/10">
      <div className="max-w-6xl mx-auto px-6 lg:px-8 h-[72px] flex items-center justify-between gap-6">
        {/* Brand Logo */}
        <Link
          href="#beranda"
          className="flex items-center gap-2.5 pl-1 group shrink-0 transition-all duration-200"
          aria-label="InviteU Beranda"
        >
          <span className="w-9 h-9 rounded-full bg-white flex items-center justify-center p-1 shadow-sm ring-1 ring-[#F5A638]/30 group-hover:scale-105 transition-transform duration-200">
            <img
              src="/logo-inviteu.svg"
              alt="Logo InviteU Platform Undangan Digital"
              width={28}
              height={28}
              loading="eager"
              decoding="async"
              className="w-full h-full object-contain"
            />
          </span>
          <span className="leading-tight">
            <span className="block font-serif text-lg font-bold tracking-wide text-white">
              Invite<span className="text-[#F5A638]">U</span>
            </span>
            <span className="block text-[10px] text-[#E4D4C4] tracking-wide">
              Undangan Digital Online
            </span>
          </span>
        </Link>

        {/* Right Group: Navigation Links + Auth Buttons */}
        <div className="hidden md:flex items-center gap-6 lg:gap-7">
          <nav
            aria-label="Navigasi Utama"
            className="flex items-center gap-5 lg:gap-6"
          >
            {NAV_LINKS.map((link, idx) => (
              <a
                key={link.href}
                href={link.href}
                className={`text-sm font-medium transition-all duration-200 whitespace-nowrap ${
                  idx === 0
                    ? "text-[#F5B04C]"
                    : "text-[#F5EBE0] hover:text-[#F5B04C]"
                }`}
              >
                {link.label}
              </a>
            ))}
          </nav>

          <span aria-hidden="true" className="h-5 w-px bg-white/15 shrink-0" />

          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              href="/login"
              className="px-4 py-2 text-sm font-medium text-[#FAF5EE] hover:text-[#F5B04C] border border-white/25 hover:border-[#F5B04C]/70 rounded-lg transition-all duration-200"
            >
              Masuk
            </Link>
            <Link
              href="/register"
              className="px-4 py-2 text-sm font-semibold text-[#1E1007] bg-[#F5A638] hover:bg-[#E59626] rounded-lg shadow-sm shadow-black/20 transition-all duration-200 hover:-translate-y-0.5"
            >
              Mulai Gratis
            </Link>
          </div>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
          aria-expanded={mobileOpen}
          className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-[#F5EBE0] hover:bg-white/10 transition-all duration-200 cursor-pointer"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Dropdown Navigation */}
      {mobileOpen && (
        <div className="md:hidden bg-[#21130B] border-t border-white/10 px-6 pt-3 pb-5 space-y-3">
          <nav aria-label="Navigasi Mobile" className="flex flex-col space-y-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2.5 rounded-lg text-sm font-medium text-[#FAF5EE] hover:bg-white/5 hover:text-[#F5B04C] transition-all duration-200"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <div className="pt-2 border-t border-white/10 grid grid-cols-2 gap-2.5">
            <Link
              href="/login"
              onClick={() => setMobileOpen(false)}
              className="text-center py-2.5 text-sm font-medium text-[#FAF5EE] border border-white/25 rounded-lg hover:border-[#F5B04C]/70 transition-all duration-200"
            >
              Masuk
            </Link>
            <Link
              href="/register"
              onClick={() => setMobileOpen(false)}
              className="text-center py-2.5 text-sm font-semibold text-[#1E1007] bg-[#F5A638] hover:bg-[#E59626] rounded-lg transition-all duration-200"
            >
              Mulai Gratis
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
