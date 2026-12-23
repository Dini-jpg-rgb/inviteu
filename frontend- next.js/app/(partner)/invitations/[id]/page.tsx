"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import Script from "next/script";
import { useParams } from "next/navigation";
import {
  usePartner,
  PersonalGuestLink,
  InvitationRsvpEntry,
  InvitationVideoGreeting,
} from "@/context/PartnerContext";
import { showAppToast, AppToastVariant } from "@/components/ui/GlobalToast";
import { getInvitationRsvpsApi } from "@/lib/partner-api";

type ManageTab = "link" | "rsvp" | "video";

function computeAutoDeleteDate(
  isEn: boolean,
  expirationText?: string,
  expirationIso?: string
): string {
  let base: Date | null = null;
  if (expirationIso) {
    const d = new Date(`${expirationIso}T00:00:00`);
    if (!Number.isNaN(d.getTime())) base = d;
  }
  if (!base && expirationText) {
    const fallback = new Date(expirationText);
    if (!Number.isNaN(fallback.getTime())) base = fallback;
  }
  if (!base) {
    base = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  }
  const deleteDate = new Date(base.getTime() + 14 * 24 * 60 * 60 * 1000);
  return deleteDate.toLocaleDateString(isEn ? "en-US" : "id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function InvitationManageGuestsPage() {
  const params = useParams();
  const rawId = (params?.id as string) || "";
  const invitationId = decodeURIComponent(rawId);

  const {
    isHydrated,
    isBackendAuthenticated,
    invitations,
    updateInvitation,
    syncInvitationSlug,
    startAddonCheckoutOrder,
    verifyOrderPayment,
    activateVideoGreeting,
    lang,
    setLang,
  } = usePartner();
  const isEn = lang === "EN";
  const inv = invitations.find((item) => item.id === invitationId);

  const [activeTab, setActiveTab] = useState<ManageTab>("link");

  const [guestNameInput, setGuestNameInput] = useState("");
  const [editingLinkId, setEditingLinkId] = useState<string | null>(null);
  const [customSlugInput, setCustomSlugInput] = useState<string>("");
  const [isEditingSlug, setIsEditingSlug] = useState(false);

  const [rsvpSearch, setRsvpSearch] = useState("");
  const [rsvpStatusFilter, setRsvpStatusFilter] = useState<
    "all" | "Hadir" | "Tidak hadir"
  >("all");
  const [backendRsvps, setBackendRsvps] = useState<InvitationRsvpEntry[] | null>(null);

  const [isActivateModalOpen, setIsActivateModalOpen] = useState(false);
  const [isActivatingAddon, setIsActivatingAddon] = useState(false);
  const [addonPayMethod, setAddonPayMethod] = useState<string>("QRIS");
  const [playingVideo, setPlayingVideo] =
    useState<InvitationVideoGreeting | null>(null);

  useEffect(() => {
    const numericId = Number(invitationId);
    if (!isBackendAuthenticated || !Number.isFinite(numericId) || numericId <= 0) {
      return;
    }
    let active = true;
    const loadRsvps = async () => {
      try {
        const res = await getInvitationRsvpsApi(numericId, { limit: 50 });
        if (!active) return;
        const mapped: InvitationRsvpEntry[] = (res.rsvps || []).map((r) => ({
          id: String(r.id),
          guestName: r.name,
          status: r.attendance_status === "attending" ? "Hadir" : "Tidak hadir",
          guestCount: r.attendance_status === "attending" ? r.number_of_guests : 0,
          message: r.message || "",
          respondedAt: r.submitted_at
            ? new Date(r.submitted_at).toLocaleDateString(isEn ? "en-US" : "id-ID", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })
            : "-",
        }));
        setBackendRsvps(mapped);
      } catch {
        // fallback ke data lokal bila offline
      }
    };
    void loadRsvps();
    return () => {
      active = false;
    };
  }, [invitationId, isBackendAuthenticated, isEn]);

  const rsvpEntries = useMemo(
    () => (backendRsvps !== null ? backendRsvps : inv?.rsvpEntries || []),
    [backendRsvps, inv?.rsvpEntries]
  );

  const filteredRsvp = useMemo(() => {
    return rsvpEntries.filter((entry) => {
      if (rsvpStatusFilter !== "all" && entry.status !== rsvpStatusFilter) {
        return false;
      }
      if (rsvpSearch.trim()) {
        const q = rsvpSearch.toLowerCase();
        const matchName = entry.guestName.toLowerCase().includes(q);
        const matchMessage = entry.message.toLowerCase().includes(q);
        if (!matchName && !matchMessage) return false;
      }
      return true;
    });
  }, [rsvpEntries, rsvpStatusFilter, rsvpSearch]);

  const showToast = (
    title: string,
    subtitle?: string,
    variant: AppToastVariant = "success"
  ) => {
    showAppToast({ title, subtitle, variant });
  };

  if (!isHydrated) {
    return (
      <div className="max-w-2xl mx-auto py-14 text-center text-xs text-[#7c6f65]">
        {isEn ? "Loading invitation..." : "Memuat data undangan..."}
      </div>
    );
  }

  if (!inv) {
    return (
      <div className="max-w-2xl mx-auto py-14 text-center space-y-4 text-[#24140b]">
        <div className="w-12 h-12 rounded-full bg-[#f2ebe0] text-[#594636] font-bold text-lg flex items-center justify-center mx-auto">
          !
        </div>
        <h2 className="font-serif text-xl font-bold">
          {isEn ? "Invitation not found" : "Undangan tidak ditemukan"}
        </h2>
        <p className="text-xs text-[#7c6f65] max-w-md mx-auto">
          {isEn
            ? `Invitation with ID ${invitationId} was not found in My Invitations.`
            : `Undangan dengan ID ${invitationId} tidak ditemukan di daftar My Invitations.`}
        </p>
        <div className="pt-2">
          <Link
            href="/invitations"
            className="inline-block px-5 py-2.5 rounded-[4px] bg-[#3b2111] hover:bg-[#24140b] text-white text-xs font-bold transition-colors"
          >
            {isEn ? "← Back to My Invitations" : "← Kembali ke My Invitations"}
          </Link>
        </div>
      </div>
    );
  }

  const invSlug =
    inv.slug ||
    inv.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") ||
    inv.id;

  const appOrigin =
    typeof window !== "undefined" && window.location?.origin
      ? window.location.origin
      : (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(
          /\/+$/,
          ""
        );
  const displayHost = appOrigin.replace(/^https?:\/\//, "");
  const mainInviteUrl = `${displayHost}/inv/${invSlug}`;
  const fullMainInviteUrl = `${appOrigin}/inv/${invSlug}`;

  const guestLinks = inv.guestLinks || [];
  const videoGreetings = inv.videoGreetings || [];
  const isVideoActive = Boolean(inv.videoGreetingActive);

  const trimmedGuestName = guestNameInput.trim();
  const encodedGuestParam = trimmedGuestName
    ? encodeURIComponent(trimmedGuestName).replace(/%20/g, "+")
    : "";
  const previewPersonalUrl = encodedGuestParam
    ? `${mainInviteUrl}?to=${encodedGuestParam}`
    : mainInviteUrl;

  const handleCopyText = (
    text: string,
    label = isEn ? "Invitation URL copied" : "URL invitation berhasil disalin"
  ) => {
    const cleanDisplay = text.replace(/^https?:\/\//, "");
    const toCopy = /^https?:\/\//i.test(text)
      ? text
      : `${appOrigin.startsWith("http://") ? "http://" : "https://"}${text}`;
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(toCopy).catch(() => {});
    }
    showToast(
      label,
      isEn
        ? `${cleanDisplay} · ready to share with guests`
        : `${cleanDisplay} · siap dibagikan kepada tamu`,
      "success"
    );
  };

  const handleSendWhatsApp = (url: string, guestName?: string) => {
    const fullUrl = url.startsWith("http") ? url : `https://${url}`;
    const greeting = isEn
      ? guestName
        ? `Hello ${guestName}, you are invited to ${inv.title}. Please open the digital invitation below:\n${fullUrl}`
        : `Hello, you are invited to ${inv.title}. Please open the digital invitation below:\n${fullUrl}`
      : guestName
      ? `Halo ${guestName}, kami mengundang Anda ke acara ${inv.title}. Silakan buka undangan digital berikut:\n${fullUrl}`
      : `Halo, kami mengundang Anda ke acara ${inv.title}. Silakan buka undangan digital berikut:\n${fullUrl}`;
    window.open(
      `https://api.whatsapp.com/send?text=${encodeURIComponent(greeting)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const handleEditOrSaveGuestLink = () => {
    if (!trimmedGuestName) {
      setCustomSlugInput(invSlug);
      setIsEditingSlug((prev) => !prev);
      return;
    }

    const nowStr = new Date().toLocaleDateString(isEn ? "en-US" : "id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

    if (editingLinkId) {
      const updated = guestLinks.map((item) =>
        item.id === editingLinkId
          ? { ...item, guestName: trimmedGuestName, url: previewPersonalUrl }
          : item
      );
      updateInvitation(inv.id, { guestLinks: updated });
      setEditingLinkId(null);
      setGuestNameInput("");
      showToast(
        isEn ? "Guest link updated" : "Link tamu berhasil diperbarui",
        `${trimmedGuestName} · ${previewPersonalUrl}`,
        "success"
      );
    } else {
      const newLink: PersonalGuestLink = {
        id: `lnk-${Date.now()}`,
        guestName: trimmedGuestName,
        url: previewPersonalUrl,
        createdAt: nowStr,
      };
      updateInvitation(inv.id, { guestLinks: [newLink, ...guestLinks] });
      setGuestNameInput("");
      showToast(
        isEn
          ? "Personal guest link saved"
          : "Link personal tamu berhasil disimpan",
        `${trimmedGuestName} · ${previewPersonalUrl}`,
        "success"
      );
    }
  };

  const handleSaveSlug = async () => {
    const clean = customSlugInput
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-|-$/g, "");
    if (!clean) return;

    const syncRes = await syncInvitationSlug(inv.id, clean);
    if (!syncRes.success) {
      showToast(
        isEn ? "Failed updating link" : "Gagal memperbarui link",
        syncRes.message,
        "warning"
      );
      return;
    }

    const finalSlug = syncRes.slug || clean;
    const updatedLinks = guestLinks.map((lnk) => {
      const param = encodeURIComponent(lnk.guestName).replace(/%20/g, "+");
      return { ...lnk, url: `${displayHost}/inv/${finalSlug}?to=${param}` };
    });
    updateInvitation(inv.id, { slug: finalSlug, guestLinks: updatedLinks });
    setIsEditingSlug(false);
    showToast(
      isEn
        ? "Invitation link slug updated"
        : "Slug link undangan berhasil diperbarui",
      `${displayHost}/inv/${finalSlug}`,
      "success"
    );
  };

  const handleStartEditSavedLink = (link: PersonalGuestLink) => {
    setGuestNameInput(link.guestName);
    setEditingLinkId(link.id);
  };

  const handleDeleteSavedLink = (linkId: string) => {
    updateInvitation(inv.id, {
      guestLinks: guestLinks.filter((l) => l.id !== linkId),
    });
    if (editingLinkId === linkId) {
      setEditingLinkId(null);
      setGuestNameInput("");
    }
    showToast(
      isEn ? "Guest link deleted" : "Link tamu berhasil dihapus",
      isEn ? "Removed from guest link list" : "Dihapus dari daftar link tamu",
      "warning"
    );
  };

  const hadirEntries = rsvpEntries.filter((r) => r.status === "Hadir");
  const tidakHadirEntries = rsvpEntries.filter(
    (r) => r.status === "Tidak hadir"
  );
  const totalGuestsAttending = hadirEntries.reduce(
    (acc, curr) =>
      acc + (typeof curr.guestCount === "number" ? curr.guestCount : 0),
    0
  );

  const handleExportRsvpCsv = () => {
    const headers = isEn
      ? ["Guest Name", "Attendance", "Guests", "Message", "Response Time"]
      : ["Nama Tamu", "Kehadiran", "Jumlah Tamu", "Pesan", "Waktu Respons"];
    const rows = filteredRsvp.map((r) =>
      [
        r.guestName,
        isEn ? (r.status === "Hadir" ? "Attending" : "Not attending") : r.status,
        r.guestCount ?? "-",
        r.message || "-",
        r.respondedAt,
      ]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(",")
    );
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `rsvp-${invSlug}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(
      isEn ? "RSVP data exported" : "Data RSVP berhasil diunduh",
      `rsvp-${invSlug}.csv · ${filteredRsvp.length} ${isEn ? "responses" : "respons"}`,
      "success"
    );
  };

  const autoDeleteDate = computeAutoDeleteDate(
    isEn,
    inv.expiration,
    inv.expirationIsoDate
  );

  const handleConfirmActivateVideo = async () => {
    if (isBackendAuthenticated && Number(inv.id) > 0) {
      setIsActivatingAddon(true);
      try {
        const session = await startAddonCheckoutOrder(inv.id);
        setIsActivateModalOpen(false);
        const snapObj =
          typeof window !== "undefined"
            ? (window as unknown as {
                snap?: {
                  pay: (
                    token: string,
                    callbacks: {
                      onSuccess?: () => void;
                      onPending?: () => void;
                      onError?: () => void;
                      onClose?: () => void;
                    }
                  ) => void;
                };
              }).snap
            : undefined;

        if (snapObj && typeof snapObj.pay === "function" && session.snapToken) {
          snapObj.pay(session.snapToken, {
            onSuccess: async () => {
              await verifyOrderPayment(session.orderId);
              showToast(
                isEn
                  ? "Video Greeting add-on activated"
                  : "Add-on Video Greeting berhasil diaktifkan",
                `${inv.title} · Midtrans Snap`,
                "success"
              );
            },
            onPending: () => {
              void verifyOrderPayment(session.orderId).catch(() => {});
              showToast(
                isEn ? "Awaiting payment" : "Menunggu pembayaran add-on",
                isEn
                  ? `Complete Invoice ${session.invoiceNumber} in Invoices & Payment History`
                  : `Selesaikan Invoice ${session.invoiceNumber} di menu Invoice & Riwayat Pembayaran`,
                "info"
              );
            },
            onError: () => {
              showToast(
                isEn ? "Payment failed" : "Pembayaran add-on gagal",
                isEn ? "Please try again" : "Silakan coba kembali",
                "warning"
              );
            },
            onClose: () => {
              void verifyOrderPayment(session.orderId).catch(() => {});
            },
          });
        } else if (session.checkoutUrl) {
          window.open(session.checkoutUrl, "_blank", "noopener,noreferrer");
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Gagal memproses pembayaran add-on";
        showToast(
          isEn ? "Failed purchasing add-on" : "Gagal membeli add-on",
          msg,
          "warning"
        );
      } finally {
        setIsActivatingAddon(false);
      }
      return;
    }

    activateVideoGreeting(inv.id, addonPayMethod);
    setIsActivateModalOpen(false);
    showToast(
      isEn
        ? "Video Greeting add-on activated"
        : "Add-on Video Greeting berhasil diaktifkan",
      `${inv.title} · ${addonPayMethod}`,
      "success"
    );
  };

  const handleDeleteVideo = (videoId: string) => {
    updateInvitation(inv.id, {
      videoGreetings: videoGreetings.filter((v) => v.id !== videoId),
    });
    showToast(
      isEn ? "Video greeting deleted" : "Video ucapan berhasil dihapus",
      isEn ? "Removed from invitation gallery" : "Dihapus dari daftar ucapan video",
      "warning"
    );
  };

  const handleDownloadVideo = (video: InvitationVideoGreeting) => {
    if (video.videoUrl) {
      const a = document.createElement("a");
      a.href = video.videoUrl;
      a.download = `video-greeting-${video.senderName}.mp4`;
      a.click();
    } else {
      showToast(
        isEn
          ? "Downloading video greeting"
          : "Mengunduh video ucapan",
        `${video.senderName} · ${video.duration}`,
        "info"
      );
    }
  };

  return (
    <div className="space-y-5 max-w-6xl mx-auto pb-12 select-none text-[#24140b] relative">
      <Script
        src="https://app.sandbox.midtrans.com/snap/snap.js"
        data-client-key={
          process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY ||
          "Mid-client-A0k6amF4q5uDNtlo"
        }
        strategy="afterInteractive"
      />
      {/* 1. HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 pt-0.5">
        <div>
          <Link
            href="/invitations"
            className="inline-block text-xs text-[#7c6f65] hover:text-[#24140b] underline underline-offset-2 mb-1.5 transition-colors"
          >
            ← My Invitations
          </Link>

          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-serif text-2xl sm:text-[28px] font-bold text-[#24140b] tracking-tight leading-tight">
              {inv.title}
            </h1>

            {inv.status === "Published" ? (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-[4px] bg-[#dff2e6] text-[#1f6e43] text-[11px] font-semibold">
                Published
              </span>
            ) : inv.status === "Draft" ? (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-[4px] bg-[#fce8bf] text-[#7a4f0a] text-[11px] font-semibold">
                Draft
              </span>
            ) : (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-[4px] bg-[#ebe6de] text-[#6d6259] text-[11px] font-semibold">
                Expired
              </span>
            )}
          </div>

          <p className="text-xs text-[#7c6f65] font-normal mt-1">
            {inv.template || "Template"}
            {inv.expiration
              ? isEn
                ? ` · Valid until ${inv.expiration}`
                : ` · Berlaku sampai ${inv.expiration}`
              : ""}
          </p>
        </div>

        {/* Right Actions: ID | EN + Lihat undangan + Salin link utama */}
        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-center">
          <div className="inline-flex items-center rounded-[4px] border border-[#e5dcd0] bg-white overflow-hidden">
            <button
              type="button"
              onClick={() => setLang("ID")}
              className={`px-3 py-1.5 text-[11px] font-bold transition-colors cursor-pointer ${
                lang === "ID"
                  ? "bg-[#3b2111] text-white"
                  : "bg-white text-[#5e544d] hover:bg-[#faf6f0]"
              }`}
            >
              ID
            </button>
            <button
              type="button"
              onClick={() => setLang("EN")}
              className={`px-3 py-1.5 text-[11px] font-bold transition-colors cursor-pointer ${
                lang === "EN"
                  ? "bg-[#3b2111] text-white"
                  : "bg-white text-[#5e544d] hover:bg-[#faf6f0]"
              }`}
            >
              EN
            </button>
          </div>

          {inv.status === "Published" ? (
            <a
              href={`/inv/${encodeURIComponent(invSlug)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 rounded-[4px] border border-[#3b2111] bg-white hover:bg-[#faf6f0] text-[#24140b] text-xs font-bold transition-colors"
            >
              {isEn ? "View invitation" : "Lihat undangan"}
            </a>
          ) : (
            <Link
              href={`/templates/builder?theme=${encodeURIComponent(
                inv.templateSlug || "elegan-brown"
              )}&id=${encodeURIComponent(inv.id)}${
                inv.backendTemplateId
                  ? `&templateId=${encodeURIComponent(String(inv.backendTemplateId))}`
                  : ""
              }`}
              className="px-4 py-2 rounded-[4px] border border-[#3b2111] bg-white hover:bg-[#faf6f0] text-[#24140b] text-xs font-bold transition-colors"
            >
              {isEn ? "Continue editing" : "Lanjutkan edit"}
            </Link>
          )}
          <button
            type="button"
            onClick={() =>
              handleCopyText(
                fullMainInviteUrl,
                isEn
                  ? "Main invitation link copied!"
                  : "Link utama undangan disalin!"
              )
            }
            className="px-4 py-2 rounded-[4px] bg-[#f5a638] hover:bg-[#e59528] text-[#24140b] text-xs font-bold transition-colors cursor-pointer"
          >
            {isEn ? "Copy main link" : "Salin link utama"}
          </button>
        </div>
      </div>

      {/* 2. TABS */}
      <div className="border-b border-[#e5dcd0] flex items-center gap-6 overflow-x-auto">
        {[
          { id: "link", label: isEn ? "Personal Links" : "Link Personal" },
          { id: "rsvp", label: "RSVP" },
          { id: "video", label: "Video Greetings" },
        ].map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as ManageTab)}
              className={`pb-2.5 -mb-px text-xs whitespace-nowrap transition-colors cursor-pointer ${
                isActive
                  ? "font-bold text-[#24140b] border-b-2 border-[#24140b]"
                  : "font-medium text-[#7c6f65] hover:text-[#24140b]"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* ============================================================== */}
      {/* TAB 1: LINK PERSONAL                                           */}
      {/* ============================================================== */}
      {activeTab === "link" && (
        <div className="space-y-5">
          <div className="bg-white rounded-[4px] border border-[#ece4da] p-5 sm:p-6">
            <h2 className="text-sm sm:text-[15px] font-bold text-[#24140b]">
              {isEn ? "Create link for guest" : "Buat link untuk tamu"}
            </h2>
            <p className="text-xs text-[#7c6f65] mt-1">
              {isEn
                ? "Enter a guest's name, then copy the personalized link. Their name appears on the invitation cover, so send one link per guest."
                : "Tulis nama tamu, lalu salin link yang sudah memuat namanya. Nama itu tampil di cover undangan, jadi kirim satu link untuk tiap tamu."}
            </p>

            <div className="mt-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <input
                type="text"
                value={guestNameInput}
                onChange={(e) => setGuestNameInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleEditOrSaveGuestLink();
                  }
                }}
                placeholder={
                  isEn
                    ? "Enter guest name, e.g. Mr. Hadi & Family"
                    : "Tulis nama tamu, contoh: Bapak Hadi dan Keluarga"
                }
                className="flex-1 bg-white border border-[#e5dcd0] rounded-[4px] px-3.5 py-2.5 text-xs text-[#24140b] placeholder:text-[#9c9085] focus:outline-none focus:border-[#3b2111] transition-colors"
              />
              <button
                type="button"
                onClick={handleEditOrSaveGuestLink}
                className="px-5 py-2.5 rounded-[4px] bg-[#3b2111] hover:bg-[#24140b] text-white text-xs font-bold transition-colors cursor-pointer shrink-0"
              >
                Edit link
              </button>
            </div>

            {isEditingSlug && (
              <div className="mt-3 p-3.5 rounded-[4px] bg-[#faf6f0] border border-[#e5dcd0] flex flex-col sm:flex-row sm:items-center gap-2.5">
                <span className="text-xs text-[#7c6f65] shrink-0">
                  inviteu.com/inv/
                </span>
                <input
                  type="text"
                  value={customSlugInput}
                  onChange={(e) => setCustomSlugInput(e.target.value)}
                  placeholder="slug-undangan"
                  className="flex-1 bg-white border border-[#d6c9b8] rounded-[4px] px-3 py-1.5 text-xs font-mono text-[#24140b] focus:outline-none focus:border-[#3b2111]"
                />
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSaveSlug}
                    className="px-3.5 py-1.5 rounded-[4px] bg-[#3b2111] hover:bg-[#24140b] text-white text-xs font-bold cursor-pointer"
                  >
                    {isEn ? "Save slug" : "Simpan slug"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsEditingSlug(false)}
                    className="px-3 py-1.5 rounded-[4px] border border-[#d6c9b8] bg-white text-xs font-semibold text-[#5e544d] cursor-pointer"
                  >
                    {isEn ? "Cancel" : "Batal"}
                  </button>
                </div>
              </div>
            )}

            <div className="mt-3.5 rounded-[4px] border border-dashed border-[#cfc3b4] bg-[#fdfbf8] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs text-[#24140b] font-mono break-all">
                {previewPersonalUrl}
              </p>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleCopyText(previewPersonalUrl)}
                  className="px-3.5 py-1.5 rounded-[4px] border border-[#3b2111] bg-white hover:bg-[#faf6f0] text-[#24140b] text-xs font-bold transition-colors cursor-pointer"
                >
                  {isEn ? "Copy" : "Salin"}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleSendWhatsApp(
                      previewPersonalUrl,
                      trimmedGuestName || undefined
                    )
                  }
                  className="px-3.5 py-1.5 rounded-[4px] bg-[#f5a638] hover:bg-[#e59528] text-[#24140b] text-xs font-bold transition-colors cursor-pointer"
                >
                  {isEn ? "Send via WhatsApp" : "Kirim lewat WhatsApp"}
                </button>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-[4px] border border-[#ece4da] p-5 sm:p-6">
            <h2 className="text-sm sm:text-[15px] font-bold text-[#24140b]">
              {isEn ? "Saved guest links" : "Daftar link tamu"}
            </h2>

            {guestLinks.length === 0 ? (
              <div className="mt-4 rounded-[4px] border border-dashed border-[#dfd6ca] bg-[#fdfbf8] py-10 px-4 text-center">
                <p className="text-xs font-bold text-[#24140b]">
                  {isEn ? "No guest links yet" : "Belum ada link tamu"}
                </p>
                <p className="text-[11px] text-[#7c6f65] mt-1">
                  {isEn
                    ? "Links you create will be saved here so you can easily resend them."
                    : "Link yang kamu buat akan tersimpan di sini, jadi mudah dikirim ulang."}
                </p>
              </div>
            ) : (
              <div className="mt-4 divide-y divide-[#f2eae0]">
                {guestLinks.map((lnk) => (
                  <div
                    key={lnk.id}
                    className="py-3.5 first:pt-1 last:pb-0 flex flex-col md:flex-row md:items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#24140b]">
                        {lnk.guestName}
                      </p>
                      <p className="text-[11px] text-[#7c6f65] font-mono break-all mt-0.5">
                        {lnk.url}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleCopyText(lnk.url)}
                        className="px-3 py-1.5 rounded-[4px] border border-[#3b2111] bg-white hover:bg-[#faf6f0] text-[#24140b] text-[11px] font-bold transition-colors cursor-pointer"
                      >
                        {isEn ? "Copy" : "Salin"}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleSendWhatsApp(lnk.url, lnk.guestName)
                        }
                        className="px-3 py-1.5 rounded-[4px] bg-[#f5a638] hover:bg-[#e59528] text-[#24140b] text-[11px] font-bold transition-colors cursor-pointer"
                      >
                        {isEn ? "Send via WhatsApp" : "Kirim lewat WhatsApp"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStartEditSavedLink(lnk)}
                        className="text-[11px] font-semibold text-[#5e5045] hover:text-[#24140b] underline underline-offset-2 px-1 cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteSavedLink(lnk.id)}
                        className="text-[11px] font-semibold text-[#b84a4a] hover:text-[#8f2d2d] underline underline-offset-2 px-1 cursor-pointer"
                      >
                        {isEn ? "Delete" : "Hapus"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 2: RSVP                                                    */}
      {/* ============================================================== */}
      {activeTab === "rsvp" && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white rounded-[4px] border border-[#ece4da] p-5 flex flex-col justify-between">
              <span className="text-[11px] text-[#7c6f65] font-medium">
                {isEn ? "Total responses" : "Total respons"}
              </span>
              <div className="text-2xl sm:text-[28px] font-extrabold text-[#24140b] my-1.5 leading-none">
                {rsvpEntries.length}
              </div>
              <span className="text-[11px] text-[#8c827a]">
                {isEn ? "Guests who responded" : "Tamu yang sudah mengisi"}
              </span>
            </div>

            <div className="bg-white rounded-[4px] border border-[#ece4da] p-5 flex flex-col justify-between">
              <span className="text-[11px] text-[#7c6f65] font-medium">
                {isEn ? "Attending" : "Hadir"}
              </span>
              <div className="text-2xl sm:text-[28px] font-extrabold text-[#24140b] my-1.5 leading-none">
                {hadirEntries.length}
              </div>
              <span className="text-[11px] text-[#8c827a]">
                {isEn
                  ? `Total ${totalGuestsAttending} guests`
                  : `Total ${totalGuestsAttending} orang`}
              </span>
            </div>

            <div className="bg-white rounded-[4px] border border-[#ece4da] p-5 flex flex-col justify-between">
              <span className="text-[11px] text-[#7c6f65] font-medium">
                {isEn ? "Not attending" : "Tidak hadir"}
              </span>
              <div className="text-2xl sm:text-[28px] font-extrabold text-[#24140b] my-1.5 leading-none">
                {tidakHadirEntries.length}
              </div>
              <span className="text-[11px] text-[#8c827a]">
                {isEn ? "Responses" : "Respons"}
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <input
                type="text"
                value={rsvpSearch}
                onChange={(e) => setRsvpSearch(e.target.value)}
                placeholder={isEn ? "Search guest name" : "Cari nama tamu"}
                className="w-full sm:w-52 bg-white border border-[#e5dcd0] rounded-[4px] px-3.5 py-2 text-xs text-[#24140b] placeholder:text-[#9c9085] focus:outline-none focus:border-[#3b2111] transition-colors"
              />

              <div className="relative">
                <select
                  value={rsvpStatusFilter}
                  onChange={(e) =>
                    setRsvpStatusFilter(
                      e.target.value as "all" | "Hadir" | "Tidak hadir"
                    )
                  }
                  aria-label={
                    isEn
                      ? "Filter attendance status"
                      : "Filter status kehadiran"
                  }
                  className="appearance-none bg-white border border-[#e5dcd0] rounded-[4px] pl-3.5 pr-8 py-2 text-xs font-medium text-[#24140b] focus:outline-none focus:border-[#3b2111] transition-colors cursor-pointer"
                >
                  <option value="all">
                    {isEn ? "All statuses" : "Semua status"}
                  </option>
                  <option value="Hadir">{isEn ? "Attending" : "Hadir"}</option>
                  <option value="Tidak hadir">
                    {isEn ? "Not attending" : "Tidak hadir"}
                  </option>
                </select>
                <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[#5e5045]">
                  <svg
                    className="w-3.5 h-3.5"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                      clipRule="evenodd"
                    />
                  </svg>
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleExportRsvpCsv}
              className="self-start sm:self-auto px-4 py-2 rounded-[4px] border border-[#3b2111] bg-white hover:bg-[#faf6f0] text-xs font-bold text-[#24140b] transition-colors cursor-pointer"
            >
              Export CSV
            </button>
          </div>

          <div className="bg-white rounded-[4px] border border-[#ece4da] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#ece4da] text-[10px] font-semibold uppercase tracking-wider text-[#8c827a]">
                    <th className="py-3.5 px-5">
                      {isEn ? "Guest Name" : "Nama Tamu"}
                    </th>
                    <th className="py-3.5 px-4">
                      {isEn ? "Attendance" : "Kehadiran"}
                    </th>
                    <th className="py-3.5 px-4">
                      {isEn ? "Guests" : "Jumlah Tamu"}
                    </th>
                    <th className="py-3.5 px-4">
                      {isEn ? "Message" : "Pesan"}
                    </th>
                    <th className="py-3.5 px-5">
                      {isEn ? "Response Time" : "Waktu Respons"}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f2eae0]">
                  {filteredRsvp.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-12 px-5 text-center">
                        <p className="text-xs font-bold text-[#24140b]">
                          {isEn
                            ? "No RSVP responses yet"
                            : "Belum ada respons RSVP"}
                        </p>
                        <p className="text-[11px] text-[#7c6f65] mt-1">
                          {isEn
                            ? "Guest attendance confirmations and messages will appear here automatically."
                            : "Data konfirmasi kehadiran dan pesan dari tamu undangan akan tampil di sini secara otomatis."}
                        </p>
                      </td>
                    </tr>
                  ) : (
                    filteredRsvp.map((entry) => (
                      <tr
                        key={entry.id}
                        className="hover:bg-[#fdfbf8] transition-colors"
                      >
                        <td className="py-3.5 px-5 font-semibold text-[#24140b] whitespace-nowrap">
                          {entry.guestName}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          {entry.status === "Hadir" ? (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-[4px] bg-[#dff2e6] text-[#1f6e43] text-[11px] font-semibold">
                              {isEn ? "Attending" : "Hadir"}
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-[4px] bg-[#ebe6de] text-[#6d6259] text-[11px] font-semibold">
                              {isEn ? "Not attending" : "Tidak hadir"}
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-[#24140b] whitespace-nowrap">
                          {entry.guestCount ?? "-"}
                        </td>
                        <td className="py-3.5 px-4 text-[#4a3b31] max-w-xs">
                          {entry.message || "-"}
                        </td>
                        <td className="py-3.5 px-5 text-[#7c6f65] whitespace-nowrap">
                          {entry.respondedAt}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <p className="text-[11px] text-[#8c827a] font-normal">
            {isEn
              ? `Showing ${filteredRsvp.length} of ${rsvpEntries.length} responses.`
              : `Menampilkan ${filteredRsvp.length} dari ${rsvpEntries.length} respons.`}
          </p>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 3: VIDEO GREETINGS                                         */}
      {/* ============================================================== */}
      {activeTab === "video" && (
        <>
          {!isVideoActive ? (
            <div className="bg-white rounded-[4px] border border-[#ece4da] py-14 px-6 text-center">
              <h2 className="text-base font-bold text-[#24140b]">
                {isEn
                  ? "Video Greeting is not active"
                  : "Video Greeting belum aktif"}
              </h2>
              <p className="text-xs text-[#7c6f65] max-w-md mx-auto mt-2 leading-relaxed">
                {isEn ? (
                  <>
                    With this add-on, guests can record video wishes directly
                    from their phone, and their videos appear here. Add-ons are
                    purchased per invitation and apply only to{" "}
                    <span className="font-medium text-[#24140b]">
                      {inv.title}
                    </span>
                    .
                  </>
                ) : (
                  <>
                    Dengan add-on ini, tamu bisa merekam ucapan video langsung
                    dari ponsel mereka, dan videonya muncul di sini. Add-on
                    dibeli per undangan dan hanya berlaku untuk undangan{" "}
                    <span className="font-medium text-[#24140b]">
                      {inv.title}
                    </span>
                    .
                  </>
                )}
              </p>

              <p className="text-xl font-extrabold text-[#24140b] mt-5">
                Rp 50.000
              </p>

              <button
                type="button"
                onClick={() => setIsActivateModalOpen(true)}
                className="mt-4 px-5 py-2.5 rounded-[4px] bg-[#f5a638] hover:bg-[#e59528] text-[#24140b] text-xs font-bold transition-colors cursor-pointer"
              >
                {isEn ? "Activate Video Greeting" : "Aktifkan Video Greeting"}
              </button>

              <p className="text-[10px] text-[#8c827a] mt-3">
                {isEn ? "Sample price." : "Harga contoh."}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="bg-[#fce8bf] border border-[#f5d89e] rounded-[4px] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-xs text-[#4a3219] leading-relaxed">
                  {isEn ? (
                    <>
                      <strong className="font-bold text-[#24140b]">
                        Video Greeting active.
                      </strong>{" "}
                      Videos are automatically deleted 14 days after the
                      invitation expires ({autoDeleteDate}). Download the ones
                      you want to keep.
                    </>
                  ) : (
                    <>
                      <strong className="font-bold text-[#24140b]">
                        Video Greeting aktif.
                      </strong>{" "}
                      Video dihapus otomatis 14 hari setelah undangan berakhir (
                      {autoDeleteDate}). Unduh yang ingin kamu simpan.
                    </>
                  )}
                </p>
                <button
                  type="button"
                  disabled={videoGreetings.length === 0}
                  onClick={() =>
                    showToast(
                      isEn
                        ? `Preparing download for ${videoGreetings.length} videos...`
                        : `Menyiapkan unduhan ${videoGreetings.length} video ucapan...`
                    )
                  }
                  className="self-start sm:self-auto px-4 py-1.5 rounded-[4px] border border-[#3b2111] bg-white hover:bg-[#faf6f0] disabled:opacity-45 disabled:cursor-not-allowed text-[#24140b] text-xs font-bold transition-colors cursor-pointer shrink-0"
                >
                  {isEn ? "Download all" : "Unduh semua"}
                </button>
              </div>

              <p className="text-xs font-bold text-[#24140b]">
                {videoGreetings.length}{" "}
                {isEn
                  ? videoGreetings.length === 1
                    ? "video"
                    : "videos"
                  : "video"}
              </p>

              {videoGreetings.length === 0 ? (
                <div className="bg-white rounded-[4px] border border-dashed border-[#dfd6ca] py-12 px-6 text-center">
                  <p className="text-xs font-bold text-[#24140b]">
                    {isEn ? "No video greetings yet" : "Belum ada video ucapan"}
                  </p>
                  <p className="text-[11px] text-[#7c6f65] mt-1">
                    {isEn
                      ? `Video wishes sent by guests through ${inv.title} will appear here.`
                      : `Ucapan video yang dikirim tamu melalui undangan ${inv.title} akan muncul di sini.`}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {videoGreetings.map((video) => (
                    <div
                      key={video.id}
                      className="bg-white rounded-[4px] border border-[#ece4da] overflow-hidden flex flex-col"
                    >
                      <button
                        type="button"
                        onClick={() => setPlayingVideo(video)}
                        className="relative w-full aspect-[4/3] bg-[#2c1a0e] flex items-center justify-center group cursor-pointer"
                        aria-label={
                          isEn
                            ? `Play video from ${video.senderName}`
                            : `Putar video dari ${video.senderName}`
                        }
                      >
                        <span className="w-10 h-10 rounded-full bg-white/15 group-hover:bg-white/25 flex items-center justify-center transition-colors">
                          <svg
                            className="w-4 h-4 text-white ml-0.5"
                            viewBox="0 0 24 24"
                            fill="currentColor"
                          >
                            <path d="M8 5v14l11-7z" />
                          </svg>
                        </span>
                        <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-[4px] bg-black/70 text-white text-[10px] font-semibold tabular-nums">
                          {video.duration}
                        </span>
                      </button>

                      <div className="p-3.5">
                        <p className="text-xs font-bold text-[#24140b] truncate">
                          {video.senderName}
                        </p>
                        <p className="text-[11px] text-[#7c6f65] mt-0.5">
                          {video.sentAt}
                        </p>
                        <div className="flex items-center gap-3 mt-2.5 text-[11px]">
                          <button
                            type="button"
                            onClick={() => handleDownloadVideo(video)}
                            className="font-semibold text-[#24140b] underline underline-offset-2 hover:text-[#5e5045] cursor-pointer"
                          >
                            {isEn ? "Download" : "Unduh"}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteVideo(video.id)}
                            className="font-semibold text-[#b84a4a] underline underline-offset-2 hover:text-[#8f2d2d] cursor-pointer"
                          >
                            {isEn ? "Delete" : "Hapus"}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* MODAL AKTIVASI VIDEO GREETING */}
      {isActivateModalOpen && (
        <div
          onClick={() => setIsActivateModalOpen(false)}
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white rounded-[4px] border border-[#ece4da] p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-serif text-lg font-bold text-[#24140b]">
                  {isEn ? "Activate Video Greeting" : "Aktifkan Video Greeting"}
                </h3>
                <p className="text-xs text-[#7c6f65] mt-0.5">
                  {isEn ? "Applies to invitation " : "Berlaku untuk undangan "}
                  <strong>{inv.title}</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsActivateModalOpen(false)}
                className="text-[#7c6f65] hover:text-[#24140b] text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="rounded-[4px] bg-[#f6efe6] p-4 flex items-center justify-between text-xs">
              <span className="text-[#5e5045]">
                {isEn ? "Add-on total payment" : "Total pembayaran add-on"}
              </span>
              <span className="text-base font-extrabold text-[#24140b]">
                Rp 50.000
              </span>
            </div>

            {!isBackendAuthenticated ? (
            <div>
              <label className="block text-[11px] font-semibold text-[#5e5045] mb-1.5">
                {isEn
                  ? "Payment method (Midtrans)"
                  : "Metode pembayaran (Midtrans)"}
              </label>
              <select
                value={addonPayMethod}
                onChange={(e) => setAddonPayMethod(e.target.value)}
                className="w-full rounded-[4px] border border-[#d6c9b8] bg-white px-3 py-2 text-xs font-semibold text-[#24140b] focus:outline-none focus:border-[#3b2111]"
              >
                <option value="QRIS">QRIS</option>
                <option value="BCA Virtual Account">BCA Virtual Account</option>
                <option value="BNI Virtual Account">BNI Virtual Account</option>
                <option value="BRI Virtual Account">BRI Virtual Account</option>
                <option value="Mandiri Bill Payment (VA)">
                  Mandiri Bill Payment (VA)
                </option>
                <option value="GoPay">E-wallet (GoPay)</option>
                <option value="OVO">E-wallet (OVO)</option>
                <option value="DANA">E-wallet (DANA)</option>
                <option value="ShopeePay">E-wallet (ShopeePay)</option>
              </select>
            </div>
            ) : (
              <p className="text-[11px] text-[#7c6f65] leading-relaxed">
                {isEn
                  ? "You will complete this add-on payment securely through Midtrans Snap."
                  : "Pembayaran add-on ini akan diproses melalui popup resmi Midtrans Snap (VA, QRIS, atau E-Wallet)."}
              </p>
            )}

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsActivateModalOpen(false)}
                className="px-4 py-2 rounded-[4px] border border-[#d6c9b8] bg-white hover:bg-[#faf6f0] text-xs font-semibold text-[#24140b] cursor-pointer"
              >
                {isEn ? "Cancel" : "Batal"}
              </button>
              <button
                type="button"
                disabled={isActivatingAddon}
                onClick={handleConfirmActivateVideo}
                className="px-4 py-2 rounded-[4px] bg-[#f5a638] hover:bg-[#e59528] disabled:opacity-60 text-[#24140b] text-xs font-bold cursor-pointer"
              >
                {isActivatingAddon
                  ? isEn
                    ? "Processing..."
                    : "Memproses..."
                  : isEn
                  ? "Pay & Activate"
                  : "Bayar & Aktifkan"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL PEMUTAR VIDEO */}
      {playingVideo && (
        <div
          onClick={() => setPlayingVideo(null)}
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-white rounded-[4px] border border-[#ece4da] overflow-hidden shadow-2xl"
          >
            <div className="px-5 py-3.5 border-b border-[#f0e8df] flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-[#24140b]">
                  {playingVideo.senderName}
                </p>
                <p className="text-[11px] text-[#7c6f65]">
                  {playingVideo.sentAt} · {playingVideo.duration}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPlayingVideo(null)}
                className="text-[#7c6f65] hover:text-[#24140b] text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>
            <div className="aspect-video bg-[#24140b] flex items-center justify-center text-white text-xs">
              {playingVideo.videoUrl ? (
                <video
                  src={playingVideo.videoUrl}
                  controls
                  autoPlay
                  className="w-full h-full object-contain"
                />
              ) : (
                <p className="text-[#d8c2b3]">
                  {isEn
                    ? `Video greeting preview from ${playingVideo.senderName}`
                    : `Pratinjau video ucapan dari ${playingVideo.senderName}`}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
