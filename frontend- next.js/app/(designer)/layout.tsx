"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  LayoutGrid,
  Layers,
  User,
  LogOut,
  Bell,
  Menu,
  Upload,
  ChevronsUpDown,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { DesignerTemplatesProvider } from "./designer/DesignerTemplatesContext";
import {
  ConfigProvider,
  App as AntdApp,
  Badge,
  Button,
  Drawer,
  Dropdown,
  Popover,
  Space,
  Tag,
  Typography,
} from "antd";
import type { MenuProps } from "antd";

const { Text } = Typography;

const designerTheme = {
  token: {
    colorPrimary: "#FFAD38",
    colorInfo: "#FFAD38",
    colorSuccess: "#258447",
    colorWarning: "#F5A623",
    colorError: "#CB3025",
    colorTextBase: "#422B1C",
    colorText: "#422B1C",
    colorTextHeading: "#422B1C",
    colorTextSecondary: "#99918A",
    colorBgBase: "#FFFFFF",
    colorBgLayout: "#F7F6F4",
    colorBgContainer: "#FFFFFF",
    colorBorder: "#EAE5DF",
    colorBorderSecondary: "#EAE5DF",
    borderRadius: 8,
    fontFamily:
      "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  },
  components: {
    Button: {
      colorPrimary: "#FFAD38",
      colorPrimaryHover: "#F5A623",
      colorPrimaryActive: "#E09214",
      colorPrimaryText: "#3D2516",
      colorLink: "#FFAD38",
      colorLinkHover: "#F5A623",
      borderRadius: 8,
      defaultBorderColor: "#EAE5DF",
      defaultColor: "#422B1C",
      defaultBg: "#FFFFFF",
      defaultHoverBg: "#FAF8F5",
      defaultHoverBorderColor: "#FFAD38",
      defaultHoverColor: "#3D2516",
    },
    Card: {
      colorBorderSecondary: "#EAE5DF",
      colorBgContainer: "#FFFFFF",
      borderRadiusLG: 10,
    },
    Table: {
      headerBg: "#F7F6F4",
      headerColor: "#422B1C",
      borderColor: "#EAE5DF",
      rowHoverBg: "#FAF8F5",
      colorText: "#422B1C",
    },
    Input: {
      activeBorderColor: "#FFAD38",
      hoverBorderColor: "#FFAD38",
      colorBorder: "#EAE5DF",
      colorText: "#422B1C",
      colorTextPlaceholder: "#99918A",
    },
    Select: {
      colorPrimary: "#FFAD38",
      colorPrimaryHover: "#FFAD38",
      colorBorder: "#EAE5DF",
      optionSelectedBg: "#FFF8EE",
      optionSelectedColor: "#422B1C",
    },
    Tabs: {
      colorPrimary: "#FFAD38",
      itemSelectedColor: "#3D2516",
      itemHoverColor: "#FFAD38",
      inkBarColor: "#FFAD38",
    },
    Segmented: {
      itemSelectedBg: "#FFFFFF",
      itemSelectedColor: "#3D2516",
      itemColor: "#99918A",
      itemHoverColor: "#422B1C",
      trackBg: "#EAE5DF",
    },
    Tag: {
      borderRadiusSM: 999,
    },
    Timeline: {
      tailColor: "#EAE5DF",
    },
    Modal: {
      borderRadiusLG: 12,
      contentBg: "#FFFFFF",
      headerBg: "#FFFFFF",
    },
    Pagination: {
      colorPrimary: "#FFAD38",
      itemActiveBg: "#FFAD38",
    },
  },
};



const NOTIFICATIONS = [
  {
    id: "notif-1",
    title: "Catatan Revisi dari Admin Kurator",
    description: "Modern Intimate: Periksa kembali kontras tipografi dan penempatan nama mempelai.",
    time: "25 menit lalu",
    link: "/designer/templates/702",
  },
  {
    id: "notif-2",
    title: "Template Menunggu Kurasi",
    description: "Garden Evening telah berada dalam antrean peninjauan kurator.",
    time: "2 jam lalu",
    link: "/designer/templates/703",
  },
  {
    id: "notif-3",
    title: "Template Disetujui",
    description: "Botanical Wedding telah disetujui dan aktif di katalog Partner.",
    time: "1 hari lalu",
    link: "/designer/templates/701",
  },
];

function DesignerLayoutContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { logout, user } = useAuth();
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [notifs, setNotifs] = useState(NOTIFICATIONS);

  const unreadCount = notifs.length;

  // Breadcrumbs & Title Calculation
  const { breadcrumbs, pageTitle } = useMemo(() => {
    const crumbs: Array<{ label: string; href?: string }> = [
      { label: "Designer", href: "/designer/dashboard" },
    ];

    let title = "Designer Workspace";

    if (pathname.includes("/designer/dashboard")) {
      crumbs.push({ label: "Dashboard" });
      title = "Dashboard Desainer";
    } else if (pathname.includes("/designer/templates/")) {
      crumbs.push({ label: "Template Management", href: "/designer/templates" });
      crumbs.push({ label: "Detail Template" });
      title = "Detail & Pratinjau Template";
    } else if (pathname.includes("/designer/templates")) {
      crumbs.push({ label: "Template Management" });
      title = "Template Management";
    } else if (pathname.includes("/designer/profile")) {
      crumbs.push({ label: "Profil Desainer" });
      title = "Profil Desainer";
    } else if (pathname.includes("/designer/revisions")) {
      crumbs.push({ label: "Riwayat Revisi" });
      title = "Riwayat Revisi";
    }

    return { breadcrumbs: crumbs, pageTitle: title };
  }, [pathname]);

  const profileMenuItems: MenuProps["items"] = [
    {
      key: "user-info",
      disabled: true,
      label: (
        <div className="py-1">
          <div className="font-semibold text-xs text-[#422B1C]">
            {user?.name || "Lead Designer InviteU"}
          </div>
          <div className="text-[11px] text-[#99918A]">
            {user?.email || "desainer@inviteu.id"}
          </div>
        </div>
      ),
    },
    { type: "divider" },
    {
      key: "profile",
      icon: <User size={14} />,
      label: (
        <Link
          href="/designer/profile"
          onClick={() => setMobileDrawerOpen(false)}
          className="text-xs text-[#422B1C]"
        >
          Detail Profil
        </Link>
      ),
    },
    { type: "divider" },
    {
      key: "logout",
      danger: true,
      icon: <LogOut size={14} />,
      label: <span className="text-xs">Keluar (Logout)</span>,
      onClick: () => logout(),
    },
  ];

  const notificationContent = (
    <div className="w-[300px] sm:w-[340px]">
      <div className="flex items-center justify-between border-b border-[#EAE5DF] pb-2">
        <Text strong className="text-xs text-[#422B1C]">
          Notifikasi Kurasi
        </Text>
        <span className="text-[11px] text-[#99918A]">{unreadCount} pesan</span>
      </div>
      {notifs.length === 0 ? (
        <div className="py-6 text-center text-xs text-[#99918A]">
          Tidak ada notifikasi baru
        </div>
      ) : (
        <ul className="max-h-[260px] overflow-y-auto divide-y divide-[#EAE5DF]/60 list-none p-0 m-0">
          {notifs.map((item) => (
            <li
              key={item.id}
              className="py-2 px-1 hover:bg-[#FAF8F5] rounded transition-colors"
            >
              <Link
                href={item.link}
                className="block w-full text-left"
                onClick={() => setIsNotifOpen(false)}
              >
                <div className="text-xs font-semibold text-[#422B1C]">
                  {item.title}
                </div>
                <div className="text-[11px] text-[#99918A] line-clamp-2 mt-0.5">
                  {item.description}
                </div>
                <div className="text-[10px] text-[#FFAD38] mt-1">{item.time}</div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );

  const sidebarContent = (
    <div className="h-full flex flex-col justify-between select-none">
      <div className="flex flex-col gap-5">
        {/* Logo */}
        <div className="pt-1 flex items-center justify-center">
          <Link
            href="/designer/templates"
            prefetch={true}
            className="inline-flex items-center justify-center"
            onClick={() => setMobileDrawerOpen(false)}
          >
            <div className="w-14 h-14 rounded-full bg-white flex items-center justify-center p-1.5 shadow-md border border-[#EAE5DF]/40 hover:scale-105 transition-transform">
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
          </Link>
        </div>

        {/* Quick Action Button: Upload Template Baru */}
        <Link
          href="/designer/templates?action=import"
          prefetch={true}
          onClick={() => setMobileDrawerOpen(false)}
          className="flex items-center justify-center gap-2 rounded-lg !bg-[#FFAD38] hover:!bg-[#F5A623] active:!bg-[#E09214] px-4 py-2.5 text-xs font-semibold !text-[#3D2516] shadow-xs transition cursor-pointer"
        >
          <Upload size={16} strokeWidth={2.0} className="shrink-0 !text-[#3D2516]" />
          <span className="!text-[#3D2516]">Upload Template Baru</span>
        </Link>

        {/* Navigation Menu */}
        <nav className="flex flex-col gap-1.5" aria-label="Menu Utama Desainer">
          <p className="px-3 text-[11px] font-semibold !text-[#99918A]/90 uppercase tracking-wider mb-1 select-none">
            Menu Utama
          </p>

          {/* 1. Dashboard */}
          {(() => {
            const isDashboardActive = pathname === "/designer/dashboard";
            return (
              <Link
                href="/designer/dashboard"
                prefetch={true}
                onClick={() => setMobileDrawerOpen(false)}
                className={`group flex items-center gap-3 rounded-lg px-3 py-2.5 text-xs transition-all ${
                  isDashboardActive
                    ? "!bg-[#FFAD38] !text-[#3D2516] font-semibold shadow-xs"
                    : "!text-[#EAE5DF] hover:!bg-white/10 hover:!text-white font-medium"
                }`}
                style={{
                  backgroundColor: isDashboardActive ? "#FFAD38" : undefined,
                  color: isDashboardActive ? "#3D2516" : "#EAE5DF",
                }}
              >
                <LayoutGrid
                  size={18}
                  strokeWidth={2}
                  className={`shrink-0 transition-colors ${
                    isDashboardActive
                      ? "!text-[#3D2516]"
                      : "!text-[#EAE5DF] group-hover:!text-white"
                  }`}
                  style={{
                    color: isDashboardActive ? "#3D2516" : "inherit",
                    flexShrink: 0,
                    width: 18,
                    height: 18,
                  }}
                />
                <span className="truncate">Dashboard</span>
              </Link>
            );
          })()}

          {/* 2. Template Management */}
          {(() => {
            const isTemplatesActive =
              pathname === "/designer/templates" ||
              pathname.startsWith("/designer/templates/");
            return (
              <Link
                href="/designer/templates"
                prefetch={true}
                onClick={() => setMobileDrawerOpen(false)}
                className={`group flex items-center gap-3 rounded-lg px-3 py-2.5 text-xs transition-all ${
                  isTemplatesActive
                    ? "!bg-[#FFAD38] !text-[#3D2516] font-semibold shadow-xs"
                    : "!text-[#EAE5DF] hover:!bg-white/10 hover:!text-white font-medium"
                }`}
                style={{
                  backgroundColor: isTemplatesActive ? "#FFAD38" : undefined,
                  color: isTemplatesActive ? "#3D2516" : "#EAE5DF",
                }}
              >
                <Layers
                  size={18}
                  strokeWidth={2}
                  className={`shrink-0 transition-colors ${
                    isTemplatesActive
                      ? "!text-[#3D2516]"
                      : "!text-[#EAE5DF] group-hover:!text-white"
                  }`}
                  style={{
                    color: isTemplatesActive ? "#3D2516" : "inherit",
                    flexShrink: 0,
                    width: 18,
                    height: 18,
                  }}
                />
                <span className="truncate">Template Management</span>
              </Link>
            );
          })()}
        </nav>
      </div>

      {/* Footer Profile & Actions */}
      <div className="pt-4 border-t border-[#4E3220]">
        <Dropdown
          menu={{ items: profileMenuItems }}
          placement="topLeft"
          trigger={["click"]}
        >
          <button
            type="button"
            className="w-full flex items-center justify-between gap-2.5 p-2 rounded-xl bg-[#341F12] hover:bg-white/10 border border-[#4E3220] hover:border-white/20 transition-colors cursor-pointer text-left focus:outline-hidden"
            aria-label="Menu Profil Desainer"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-full bg-[#FFAD38]/20 text-[#FFAD38] font-bold text-xs flex items-center justify-center border border-[#FFAD38]/40 shrink-0 shadow-xs">
                {user?.name
                  ? user.name
                      .split(" ")
                      .map((n) => n[0])
                      .slice(0, 2)
                      .join("")
                      .toUpperCase()
                  : "DK"}
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-semibold text-white truncate leading-tight">
                  {user?.name || "Lead Designer InviteU"}
                </span>
                <span className="text-[10px] text-[#99918A] truncate mt-0.5">
                  Desainer
                </span>
              </div>
            </div>
            <ChevronsUpDown size={15} className="text-[#99918A] shrink-0" />
          </button>
        </Dropdown>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-[#F7F6F4] text-[#422B1C]">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-[250px] lg:w-[260px] shrink-0 h-screen sticky top-0 overflow-y-auto border-r border-[#341F12] bg-[#3D2516] p-6 flex-col justify-between shadow-sm">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Sidebar */}
      <Drawer
        placement="left"
        closable={false}
        open={mobileDrawerOpen}
        onClose={() => setMobileDrawerOpen(false)}
        styles={{ body: { padding: 24, backgroundColor: "#3D2516" } }}
        size={270}
      >
        {sidebarContent}
      </Drawer>

      {/* Main Workspace Area */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Top Navigation Bar */}
        <header className="h-16 shrink-0 border-b border-[#EAE5DF] bg-white px-4 sm:px-6 lg:px-8 flex items-center justify-between z-10 sticky top-0 shadow-2xs">
          {/* Left: Mobile hamburger & Breadcrumbs */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileDrawerOpen(true)}
              className="md:hidden p-1.5 rounded-lg text-[#422B1C] hover:bg-[#FAF8F5] border border-[#EAE5DF]"
              aria-label="Buka menu navigasi"
            >
              <Menu size={18} />
            </button>

            <div className="flex flex-col">
              <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-[11px] text-[#99918A]">
                {breadcrumbs.map((crumb, idx) => (
                  <React.Fragment key={idx}>
                    {idx > 0 && <span className="text-stone-300">/</span>}
                    {crumb.href ? (
                      <Link href={crumb.href} className="hover:text-[#422B1C] transition-colors">
                        {crumb.label}
                      </Link>
                    ) : (
                      <span className="font-medium text-[#422B1C]">{crumb.label}</span>
                    )}
                  </React.Fragment>
                ))}
              </nav>
              <h2 className="text-sm font-semibold text-[#422B1C] tracking-tight m-0 hidden sm:block">
                {pageTitle}
              </h2>
            </div>
          </div>

          {/* Right: Notifications */}
          <div className="flex items-center gap-2.5">
            <Popover
              content={notificationContent}
              trigger="click"
              placement="bottomRight"
              open={isNotifOpen}
              onOpenChange={setIsNotifOpen}
            >
              <Badge count={unreadCount} size="small" offset={[-2, 4]}>
                <Button
                  icon={<Bell size={16} strokeWidth={1.8} />}
                  className="!rounded-lg border-[#EAE5DF] bg-white text-[#422B1C] hover:!border-[#FFAD38] !h-9 !w-9 !p-0 flex items-center justify-center"
                  aria-label="Notifikasi kurasi"
                />
              </Badge>
            </Popover>
          </div>
        </header>

        {/* Content Body */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-[#F7F6F4]">
          {children}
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
