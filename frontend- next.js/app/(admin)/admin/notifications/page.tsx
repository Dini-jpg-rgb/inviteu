"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  INITIAL_NOTIFICATIONS,
  AdminNotification,
  getAdminNotifications,
  saveAdminNotifications,
} from "./data";

export default function AdminNotificationsPage() {
  const router = useRouter();
  const [notifications, setNotifications] = useState<AdminNotification[]>(INITIAL_NOTIFICATIONS);
  const [activeTab, setActiveTab] = useState<"all" | "payment" | "template_review">("all");
  const [filterUnreadOnly, setFilterUnreadOnly] = useState(false);

  useEffect(() => {
    setNotifications(getAdminNotifications());

    const handleUpdate = () => {
      setNotifications(getAdminNotifications());
    };

    window.addEventListener("inviteu_admin_notifications_updated", handleUpdate);
    return () => {
      window.removeEventListener("inviteu_admin_notifications_updated", handleUpdate);
    };
  }, []);

  const unreadCount = notifications.filter((n) => n.unread).length;
  const paymentCount = notifications.filter((n) => n.type === "payment").length;
  const reviewCount = notifications.filter((n) => n.type === "template_review").length;

  const filteredNotifications = notifications.filter((n) => {
    if (activeTab === "payment" && n.type !== "payment") return false;
    if (activeTab === "template_review" && n.type !== "template_review") return false;
    if (filterUnreadOnly && !n.unread) return false;
    return true;
  });

  const handleMarkAllAsRead = () => {
    const updated = notifications.map((n) => ({ ...n, unread: false }));
    setNotifications(updated);
    saveAdminNotifications(updated);
  };

  const handleToggleRead = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = notifications.map((n) => (n.id === id ? { ...n, unread: !n.unread } : n));
    setNotifications(updated);
    saveAdminNotifications(updated);
  };

  const handleNotificationClick = (notif: AdminNotification) => {
    // Mark as read and route directly to target
    const updated = notifications.map((n) => (n.id === notif.id ? { ...n, unread: false } : n));
    setNotifications(updated);
    saveAdminNotifications(updated);
    router.push(notif.targetUrl);
  };

  return (
    <div className="space-y-5 max-w-5xl mx-auto select-none pb-12">
      {/* ============================================================== */}
      {/* 1. HEADER (Title, Subtitle & Action Buttons)                   */}
      {/* ============================================================== */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-0.5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Link
              href="/admin/dashboard"
              className="text-xs font-semibold text-[#8c501c] hover:text-[#523010] hover:underline flex items-center gap-1"
            >
              <span>← Dashboard</span>
            </Link>
          </div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-zinc-900 tracking-tight">
              Daftar Notifikasi
            </h1>
            {unreadCount > 0 && (
              <span className="bg-[#dc2626] text-white text-[11px] font-bold px-2.5 py-0.5 rounded-full shadow-xs">
                {unreadCount} Baru
              </span>
            )}
          </div>
          <p className="text-xs sm:text-sm text-zinc-500 font-normal mt-0.5">
            Notifikasi pembayaran paket dari partner dan pengajuan review template dari desainer.
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={handleMarkAllAsRead}
            className="self-start sm:self-auto bg-white hover:bg-zinc-50 border border-[#e5d8c8] text-zinc-800 text-xs font-semibold px-4 py-2 rounded-xl transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
          >
            <svg className="w-4 h-4 text-[#8c501c]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <span>Tandai Semua Dibaca</span>
          </button>
        )}
      </div>

      {/* ============================================================== */}
      {/* 2. FILTER TABS & UNREAD TOGGLE                                 */}
      {/* ============================================================== */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-2.5 rounded-2xl border border-[#e5d8c8] shadow-xs">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {/* Tab Semua */}
          <button
            type="button"
            onClick={() => setActiveTab("all")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-2 shrink-0 ${
              activeTab === "all"
                ? "bg-[#2d1b11] text-white shadow-xs"
                : "text-zinc-600 hover:bg-[#faf6f1] hover:text-zinc-900"
            }`}
          >
            <span>Semua</span>
            <span
              className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                activeTab === "all" ? "bg-white/20 text-white" : "bg-zinc-100 text-zinc-600"
              }`}
            >
              {notifications.length}
            </span>
          </button>

          {/* Tab Pembayaran */}
          <button
            type="button"
            onClick={() => setActiveTab("payment")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-2 shrink-0 ${
              activeTab === "payment"
                ? "bg-[#2d1b11] text-white shadow-xs"
                : "text-zinc-600 hover:bg-[#faf6f1] hover:text-zinc-900"
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>Pembayaran</span>
            <span
              className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                activeTab === "payment" ? "bg-white/20 text-white" : "bg-zinc-100 text-zinc-600"
              }`}
            >
              {paymentCount}
            </span>
          </button>

          {/* Tab Review Template */}
          <button
            type="button"
            onClick={() => setActiveTab("template_review")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-2 shrink-0 ${
              activeTab === "template_review"
                ? "bg-[#2d1b11] text-white shadow-xs"
                : "text-zinc-600 hover:bg-[#faf6f1] hover:text-zinc-900"
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-amber-500" />
            <span>Review Template</span>
            <span
              className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                activeTab === "template_review" ? "bg-white/20 text-white" : "bg-zinc-100 text-zinc-600"
              }`}
            >
              {reviewCount}
            </span>
          </button>
        </div>

        {/* Filter Belum Dibaca Checkbox */}
        <label className="flex items-center gap-2 text-xs font-semibold text-zinc-700 cursor-pointer px-2 select-none">
          <input
            type="checkbox"
            checked={filterUnreadOnly}
            onChange={(e) => setFilterUnreadOnly(e.target.checked)}
            className="w-4 h-4 rounded border-zinc-300 text-[#8c501c] focus:ring-[#8c501c]"
          />
          <span>Hanya yang belum dibaca</span>
        </label>
      </div>

      {/* ============================================================== */}
      {/* 3. NOTIFICATION LIST CARDS                                     */}
      {/* ============================================================== */}
      <div className="space-y-2.5">
        {filteredNotifications.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#e5d8c8] p-12 text-center shadow-xs">
            <div className="w-12 h-12 rounded-full bg-[#fbf7f2] border border-[#f0e4d7] flex items-center justify-center mx-auto mb-3 text-zinc-400">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
            </div>
            <h3 className="text-sm font-bold text-zinc-800">Tidak ada notifikasi</h3>
            <p className="text-xs text-zinc-500 mt-1 max-w-sm mx-auto">
              {filterUnreadOnly
                ? "Semua notifikasi pada kategori ini sudah dibaca."
                : "Belum ada notifikasi pada filter yang dipilih saat ini."}
            </p>
          </div>
        ) : (
          filteredNotifications.map((notif) => {
            const isPayment = notif.type === "payment";

            return (
              <div
                key={notif.id}
                onClick={() => handleNotificationClick(notif)}
                className={`bg-white rounded-2xl border transition-all cursor-pointer p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 group ${
                  notif.unread
                    ? "border-[#f5a638] bg-gradient-to-r from-[#fffdfa] to-white hover:border-[#e59524] hover:shadow-sm"
                    : "border-[#e5d8c8] hover:border-zinc-300 hover:bg-[#fcfaf7]"
                }`}
              >
                <div className="flex items-start gap-3.5">
                  {/* Clean Icon Container */}
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                      isPayment
                        ? "bg-[#eaf7f0] border-[#bbf7d0] text-[#15803d]"
                        : "bg-[#fef6e7] border-[#fde68a] text-[#d97706]"
                    }`}
                  >
                    {isPayment ? (
                      /* Credit Card / Transaction Icon */
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                      </svg>
                    ) : (
                      /* Template / Palette Icon */
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
                      </svg>
                    )}
                  </div>

                  {/* Notification Content */}
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-bold text-zinc-900 group-hover:text-[#8c501c] transition-colors">
                        {notif.title}
                      </h3>

                      {/* Type Badge */}
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                          isPayment
                            ? "bg-[#eaf7f0] text-[#15803d] border-[#bbf7d0]"
                            : "bg-[#fef6e7] text-[#8c501c] border-[#fde68a]"
                        }`}
                      >
                        {notif.badgeText}
                      </span>

                      {/* Unread Pill */}
                      {notif.unread && (
                        <span className="bg-[#dc2626] text-white text-[9px] font-extrabold px-1.5 py-0.2 rounded-full uppercase tracking-wider">
                          Baru
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-zinc-600 leading-relaxed">
                      {notif.subtitle}
                    </p>

                    <div className="flex items-center gap-3 text-[11px] text-zinc-400 pt-1">
                      <span>{notif.time}</span>
                      <span>·</span>
                      <span>{notif.date}</span>
                      {notif.amount && (
                        <>
                          <span>·</span>
                          <span className="font-semibold text-zinc-700">{notif.amount}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right Action Buttons */}
                <div className="flex items-center justify-end gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-zinc-100">
                  <button
                    type="button"
                    onClick={(e) => handleToggleRead(notif.id, e)}
                    className="text-xs text-zinc-400 hover:text-zinc-700 px-2.5 py-1 rounded-lg hover:bg-zinc-100 transition-colors cursor-pointer"
                    title={notif.unread ? "Tandai sudah dibaca" : "Tandai belum dibaca"}
                  >
                    {notif.unread ? "Tandai dibaca" : "Belum dibaca"}
                  </button>

                  <span className="bg-[#f5a638] group-hover:bg-[#e59524] text-[#2d1b11] text-xs font-semibold px-3 py-1.5 rounded-xl transition-colors shadow-2xs flex items-center gap-1">
                    <span>{isPayment ? "Buka Transaksi" : "Tinjau Template"}</span>
                    <span>→</span>
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

