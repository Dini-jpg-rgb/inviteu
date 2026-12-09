"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { usePartner } from "@/context/PartnerContext";
import {
  AdminTemplateItem,
  INITIAL_ADMIN_TEMPLATES,
  getAdminTemplates,
} from "../../../(admin)/admin/templates/data";
import {
  INITIAL_PACKAGE_ITEMS,
  PACKAGES_STORAGE_KEY,
  PackageItemData,
  getPackagesFromStorage,
} from "../../../(admin)/admin/packages/data";

type NotificationCategory =
  | "invoice_expiring"
  | "package_purchased"
  | "template_approved"
  | "package_updated";

interface PartnerNotificationItem {
  id: string;
  category: NotificationCategory;
  group: "today" | "earlier";
  title: string;
  badge?: string;
  subtitle: string;
  timeText: string;
  href: string;
  defaultUnread: boolean;
  sortTimestamp: number;
}

const READ_STORAGE_KEY = "inviteu_partner_notif_read_ids_v2";
const TIMESTAMP_STORAGE_KEY = "inviteu_partner_notif_ts_v1";
const ADMIN_TEMPLATES_STORAGE_KEY = "inviteu_admin_templates_exact_v12";

// Fixed older baseline timestamps for built-in default sample items
// so any newly triggered real event (Date.now()) ALWAYS appears at #1 on top.
const DEFAULT_BASELINE_TIMESTAMPS: Record<string, number> = {
  "inv-exp-INV-2026-12-002": new Date("2026-12-04T09:00:00").getTime(),
  "pkg-upd-example-price-pro": new Date("2026-12-04T08:00:00").getTime(),
  "tpl-acc-template-4-v1": new Date("2026-11-08T10:00:00").getTime(),
  "pkg-paid-REC-2026-12-001": new Date("2026-12-02T10:00:00").getTime(),
  "pkg-upd-example-quota-medium": new Date("2026-11-03T09:05:00").getTime(),
};

function mapTemplateTierLabel(tier: AdminTemplateItem["tier"]): string {
  if (tier === "Pro") return "Tier 3";
  if (tier === "Medium") return "Tier 2";
  return "Tier 1";
}

function isSameIsoToday(isoDate?: string): boolean {
  if (!isoDate) return false;
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return isoDate === `${y}-${m}-${d}`;
}

function parseIsoTimestamp(isoDate?: string, fallbackTs = 0): number {
  if (!isoDate) return fallbackTs;
  const parsed = new Date(`${isoDate}T12:00:00`).getTime();
  return Number.isNaN(parsed) ? fallbackTs : parsed;
}

export default function PartnerNotificationBell() {
  const router = useRouter();
  const { invoices, lang } = usePartner();
  const isEn = lang === "EN";

  const [isOpen, setIsOpen] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [adminTemplates, setAdminTemplates] = useState<AdminTemplateItem[]>(
    INITIAL_ADMIN_TEMPLATES
  );
  const [adminPackages, setAdminPackages] = useState<PackageItemData[]>(
    INITIAL_PACKAGE_ITEMS
  );
  const [readIds, setReadIds] = useState<string[]>([]);
  const [hasLoadedReadState, setHasLoadedReadState] = useState(false);
  const [seenTimestamps, setSeenTimestamps] = useState<Record<string, number>>(
    {}
  );

  const containerRef = useRef<HTMLDivElement>(null);

  // Sync read IDs & seen timestamps from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(READ_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setReadIds(parsed.map(String));
        }
      }
      const savedTs = localStorage.getItem(TIMESTAMP_STORAGE_KEY);
      if (savedTs) {
        const parsedTs = JSON.parse(savedTs);
        if (parsedTs && typeof parsedTs === "object") {
          setSeenTimestamps(parsedTs as Record<string, number>);
        }
      }
    } catch {
      // ignore
    } finally {
      setHasLoadedReadState(true);
    }
  }, []);

  // Sync Admin approved templates & Admin package updates (live + cross-tab)
  useEffect(() => {
    const syncTemplates = () => {
      setAdminTemplates(getAdminTemplates());
    };
    const syncPackages = () => {
      setAdminPackages(getPackagesFromStorage());
    };

    syncTemplates();
    syncPackages();

    const handleStorage = (e: StorageEvent) => {
      if (!e.key || e.key === ADMIN_TEMPLATES_STORAGE_KEY) {
        syncTemplates();
      }
      if (!e.key || e.key === PACKAGES_STORAGE_KEY) {
        syncPackages();
      }
    };

    window.addEventListener("inviteu_admin_templates_updated", syncTemplates);
    window.addEventListener("inviteu_admin_packages_updated", syncPackages);
    window.addEventListener("storage", handleStorage);
    return () => {
      window.removeEventListener("inviteu_admin_templates_updated", syncTemplates);
      window.removeEventListener("inviteu_admin_packages_updated", syncPackages);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  // Close popover on click outside or Escape
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const rawNotifications = useMemo<PartnerNotificationItem[]>(() => {
    const items: PartnerNotificationItem[] = [];

    const resolveTs = (id: string, explicitTs?: number, fallbackTs = 0): number => {
      if (explicitTs && explicitTs > 0) return explicitTs;
      if (seenTimestamps[id]) return seenTimestamps[id];
      if (DEFAULT_BASELINE_TIMESTAMPS[id]) return DEFAULT_BASELINE_TIMESTAMPS[id];
      return fallbackTs;
    };

    // 1. Invoice yang segera expired (unpaid invoices)
    const unpaidInvoices = invoices.filter((inv) => inv.status === "unpaid");
    unpaidInvoices.forEach((inv, idx) => {
      const id = `inv-exp-${inv.id}`;
      const isToday = isSameIsoToday(inv.isoDate);
      const ts = resolveTs(
        id,
        undefined,
        isToday
          ? Date.now() - idx * 10
          : parseIsoTimestamp(inv.isoDate, new Date("2026-12-04T09:00:00").getTime() - idx * 1000)
      );
      items.push({
        id,
        category: "invoice_expiring",
        group: "today",
        title: isEn
          ? `Invoice ${inv.id} expiring soon`
          : `Invoice ${inv.id} segera expired`,
        badge: isEn ? "Expiring soon" : "Segera berakhir",
        subtitle: isEn
          ? `${inv.packageName} · ${inv.amount}. Complete payment before deadline.`
          : `${inv.packageName} · ${inv.amount}. Selesaikan pembayaran sebelum kedaluwarsa.`,
        timeText: isToday
          ? isEn
            ? "Today"
            : "Hari ini"
          : inv.date,
        href: `/invoice/${inv.id}`,
        defaultUnread: true,
        sortTimestamp: ts,
      });
    });

    // 2. Perubahan informasi package oleh Admin (live edit + 2 contoh berbeda)
    const liveEditedPackages = adminPackages.filter(
      (pkg) =>
        pkg.updatedAt.toLowerCase().includes("baru saja") ||
        pkg.updatedAt.toLowerCase().includes("hari ini")
    );

    liveEditedPackages.forEach((pkg) => {
      const latestEntry = pkg.history?.[0];
      const historySignature =
        latestEntry?.title || `${pkg.priceText}-${pkg.quota}-${pkg.tierCode}`;
      const id = `pkg-upd-live-${pkg.id}-${historySignature}`;
      const ts = resolveTs(id, pkg.updatedTimestamp, Date.now());
      items.push({
        id,
        category: "package_updated",
        group: "today",
        title: isEn
          ? `Package ${pkg.name} updated by Admin`
          : `Info Package ${pkg.name} diperbarui Admin`,
        badge: isEn ? "Updated" : "Pembaruan",
        subtitle: latestEntry?.title
          ? `${latestEntry.title}. ${
              isEn
                ? "Applies to upcoming purchases."
                : "Berlaku untuk pembelian berikutnya."
            }`
          : isEn
          ? `${pkg.tierCode} · ${pkg.priceText} · ${pkg.quota} publish quota.`
          : `${pkg.tierCode} · ${pkg.priceText} · ${pkg.quota} quota publish.`,
        timeText: isEn ? "Just now" : "Baru saja",
        href: "/packages",
        defaultUnread: true,
        sortTimestamp: ts,
      });
    });

    // 2 contoh berbeda notifikasi perubahan informasi package dari Admin
    const proPkg =
      adminPackages.find((p) => p.id === "pro") || INITIAL_PACKAGE_ITEMS[2];
    const mediumPkg =
      adminPackages.find((p) => p.id === "medium") || INITIAL_PACKAGE_ITEMS[1];

    items.push({
      id: "pkg-upd-example-price-pro",
      category: "package_updated",
      group: "today",
      title: isEn
        ? `Package ${proPkg.name} price updated`
        : `Perubahan harga Package ${proPkg.name}`,
      badge: isEn ? "Package info" : "Info package",
      subtitle: isEn
        ? `Admin updated ${proPkg.name} (${proPkg.tierCode}) price to ${proPkg.priceText}. Applies to upcoming purchases.`
        : `Admin menyesuaikan harga Package ${proPkg.name} (${proPkg.tierCode}) menjadi ${proPkg.priceText}. Berlaku untuk pembelian berikutnya.`,
      timeText: isEn ? "2 hours ago" : "2 jam lalu",
      href: "/packages",
      defaultUnread: true,
      sortTimestamp: resolveTs("pkg-upd-example-price-pro"),
    });

    items.push({
      id: "pkg-upd-example-quota-medium",
      category: "package_updated",
      group: "earlier",
      title: isEn
        ? `Package ${mediumPkg.name} quota & tier updated`
        : `Pembaruan kuota & akses Package ${mediumPkg.name}`,
      badge: isEn ? "Package info" : "Info package",
      subtitle: isEn
        ? `Admin updated ${mediumPkg.name} to ${mediumPkg.quota} publish quota with ${mediumPkg.accessLevelSubtitle}.`
        : `Admin memperbarui kuota Package ${mediumPkg.name} menjadi ${mediumPkg.quota} quota publish dengan akses ${mediumPkg.accessLevelSubtitle}.`,
      timeText: "3 Nov 2026",
      href: "/packages",
      defaultUnread: false,
      sortTimestamp: resolveTs("pkg-upd-example-quota-medium"),
    });

    // 3. Template baru dari designer yang sudah di-ACC admin (status === "published")
    const publishedTemplates = adminTemplates.filter(
      (tpl) => tpl.status === "published"
    );
    const hasApprovedToday = publishedTemplates.some(
      (t) =>
        t.updatedAt.toLowerCase().includes("hari ini") ||
        t.updatedAt.toLowerCase().includes("baru saja")
    );

    publishedTemplates.forEach((tpl, idx) => {
      const approvedToday =
        tpl.updatedAt.toLowerCase().includes("hari ini") ||
        tpl.updatedAt.toLowerCase().includes("baru saja");
      const tierLabel = mapTemplateTierLabel(tpl.tier);
      const displayName = tpl.fullName || tpl.name;
      const isHighlightedToday =
        approvedToday || (!hasApprovedToday && idx === 0);
      const id = `tpl-acc-${tpl.id}-${tpl.version}`;
      const ts = resolveTs(
        id,
        tpl.updatedTimestamp,
        approvedToday
          ? Date.now()
          : new Date("2026-11-08T10:00:00").getTime() - idx * 86400000
      );

      items.push({
        id,
        category: "template_approved",
        group: isHighlightedToday ? "today" : "earlier",
        title: isEn
          ? `New template approved: ${displayName}`
          : `Template baru: ${displayName}`,
        badge: approvedToday ? (isEn ? "New" : "Baru") : tierLabel,
        subtitle: isEn
          ? `By ${tpl.designer} (${tierLabel}) has been approved by Admin and is ready to use.`
          : `Karya ${tpl.designer} (${tierLabel}) telah di-ACC Admin dan siap digunakan.`,
        timeText: approvedToday
          ? isEn
            ? "Just approved"
            : "Baru disetujui"
          : tpl.updatedAt,
        href: "/templates",
        defaultUnread: isHighlightedToday,
        sortTimestamp: ts,
      });
    });

    // 4. Pembelian package baru yang sudah berhasil (paid package receipts)
    const paidPackages = invoices.filter(
      (inv) => inv.status === "paid" && inv.itemType !== "addon"
    );
    paidPackages.forEach((rec, idx) => {
      const boughtToday = isSameIsoToday(rec.isoDate);
      const id = `pkg-paid-${rec.id}`;
      const ts = resolveTs(
        id,
        undefined,
        boughtToday
          ? Date.now() - idx * 10
          : parseIsoTimestamp(rec.isoDate, new Date("2026-12-02T10:00:00").getTime() - idx * 1000)
      );
      items.push({
        id,
        category: "package_purchased",
        group: boughtToday ? "today" : "earlier",
        title: isEn
          ? "Package purchase successful"
          : "Pembelian package berhasil",
        subtitle: `${rec.packageName} · ${rec.amount}`,
        timeText: boughtToday
          ? isEn
            ? "Today"
            : "Hari ini"
          : rec.date,
        href: `/invoice/${rec.id}`,
        defaultUnread: boughtToday,
        sortTimestamp: ts,
      });
    });

    // Strictly newest first within TODAY, then newest first within EARLIER
    const todaySorted = items
      .filter((i) => i.group === "today")
      .sort((a, b) => b.sortTimestamp - a.sortTimestamp);
    const earlierSorted = items
      .filter((i) => i.group === "earlier")
      .sort((a, b) => b.sortTimestamp - a.sortTimestamp);

    return [...todaySorted, ...earlierSorted];
  }, [invoices, adminTemplates, adminPackages, seenTimestamps, isEn]);

  // Persist timestamp for any brand-new notification so its exact arrival order stays stable
  useEffect(() => {
    if (!hasLoadedReadState) return;
    let changed = false;
    const nextMap = { ...seenTimestamps };
    rawNotifications.forEach((item) => {
      if (!nextMap[item.id] && !DEFAULT_BASELINE_TIMESTAMPS[item.id]) {
        nextMap[item.id] = item.sortTimestamp || Date.now();
        changed = true;
      }
    });
    if (changed) {
      setSeenTimestamps(nextMap);
      try {
        localStorage.setItem(TIMESTAMP_STORAGE_KEY, JSON.stringify(nextMap));
      } catch {
        // ignore
      }
    }
  }, [rawNotifications, seenTimestamps, hasLoadedReadState]);

  const notifications = rawNotifications;

  const isUnread = (item: PartnerNotificationItem) => {
    if (!hasLoadedReadState) return item.defaultUnread;
    if (readIds.includes(item.id)) return false;
    return item.defaultUnread;
  };

  const unreadCount = useMemo(
    () => notifications.filter((item) => isUnread(item)).length,
    [notifications, readIds, hasLoadedReadState]
  );

  const persistReadIds = (next: string[]) => {
    const unique = Array.from(new Set(next));
    setReadIds(unique);
    try {
      localStorage.setItem(READ_STORAGE_KEY, JSON.stringify(unique));
    } catch {
      // ignore
    }
  };

  const handleMarkAllRead = () => {
    persistReadIds([...readIds, ...notifications.map((n) => n.id)]);
  };

  const handleItemClick = (item: PartnerNotificationItem) => {
    persistReadIds([...readIds, item.id]);
    setIsOpen(false);
    router.push(item.href);
  };

  const defaultLimit = 5;
  const visibleItems = showAll
    ? notifications
    : notifications.slice(0, defaultLimit);
  const todayItems = visibleItems.filter((item) => item.group === "today");
  const earlierItems = visibleItems.filter((item) => item.group === "earlier");

  const renderCategoryIcon = (category: NotificationCategory) => {
    if (category === "invoice_expiring") {
      return (
        <div className="w-8 h-8 rounded-full bg-[#fcebd0] text-[#b46a14] flex items-center justify-center shrink-0 mt-0.5">
          <svg
            className="w-4 h-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 8v4l2.5 2.5M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>
      );
    }

    if (category === "package_updated") {
      return (
        <div className="w-8 h-8 rounded-full bg-[#f3e6d5] text-[#5c3618] flex items-center justify-center shrink-0 mt-0.5">
          <svg
            className="w-4 h-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
            />
          </svg>
        </div>
      );
    }

    if (category === "template_approved") {
      return (
        <div className="w-8 h-8 rounded-full bg-[#e3f4e8] text-[#1f7a3f] flex items-center justify-center shrink-0 mt-0.5">
          <svg
            className="w-4 h-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M4 5a1 1 0 011-1h14a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 15a1 1 0 011-1h6a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1v-4zm12 0a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 01-1 1h-2a1 1 0 01-1-1v-4z"
            />
          </svg>
        </div>
      );
    }

    return (
      <div className="w-8 h-8 rounded-full bg-[#e3f4e8] text-[#1f7a3f] flex items-center justify-center shrink-0 mt-0.5">
        <svg
          className="w-4 h-4"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2.5}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M5 13l4 4L19 7"
          />
        </svg>
      </div>
    );
  };

  const renderBadgeClass = (category: NotificationCategory) => {
    if (category === "invoice_expiring") {
      return "bg-[#fce8bf] text-[#7a4f0a]";
    }
    if (category === "package_updated") {
      return "bg-[#f2ebe0] text-[#594636]";
    }
    return "bg-[#e3f4e8] text-[#1f7a3f]";
  };

  const renderItem = (item: PartnerNotificationItem) => {
    const unread = isUnread(item);
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => handleItemClick(item)}
        className={`w-full text-left px-4 py-3 flex items-start gap-3 transition-colors cursor-pointer border-b border-[#f0e8de] last:border-b-0 ${
          unread
            ? "bg-[#fffaf2] hover:bg-[#fef4e4] border-l-[3px] border-l-[#f5a638]"
            : "bg-white hover:bg-[#fdfbf8] border-l-[3px] border-l-transparent"
        }`}
      >
        {renderCategoryIcon(item.category)}

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className="text-xs font-bold text-[#24140b] leading-snug">
              {item.title}
            </p>
            {item.badge && (
              <span
                className={`text-[10px] font-semibold px-2 py-0.5 rounded-[4px] shrink-0 ${renderBadgeClass(
                  item.category
                )}`}
              >
                {item.badge}
              </span>
            )}
          </div>

          <p className="text-[11px] text-[#6d6259] leading-snug mt-0.5">
            {item.subtitle}
          </p>
          <span className="text-[10px] text-[#9a8f85] block mt-1">
            {item.timeText}
          </span>
        </div>
      </button>
    );
  };

  return (
    <div ref={containerRef} className="relative">
      {/* Bell Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isEn ? "Notifications" : "Notifikasi"}
        aria-expanded={isOpen}
        className={`relative w-9 h-9 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
          isOpen
            ? "bg-[#faf6f0] border-[#3b2111] text-[#24140b]"
            : "bg-white border-[#e5dcd0] text-[#24140b] hover:bg-[#faf6f0]"
        }`}
      >
        <svg
          className="w-4 h-4"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.9}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
          />
        </svg>

        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#f5a638] text-[#24140b] text-[10px] font-extrabold flex items-center justify-center border-2 border-[#faf7f2] leading-none">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {/* Notification Popover Card */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-[330px] sm:w-[375px] bg-white rounded-[4px] border border-[#e6ddd1] shadow-xl z-50 overflow-hidden animate-fadeIn">
          {/* Header */}
          <div className="px-4 py-3 flex items-center justify-between gap-2 border-b border-[#efe7dc] bg-white">
            <h3 className="text-sm font-bold text-[#24140b]">
              {isEn ? "Notifications" : "Notifikasi"}
            </h3>
            <button
              type="button"
              onClick={handleMarkAllRead}
              disabled={unreadCount === 0}
              className={`text-[11px] font-medium underline underline-offset-2 transition-colors ${
                unreadCount === 0
                  ? "text-[#b5aba1] cursor-default no-underline"
                  : "text-[#5e544d] hover:text-[#24140b] cursor-pointer"
              }`}
            >
              {isEn ? "Mark all as read" : "Tandai semua dibaca"}
            </button>
          </div>

          {/* Notification Body */}
          <div className="max-h-[400px] overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="px-4 py-10 text-center">
                <p className="text-xs font-semibold text-[#24140b]">
                  {isEn ? "No notifications yet" : "Belum ada notifikasi"}
                </p>
                <p className="text-[11px] text-[#8c827a] mt-1">
                  {isEn
                    ? "Updates on packages, approved templates, purchases, and expiring invoices will appear here."
                    : "Info pembaruan package, template baru, pembelian berhasil, dan invoice segera expired akan muncul di sini."}
                </p>
              </div>
            ) : (
              <>
                {todayItems.length > 0 && (
                  <div>
                    <div className="px-4 py-1.5 bg-[#f5efe6] text-[10px] font-bold tracking-wider uppercase text-[#7c6f65]">
                      {isEn ? "TODAY" : "HARI INI"}
                    </div>
                    <div>{todayItems.map(renderItem)}</div>
                  </div>
                )}

                {earlierItems.length > 0 && (
                  <div>
                    <div className="px-4 py-1.5 bg-[#f5efe6] text-[10px] font-bold tracking-wider uppercase text-[#7c6f65]">
                      {isEn ? "EARLIER" : "SEBELUMNYA"}
                    </div>
                    <div>{earlierItems.map(renderItem)}</div>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Footer */}
          {notifications.length > 0 && (
            <div className="px-4 py-2.5 border-t border-[#efe7dc] bg-white text-center">
              {notifications.length > defaultLimit ? (
                <button
                  type="button"
                  onClick={() => setShowAll((prev) => !prev)}
                  className="text-xs font-bold text-[#24140b] hover:text-[#5e544d] underline underline-offset-2 cursor-pointer transition-colors"
                >
                  {showAll
                    ? isEn
                      ? "Show less"
                      : "Tampilkan lebih sedikit"
                    : isEn
                    ? "View all"
                    : "Lihat semua"}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setIsOpen(false);
                    router.push("/packages");
                  }}
                  className="text-xs font-bold text-[#24140b] hover:text-[#5e544d] underline underline-offset-2 cursor-pointer transition-colors"
                >
                  {isEn ? "View all" : "Lihat semua"}
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
