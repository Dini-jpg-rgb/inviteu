"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { LayoutGrid, FileText, Menu, AlertCircle } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import {
  DesignerTemplatesProvider,
  useDesignerTemplates,
} from "./designer/DesignerTemplatesContext";
import { normalizeDesignerStatus } from "./designer/components/DesignerStatusTag";
import { ConfigProvider, App as AntdApp, Drawer } from "antd";

const designerTheme = {
  token: {
    colorPrimary: "#F5A638",
    colorInfo: "#F5A638",
    colorSuccess: "#1F6F3D",
    colorWarning: "#D98218",
    colorError: "#B42318",
    colorTextBase: "#24140B",
    colorText: "#24140B",
    colorTextHeading: "#24140B",
    colorTextSecondary: "#7A6C61",
    colorBgBase: "#FFFFFF",
    colorBgLayout: "#F7F5F2",
    colorBgContainer: "#FFFFFF",
    colorBorder: "#DFD7CD",
    colorBorderSecondary: "#E6DFD6",
    borderRadius: 6,
    borderRadiusSM: 4,
    borderRadiusLG: 6,
    fontFamily:
      "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  },
  components: {
    Button: {
      colorPrimary: "#F5A638",
      colorPrimaryHover: "#E39422",
      colorPrimaryActive: "#CE8214",
      colorPrimaryText: "#24140B",
      borderRadius: 6,
      defaultBorderColor: "#DFD7CD",
      defaultColor: "#24140B",
      defaultBg: "#FFFFFF",
      defaultHoverBg: "#FAF6F0",
      defaultHoverBorderColor: "#D98218",
      defaultHoverColor: "#24140B",
    },
    Card: {
      colorBorderSecondary: "#E4DDD4",
      colorBgContainer: "#FFFFFF",
      borderRadiusLG: 6,
    },
    Input: {
      activeBorderColor: "#D98218",
      hoverBorderColor: "#D98218",
      colorBorder: "#DFD7CD",
      colorText: "#24140B",
      colorTextPlaceholder: "#93857A",
      borderRadius: 6,
    },
    Select: {
      colorPrimary: "#D98218",
      colorPrimaryHover: "#D98218",
      colorBorder: "#DFD7CD",
      optionSelectedBg: "#FAF1E2",
      optionSelectedColor: "#24140B",
      borderRadius: 6,
    },
    Modal: {
      borderRadiusLG: 8,
      contentBg: "#FFFFFF",
      headerBg: "#FFFFFF",
    },
    Tag: {
      borderRadiusSM: 4,
    },
    Segmented: {
      borderRadius: 6,
      borderRadiusSM: 4,
    },
  },
};

function DesignerLayoutContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { logout, user } = useAuth();
  const { templates, designerProfile, isProfileLoading, isInitialized } =
    useDesignerTemplates();
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const activeUserName = designerProfile?.name || user?.name || "";
  const activeUserEmail = designerProfile?.email || user?.email || "";
  const activeUserRoleLabel =
    (designerProfile?.role || user?.role || "designer").toLowerCase() === "admin"
      ? "Admin"
      : "Designer";
  const userInitials = activeUserName
    ? activeUserName
        .split(" ")
        .filter(Boolean)
        .map((n) => n[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "--";

  // Eager prefetch for instant transitions between Designer pages
  useEffect(() => {
    router.prefetch("/designer/dashboard");
    router.prefetch("/designer/templates");
    router.prefetch("/designer/profile");
  }, [router]);

  const { rejectedCount, inReviewCount, actionCount, totalCount } = useMemo(() => {
    let rejected = 0;
    let inReview = 0;

    templates.forEach((t) => {
      const st = normalizeDesignerStatus(t.status);
      if (st === "rejected" || Boolean(t.rejection_note)) {
        rejected++;
      } else if (st === "in_review") {
        inReview++;
      }
    });

    return {
      rejectedCount: rejected,
      inReviewCount: inReview,
      actionCount: rejected + inReview,
      totalCount: Math.max(templates.length, 1),
    };
  }, [templates]);

  const actionPercent =
    actionCount === 0
      ? 0
      : Math.min(100, Math.max(16, Math.round((actionCount / totalCount) * 100)));

  const navItems = [
    {
      label: "Dashboard",
      href: "/designer/dashboard",
      icon: LayoutGrid,
      isActive: pathname === "/designer/dashboard",
    },
    {
      label: "Template Management",
      href: "/designer/templates",
      icon: FileText,
      isActive:
        pathname === "/designer/templates" ||
        pathname.startsWith("/designer/templates/"),
    },
  ];

  const isProfileActive = pathname === "/designer/profile";

  const sidebarContent = (
    <div className="h-full flex flex-col justify-between select-none">
      <div className="flex flex-col gap-4">
        {/* Brand Lockup */}
        <Link
          href="/designer/dashboard"
          prefetch={true}
          onClick={() => setMobileDrawerOpen(false)}
          className="flex items-center gap-2.5 px-1 pt-0.5 no-underline"
        >
          <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center p-1 shrink-0">
            <Image
              src="/logo-inviteu.svg.svg"
              alt="InviteU"
              width={24}
              height={24}
              priority
              unoptimized
              className="w-full h-full object-contain"
            />
          </div>
          <div className="min-w-0">
            <div className="text-[15px] font-bold text-[#F5A638] leading-tight tracking-tight">
              InviteU
            </div>
            <div className="text-[9.5px] text-[#D2C2B6] leading-tight mt-0.5 truncate">
              Undangan Digital Online
            </div>
          </div>
        </Link>

        {/* Primary Navigation: Dashboard & Template Management only */}
        <nav className="flex flex-col gap-1" aria-label="Menu Designer">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch={true}
                onMouseEnter={() => router.prefetch(item.href)}
                onClick={() => setMobileDrawerOpen(false)}
                className={`group flex items-center gap-2 rounded-md px-2.5 py-2 text-[12.5px] transition-colors no-underline ${
                  item.isActive
                    ? "!bg-[#F5A638] !text-[#24140B] font-semibold"
                    : "!text-[#EFE6DE] hover:!bg-white/10 hover:!text-white font-medium"
                }`}
                style={{
                  backgroundColor: item.isActive ? "#F5A638" : undefined,
                  color: item.isActive ? "#24140B" : "#EFE6DE",
                }}
              >
                <Icon
                  size={15}
                  strokeWidth={item.isActive ? 2.2 : 1.8}
                  className="shrink-0"
                  style={{ color: item.isActive ? "#24140B" : "inherit" }}
                />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom Section: High-Contrast Cream "Perlu Tindakan" Card + Compact Profile Card */}
      <div className="flex flex-col gap-2 pt-3 border-t border-white/10">
        {/* Kotak Krem Terang "Perlu Tindakan" (dibungkus div + inline style agar tidak tertimpa reset CSS AntD pada tag <a>) */}
        <div
          className="rounded-md border p-2.5 transition-colors"
          style={{
            backgroundColor: "#FAF1E2",
            borderColor: "#E5CFAF",
            color: "#24140B",
          }}
        >
          <Link
            href="/designer/dashboard#perlu-tindakan"
            prefetch={true}
            onClick={() => setMobileDrawerOpen(false)}
            className="block no-underline"
            style={{ color: "#24140B", backgroundColor: "transparent" }}
          >
            <div className="flex items-center justify-between gap-1.5">
              <span
                className="text-[10px] font-bold uppercase tracking-wider"
                style={{ color: "#5A3D28" }}
              >
                Perlu Tindakan
              </span>
              {rejectedCount > 0 && (
                <span
                  className="inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[9.5px] font-bold leading-none shrink-0"
                  style={{ backgroundColor: "#B42318", color: "#FFFFFF" }}
                >
                  <AlertCircle size={9} />
                  {rejectedCount} Ditolak
                </span>
              )}
            </div>

            <div className="mt-1 flex items-baseline gap-1.5">
              {!isInitialized ? (
                <div className="h-5 w-16 rounded bg-[#E4CEAE] animate-pulse" />
              ) : (
                <>
                  <span
                    suppressHydrationWarning
                    className="text-lg font-extrabold leading-none tabular-nums"
                    style={{ color: "#24140B" }}
                  >
                    {actionCount}
                  </span>
                  <span
                    className="text-[11px] font-semibold"
                    style={{ color: "#3D2516" }}
                  >
                    perlu tindakan
                  </span>
                </>
              )}
            </div>

            <div
              className="mt-1.5 h-1 w-full rounded-xs overflow-hidden"
              style={{ backgroundColor: "#E4CEAE" }}
            >
              <div
                className="h-full transition-all duration-300"
                style={{
                  width: `${actionPercent}%`,
                  backgroundColor: "#C97614",
                }}
              />
            </div>

            <div
              suppressHydrationWarning
              className="mt-1.5 text-[10px] font-medium truncate"
              style={{ color: "#5A3D28" }}
            >
              {!isInitialized
                ? "Memuat status..."
                : `${rejectedCount} ditolak · ${inReviewCount} review`}
            </div>
          </Link>
        </div>

        {/* Profil di bagian bawah */}
        <div
          className="rounded-md p-2.5 border transition-colors"
          style={{
            backgroundColor: "#FFFFFF",
            borderColor: isProfileActive ? "#F5A638" : "#E4DDD4",
            color: "#24140B",
          }}
        >
          <div className="flex items-center gap-2">
            <Link
              href="/designer/profile"
              prefetch={true}
              onClick={() => setMobileDrawerOpen(false)}
              className="w-7 h-7 rounded font-bold text-[10.5px] flex items-center justify-center shrink-0 no-underline"
              style={{ backgroundColor: "#3B2314", color: "#F5A638" }}
            >
              {userInitials}
            </Link>
            <div className="min-w-0 flex-1">
              {isProfileLoading && !activeUserName ? (
                <div className="space-y-1 animate-pulse">
                  <div className="h-3 w-24 rounded bg-[#E4DDD4]" />
                  <div className="h-2.5 w-16 rounded bg-[#EFEAE2]" />
                </div>
              ) : (
                <>
                  <Link
                    href="/designer/profile"
                    prefetch={true}
                    onClick={() => setMobileDrawerOpen(false)}
                    className="block text-[11.5px] font-bold truncate leading-tight no-underline"
                    style={{ color: "#24140B" }}
                    title={activeUserName}
                  >
                    {activeUserName || activeUserEmail || "Akun Designer"}
                  </Link>
                  <div
                    className="text-[10px] text-[#7A6C61] truncate leading-tight mt-0.5"
                    title={activeUserEmail}
                  >
                    {activeUserEmail || activeUserRoleLabel}
                  </div>
                </>
              )}
            </div>
          </div>
          <div className="mt-2 flex items-center justify-between gap-2 pt-1.5 border-t border-[#EFEAE2]">
            <Link
              href="/designer/profile"
              prefetch={true}
              onClick={() => setMobileDrawerOpen(false)}
              className="text-[10.5px] font-semibold no-underline"
              style={{ color: "#5A3D28" }}
            >
              Profil
            </Link>
            <button
              type="button"
              onClick={() => logout()}
              className="rounded bg-[#F5A638] hover:bg-[#E39422] px-2.5 py-0.5 text-[10.5px] font-bold text-[#24140B] transition-colors cursor-pointer"
            >
              Keluar
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-[#F7F5F2] text-[#24140B]">
      {/* Desktop Sidebar (Slim 214px–222px for laptop ergonomics) */}
      <aside className="hidden md:flex w-[214px] xl:w-[222px] shrink-0 h-screen sticky top-0 overflow-y-auto bg-[#3B2314] p-3 flex-col justify-between border-r border-[#2B170B]">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Sidebar */}
      <Drawer
        placement="left"
        closable={false}
        open={mobileDrawerOpen}
        onClose={() => setMobileDrawerOpen(false)}
        styles={{ body: { padding: 12, backgroundColor: "#3B2314" } }}
        size={232}
      >
        {sidebarContent}
      </Drawer>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden min-w-0">
        {/* Compact Mobile Top Bar */}
        <header className="md:hidden h-12 shrink-0 border-b border-[#E4DDD4] bg-white px-4 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setMobileDrawerOpen(true)}
            className="p-1.5 rounded-md text-[#24140B] hover:bg-[#FAF6F0] border border-[#DFD7CD]"
            aria-label="Buka menu navigasi"
          >
            <Menu size={16} />
          </button>
          <span className="text-sm font-bold text-[#24140B]">InviteU Designer</span>
          <div className="w-8" />
        </header>

        <main className="flex-1 overflow-y-auto p-4 sm:p-5 lg:p-6 bg-[#F7F5F2]">
          <div className="max-w-[1440px] mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
}

export default function DesignerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ConfigProvider theme={designerTheme}>
      <AntdApp>
        <DesignerTemplatesProvider>
          <DesignerLayoutContent>{children}</DesignerLayoutContent>
        </DesignerTemplatesProvider>
      </AntdApp>
    </ConfigProvider>
  );
}
