"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import Image from "next/image";
import {
  AdminCatalogItem,
  CatalogClientOrder,
  addCatalogOrderToStorage,
  loadCatalogsFromStorage,
} from "@/lib/catalog-storage";

function PublicCatalogOrderContent() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();

  const catalogId = decodeURIComponent(params?.id || "");
  const partnerSlug = searchParams.get("partner") || "partner";
  const partnerName = searchParams.get("partnerName") || "Partner InviteU";

  const [catalog, setCatalog] = useState<AdminCatalogItem | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  const [clientName, setClientName] = useState("");
  const [clientContact, setClientContact] = useState("");
  const [brideName, setBrideName] = useState("");
  const [groomName, setGroomName] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [location, setLocation] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedOrder, setSubmittedOrder] = useState<CatalogClientOrder | null>(
    null
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const list = loadCatalogsFromStorage();
      const found = list.find((c) => c.id === catalogId) || null;
      setCatalog(found);
      setIsLoaded(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [catalogId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (
      !clientName.trim() ||
      !clientContact.trim() ||
      !brideName.trim() ||
      !groomName.trim() ||
      !eventDate.trim() ||
      !location.trim()
    ) {
      setFormError("Mohon lengkapi seluruh data pada form pemesanan di bawah ini.");
      return;
    }

    const now = new Date();
    const order: CatalogClientOrder = {
      id: `cat-ord-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      catalogId: catalog?.id || catalogId,
      catalogName: catalog?.name || "Katalog Undangan",
      packageId: catalog?.packageId || 0,
      packageName: catalog?.packageName || "-",
      partnerSlug,
      partnerName,
      clientName: clientName.trim(),
      clientContact: clientContact.trim(),
      brideName: brideName.trim(),
      groomName: groomName.trim(),
      eventDate: eventDate.trim(),
      location: location.trim(),
      status: "Baru",
      submittedAt: now.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }) +
        ", " +
        now.toLocaleTimeString("id-ID", {
          hour: "2-digit",
          minute: "2-digit",
        }),
      submittedIso: now.toISOString(),
    };

    addCatalogOrderToStorage(order);
    setSubmittedOrder(order);
  };

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-[#f6efe6] flex items-center justify-center p-6 text-xs text-[#7c6f65]">
        Memuat halaman katalog...
      </div>
    );
  }

  if (!catalog || catalog.status === "Nonaktif") {
    return (
      <div className="min-h-screen bg-[#f6efe6] flex items-center justify-center p-6">
        <div className="bg-white border border-[#ece4da] rounded-[4px] p-8 max-w-md w-full text-center space-y-2">
          <h1 className="font-serif text-xl font-bold text-[#24140b]">
            Katalog Tidak Tersedia
          </h1>
          <p className="text-xs text-[#7c6f65] leading-relaxed">
            Katalog undangan yang Anda buka tidak ditemukan atau sedang dinonaktifkan.
            Silakan hubungi {partnerName} untuk link terbaru.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f6efe6] text-[#24140b] py-8 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Top Brand Bar */}
        <div className="bg-white border border-[#ece4da] rounded-[4px] px-5 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-[#faf6f0] border border-[#ece4da] flex items-center justify-center p-1 shrink-0">
              <Image
                src="/logo-inviteu.svg.svg"
                alt="InviteU"
                width={24}
                height={24}
                unoptimized
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <span className="text-xs font-bold text-[#24140b] block">
                {partnerName}
              </span>
              <span className="text-[10px] text-[#8c827a] block">
                {partnerSlug}.inviteu.id
              </span>
            </div>
          </div>

          <span className="bg-[#f5a638]/20 border border-[#f5a638]/40 text-[#6e4210] text-[11px] font-bold px-3 py-1 rounded-[4px]">
            {catalog.packageName}
          </span>
        </div>

        {/* Main Split Layout: Left Flyer & Info, Right Client Order Form */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT: Flyer & Catalog Details */}
          <div className="lg:col-span-5 bg-white border border-[#ece4da] rounded-[4px] overflow-hidden">
            <div className="bg-[#faf6f0] border-b border-[#ece4da] p-4 flex items-center justify-center">
              <img
                src={catalog.flyerDataUrl}
                alt={catalog.name}
                className="w-full max-h-[440px] object-contain rounded-[4px] border border-[#e5dcd0] bg-white"
              />
            </div>

            <div className="p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#8c827a]">
                  Katalog Undangan Digital
                </span>
                <span className="text-xs font-extrabold text-[#24140b]">
                  {catalog.packagePrice}
                </span>
              </div>

              <h1 className="font-serif text-xl font-bold text-[#24140b] leading-snug">
                {catalog.name}
              </h1>

              <p className="text-xs text-[#5e544d] leading-relaxed">
                {catalog.description}
              </p>
            </div>
          </div>

          {/* RIGHT: Client Order Form */}
          <div className="lg:col-span-7 bg-white border border-[#ece4da] rounded-[4px] p-5 sm:p-6">
            {submittedOrder ? (
              <div className="py-6 space-y-4">
                <div className="bg-[#ecfdf5] border border-[#bbf7d0] rounded-[4px] p-4">
                  <h2 className="font-serif text-lg font-bold text-[#14532d]">
                    Pesanan Berhasil Dikirim
                  </h2>
                  <p className="text-xs text-[#166534] mt-1 leading-relaxed">
                    Terima kasih, data pemesanan Anda sudah diterima oleh{" "}
                    <strong>{partnerName}</strong>. Untuk informasi dan kelengkapan
                    undangan lebih lanjut akan diberitahu melalui WhatsApp.
                  </p>
                </div>

                <div className="border border-[#ece4da] bg-[#faf6f0] rounded-[4px] p-4 space-y-2 text-xs">
                  <div className="flex justify-between gap-4">
                    <span className="text-[#7c6f65]">Nama Client</span>
                    <span className="font-bold text-[#24140b]">
                      {submittedOrder.clientName}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-[#7c6f65]">Kontak Client</span>
                    <span className="font-semibold text-[#24140b]">
                      {submittedOrder.clientContact}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-[#7c6f65]">Mempelai</span>
                    <span className="font-semibold text-[#24140b]">
                      {submittedOrder.brideName} &amp; {submittedOrder.groomName}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-[#7c6f65]">Tanggal Kegiatan</span>
                    <span className="font-semibold text-[#24140b]">
                      {submittedOrder.eventDate}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-[#7c6f65]">Lokasi</span>
                    <span className="font-semibold text-[#24140b] text-right max-w-[60%]">
                      {submittedOrder.location}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setSubmittedOrder(null);
                    setClientName("");
                    setClientContact("");
                    setBrideName("");
                    setGroomName("");
                    setEventDate("");
                    setLocation("");
                  }}
                  className="px-4 py-2 text-xs font-bold border border-[#3b2111] text-[#3b2111] hover:bg-[#faf6f0] rounded-[4px] cursor-pointer"
                >
                  Isi Form Lainnya
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="border-b border-[#f0e9df] pb-3">
                  <h2 className="font-serif text-lg font-bold text-[#24140b]">
                    Form Pemesanan Katalog
                  </h2>
                  <p className="text-xs text-[#7c6f65] mt-0.5">
                    Silakan lengkapi data acara Anda di bawah ini.
                  </p>
                </div>

                {/* Catatan WhatsApp */}
                <div className="bg-[#fce8bf] border border-[#f5d89e] rounded-[4px] px-4 py-2.5 text-xs text-[#4a3219] leading-relaxed">
                  <strong>Catatan:</strong> Untuk lebih lengkapnya (foto, detail susunan acara, dan lainnya) akan diberitahu lebih lanjut melalui WhatsApp.
                </div>

                {formError && (
                  <div className="bg-[#fef2f2] border border-[#fecaca] rounded-[4px] px-3.5 py-2 text-xs text-[#b91c1c]">
                    {formError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#24140b] mb-1">
                      Nama Client <span className="text-[#dc2626]">*</span>
                    </label>
                    <input
                      type="text"
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder="Contoh: Budi Santoso"
                      className="w-full border border-[#dcd2c4] rounded-[4px] px-3 py-2 text-xs text-[#24140b] placeholder:text-[#9b8f85] focus:outline-none focus:border-[#3b2111]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#24140b] mb-1">
                      Kontak Client (No. WhatsApp){" "}
                      <span className="text-[#dc2626]">*</span>
                    </label>
                    <input
                      type="text"
                      value={clientContact}
                      onChange={(e) => setClientContact(e.target.value)}
                      placeholder="Contoh: 081234567890"
                      className="w-full border border-[#dcd2c4] rounded-[4px] px-3 py-2 text-xs text-[#24140b] placeholder:text-[#9b8f85] focus:outline-none focus:border-[#3b2111]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#24140b] mb-1">
                      Nama Mempelai Wanita <span className="text-[#dc2626]">*</span>
                    </label>
                    <input
                      type="text"
                      value={brideName}
                      onChange={(e) => setBrideName(e.target.value)}
                      placeholder="Contoh: Putri Ayu"
                      className="w-full border border-[#dcd2c4] rounded-[4px] px-3 py-2 text-xs text-[#24140b] placeholder:text-[#9b8f85] focus:outline-none focus:border-[#3b2111]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#24140b] mb-1">
                      Nama Mempelai Pria <span className="text-[#dc2626]">*</span>
                    </label>
                    <input
                      type="text"
                      value={groomName}
                      onChange={(e) => setGroomName(e.target.value)}
                      placeholder="Contoh: Bagus Pratama"
                      className="w-full border border-[#dcd2c4] rounded-[4px] px-3 py-2 text-xs text-[#24140b] placeholder:text-[#9b8f85] focus:outline-none focus:border-[#3b2111]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#24140b] mb-1">
                    Tanggal Kegiatan <span className="text-[#dc2626]">*</span>
                  </label>
                  <input
                    type="date"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="w-full border border-[#dcd2c4] rounded-[4px] px-3 py-2 text-xs text-[#24140b] focus:outline-none focus:border-[#3b2111]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#24140b] mb-1">
                    Lokasi <span className="text-[#dc2626]">*</span>
                  </label>
                  <textarea
                    rows={3}
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Contoh: Gedung Serbaguna Bali, Jl. Sudirman No. 10, Denpasar"
                    className="w-full border border-[#dcd2c4] rounded-[4px] px-3 py-2 text-xs text-[#24140b] placeholder:text-[#9b8f85] focus:outline-none focus:border-[#3b2111] resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-[#3b2111] hover:bg-[#24140b] text-white text-xs font-bold py-2.5 rounded-[4px] transition-colors cursor-pointer"
                >
                  Kirim Form Pemesanan
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PublicCatalogOrderPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#f6efe6] flex items-center justify-center p-6 text-xs text-[#7c6f65]">
          Memuat halaman katalog...
        </div>
      }
    >
      <PublicCatalogOrderContent />
    </Suspense>
  );
}
