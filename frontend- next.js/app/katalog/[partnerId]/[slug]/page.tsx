"use client";

import React, { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import { formatIDR } from "@/lib/admin-api";
import { ApiError } from "@/lib/api-client";
import {
  ClientCatalogOrderDTO,
  getPublicCatalogApi,
  PublicCatalogResponseDTO,
  PublicCatalogTemplateDTO,
  resolveCatalogFlyerUrl,
  submitPublicCatalogOrderApi,
} from "@/lib/catalog-api";
import { slugifyPartnerSubdomain } from "@/lib/catalog-storage";

function buildPartnerWhatsAppHref(
  partnerPhone: string | null | undefined,
  order: ClientCatalogOrderDTO,
  partnerName: string
): string | null {
  const digits = (partnerPhone || "").replace(/\D/g, "");
  if (!digits) return null;
  const intl = digits.startsWith("0")
    ? `62${digits.slice(1)}`
    : digits.startsWith("62")
    ? digits
    : digits;

  const text = `Halo ${partnerName}, saya ${order.client_name} baru saja mengirim form pemesanan katalog (${order.order_code}) untuk ${order.bride_name} & ${order.groom_name}${
    order.template_name ? ` (Template: ${order.template_name})` : ""
  }. Mohon info langkah selanjutnya ya.`;
  return `https://wa.me/${intl}?text=${encodeURIComponent(text)}`;
}

function formatEventDateID(iso: string): string {
  if (!iso) return "-";
  const dateOnlyMatch = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const d = dateOnlyMatch
    ? new Date(
        Number(dateOnlyMatch[1]),
        Number(dateOnlyMatch[2]) - 1,
        Number(dateOnlyMatch[3])
      )
    : new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function PublicCatalogOrderContent() {
  const params = useParams<{ partnerId: string; slug: string }>();
  const partnerId = decodeURIComponent(params?.partnerId || "").trim();
  const catalogSlug = decodeURIComponent(params?.slug || "").trim();

  const [data, setData] = useState<PublicCatalogResponseDTO | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [notFoundMessage, setNotFoundMessage] = useState<string | null>(null);

  const [selectedTemplateId, setSelectedTemplateId] = useState<number | null>(null);
  const [templateSearch, setTemplateSearch] = useState("");

  const [clientName, setClientName] = useState("");
  const [clientContact, setClientContact] = useState("");
  const [brideName, setBrideName] = useState("");
  const [groomName, setGroomName] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [eventLocation, setEventLocation] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [submittedOrder, setSubmittedOrder] = useState<ClientCatalogOrderDTO | null>(
    null
  );
  const [submittedOrderNote, setSubmittedOrderNote] = useState<string>("");

  const loadCatalog = useCallback(async () => {
    if (!partnerId || !catalogSlug) {
      setNotFoundMessage("Tautan katalog tidak valid.");
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setNotFoundMessage(null);
    try {
      const res = await getPublicCatalogApi(partnerId, catalogSlug);
      setData(res);
      if (res.templates.length === 1) {
        setSelectedTemplateId(res.templates[0].id);
      } else {
        setSelectedTemplateId((prev) =>
          prev && res.templates.some((t) => t.id === prev) ? prev : null
        );
      }
    } catch (err) {
      if (err instanceof ApiError) {
        setNotFoundMessage(
          err.status === 404
            ? "Katalog undangan yang Anda buka tidak ditemukan atau sedang tidak aktif."
            : err.message
        );
      } else {
        setNotFoundMessage("Gagal memuat halaman katalog. Silakan coba lagi.");
      }
      setData(null);
    } finally {
      setIsLoading(false);
    }
  }, [partnerId, catalogSlug]);

  useEffect(() => {
    void loadCatalog();
  }, [loadCatalog]);

  const templates = useMemo(() => data?.templates || [], [data]);

  const filteredTemplates = useMemo(() => {
    const q = templateSearch.trim().toLowerCase();
    if (!q) return templates;
    return templates.filter(
      (tpl) =>
        tpl.name.toLowerCase().includes(q) ||
        tpl.category.name.toLowerCase().includes(q) ||
        (tpl.style || "").toLowerCase().includes(q)
    );
  }, [templates, templateSearch]);

  const selectedTemplate: PublicCatalogTemplateDTO | null = useMemo(
    () => templates.find((t) => t.id === selectedTemplateId) || null,
    [templates, selectedTemplateId]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!selectedTemplateId) {
      setFormError("Silakan pilih salah satu template undangan terlebih dahulu.");
      return;
    }

    if (
      !clientName.trim() ||
      !clientContact.trim() ||
      !brideName.trim() ||
      !groomName.trim() ||
      !eventDate.trim() ||
      !eventLocation.trim()
    ) {
      setFormError("Mohon lengkapi seluruh data pada form pemesanan di bawah ini.");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await submitPublicCatalogOrderApi(partnerId, catalogSlug, {
        template_id: selectedTemplateId,
        client_name: clientName.trim(),
        client_contact: clientContact.trim(),
        bride_name: brideName.trim(),
        groom_name: groomName.trim(),
        event_date: eventDate.trim(),
        event_location: eventLocation.trim(),
      });
      setSubmittedOrder(result.order);
      setSubmittedOrderNote(result.order_note || data?.order_note || "");
    } catch (err) {
      if (err instanceof ApiError) {
        const firstFieldErr = err.errors ? Object.values(err.errors)[0] : null;
        setFormError(firstFieldErr || err.message || "Gagal mengirim form pemesanan.");
      } else {
        setFormError("Gagal mengirim form pemesanan. Silakan coba lagi.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#f6efe6] flex items-center justify-center p-6 text-xs text-[#7c6f65]">
        Memuat halaman katalog...
      </div>
    );
  }

  if (!data || notFoundMessage) {
    return (
      <div className="min-h-screen bg-[#f6efe6] flex items-center justify-center p-6">
        <div className="bg-white border border-[#ece4da] rounded-[4px] p-8 max-w-md w-full text-center space-y-3">
          <h1 className="font-serif text-xl font-bold text-[#24140b]">
            Katalog Tidak Tersedia
          </h1>
          <p className="text-xs text-[#7c6f65] leading-relaxed">
            {notFoundMessage ||
              "Katalog undangan yang Anda buka tidak ditemukan atau sedang dinonaktifkan. Silakan hubungi partner untuk link terbaru."}
          </p>
        </div>
      </div>
    );
  }

  const { catalog, partner, order_note: orderNote } = data;
  const partnerSubdomain = slugifyPartnerSubdomain(partner.name);
  const flyerSrc = resolveCatalogFlyerUrl(catalog.flyer_url);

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
                {partner.name}
              </span>
              <span className="text-[10px] text-[#8c827a] block">
                {partnerSubdomain}.inviteu.id
              </span>
            </div>
          </div>

          <span className="bg-[#f5a638]/20 border border-[#f5a638]/40 text-[#6e4210] text-[11px] font-bold px-3 py-1 rounded-[4px]">
            {catalog.package_name}
          </span>
        </div>

        {/* Main Split Layout: Left Flyer & Info, Right Template Picker + Order Form */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT: Flyer & Catalog Details */}
          <div className="lg:col-span-5 bg-white border border-[#ece4da] rounded-[4px] overflow-hidden">
            <div className="bg-[#faf6f0] border-b border-[#ece4da] p-4 flex items-center justify-center min-h-[240px]">
              {flyerSrc ? (
                <img
                  src={flyerSrc}
                  alt={catalog.name}
                  className="w-full max-h-[440px] object-contain rounded-[4px] border border-[#e5dcd0] bg-white"
                />
              ) : (
                <div className="py-12 px-4 text-center text-xs text-[#8c827a]">
                  Flyer katalog tidak tersedia.
                </div>
              )}
            </div>

            <div className="p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#8c827a]">
                  Katalog Undangan Digital
                </span>
                <span className="text-xs font-extrabold text-[#24140b]">
                  {formatIDR(catalog.package_price)}
                </span>
              </div>

              <h1 className="font-serif text-xl font-bold text-[#24140b] leading-snug">
                {catalog.name}
              </h1>

              {catalog.description && (
                <p className="text-xs text-[#5e544d] leading-relaxed">
                  {catalog.description}
                </p>
              )}

              {catalog.allowed_template_tiers.length > 0 && (
                <div className="pt-1 flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] text-[#8c827a]">Termasuk template:</span>
                  {catalog.allowed_template_tiers.map((tier) => (
                    <span
                      key={tier}
                      className="text-[10px] font-semibold bg-[#faf6f0] border border-[#e5dcd0] text-[#5e4633] px-2 py-0.5 rounded-[4px]"
                    >
                      Tier {tier}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT: Template Selection & Client Order Form */}
          <div className="lg:col-span-7 bg-white border border-[#ece4da] rounded-[4px] p-5 sm:p-6">
            {submittedOrder ? (
              <div className="py-4 space-y-4">
                <div className="bg-[#ecfdf5] border border-[#bbf7d0] rounded-[4px] p-4">
                  <h2 className="font-serif text-lg font-bold text-[#14532d]">
                    Pesanan Berhasil Dikirim
                  </h2>
                  <p className="text-xs text-[#166534] mt-1 leading-relaxed">
                    Terima kasih, data pemesanan Anda sudah diterima oleh{" "}
                    <strong>{partner.name}</strong>.{" "}
                    {submittedOrderNote ||
                      "Untuk informasi lebih lengkapnya akan diberitahu melalui WhatsApp."}
                  </p>
                </div>

                <div className="border border-[#ece4da] bg-[#faf6f0] rounded-[4px] p-4 space-y-2 text-xs">
                  <div className="flex justify-between gap-4">
                    <span className="text-[#7c6f65]">Kode Pesanan</span>
                    <span className="font-mono font-bold text-[#24140b]">
                      {submittedOrder.order_code}
                    </span>
                  </div>
                  {submittedOrder.template_name && (
                    <div className="flex justify-between gap-4">
                      <span className="text-[#7c6f65]">Template Dipilih</span>
                      <span className="font-bold text-[#24140b] text-right">
                        {submittedOrder.template_name}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between gap-4">
                    <span className="text-[#7c6f65]">Nama Client</span>
                    <span className="font-bold text-[#24140b]">
                      {submittedOrder.client_name}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-[#7c6f65]">Kontak Client</span>
                    <span className="font-semibold text-[#24140b]">
                      {submittedOrder.client_contact}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-[#7c6f65]">Mempelai</span>
                    <span className="font-semibold text-[#24140b] text-right">
                      {submittedOrder.bride_name} &amp; {submittedOrder.groom_name}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-[#7c6f65]">Tanggal Kegiatan</span>
                    <span className="font-semibold text-[#24140b]">
                      {formatEventDateID(submittedOrder.event_date)}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-[#7c6f65]">Lokasi</span>
                    <span className="font-semibold text-[#24140b] text-right max-w-[60%]">
                      {submittedOrder.event_location}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {buildPartnerWhatsAppHref(
                    partner.phone,
                    submittedOrder,
                    partner.name
                  ) && (
                    <a
                      href={
                        buildPartnerWhatsAppHref(
                          partner.phone,
                          submittedOrder,
                          partner.name
                        )!
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 text-xs font-bold bg-[#3b2111] hover:bg-[#24140b] text-white rounded-[4px]"
                    >
                      Konfirmasi via WhatsApp ke Partner
                    </a>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setSubmittedOrder(null);
                      setClientName("");
                      setClientContact("");
                      setBrideName("");
                      setGroomName("");
                      setEventDate("");
                      setEventLocation("");
                      setFormError(null);
                    }}
                    className="px-4 py-2 text-xs font-bold border border-[#3b2111] text-[#3b2111] hover:bg-[#faf6f0] rounded-[4px] cursor-pointer"
                  >
                    Isi Form Lainnya
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="border-b border-[#f0e9df] pb-3">
                  <h2 className="font-serif text-lg font-bold text-[#24140b]">
                    Form Pemesanan Katalog
                  </h2>
                  <p className="text-xs text-[#7c6f65] mt-0.5">
                    Pilih template undangan yang Anda suka, lalu lengkapi data acara di bawah ini.
                  </p>
                </div>

                {/* Catatan WhatsApp */}
                <div className="bg-[#fce8bf] border border-[#f5d89e] rounded-[4px] px-4 py-2.5 text-xs text-[#4a3219] leading-relaxed">
                  <strong>Catatan:</strong>{" "}
                  {orderNote ||
                    "Untuk lebih lengkapnya (foto, detail susunan acara, dan lainnya) akan diberitahu lebih lanjut melalui WhatsApp."}
                </div>

                {formError && (
                  <div className="bg-[#fef2f2] border border-[#fecaca] rounded-[4px] px-3.5 py-2 text-xs text-[#b91c1c]">
                    {formError}
                  </div>
                )}

                {/* STEP 1: PILIH TEMPLATE UNDANGAN */}
                <div className="space-y-2.5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <label className="block text-xs font-bold text-[#24140b]">
                      Pilih Template Undangan{" "}
                      <span className="text-[#dc2626]">*</span>
                      {selectedTemplate && (
                        <span className="ml-2 font-semibold text-[#15803d]">
                          ({selectedTemplate.name})
                        </span>
                      )}
                    </label>
                    {templates.length > 6 && (
                      <input
                        type="text"
                        value={templateSearch}
                        onChange={(e) => setTemplateSearch(e.target.value)}
                        placeholder="Cari template..."
                        className="border border-[#dcd2c4] rounded-[4px] px-2.5 py-1 text-[11px] text-[#24140b] placeholder:text-[#9b8f85] focus:outline-none focus:border-[#3b2111] w-full sm:w-44"
                      />
                    )}
                  </div>

                  {templates.length === 0 ? (
                    <div className="border border-dashed border-[#dfd6ca] bg-[#faf6f0] rounded-[4px] p-4 text-center text-xs text-[#7c6f65]">
                      Belum ada template publik yang tersedia untuk tier package katalog ini.
                      Silakan hubungi {partner.name} melalui WhatsApp.
                    </div>
                  ) : filteredTemplates.length === 0 ? (
                    <div className="border border-dashed border-[#dfd6ca] bg-[#faf6f0] rounded-[4px] p-4 text-center text-xs text-[#7c6f65]">
                      Template tidak ditemukan untuk kata kunci &ldquo;{templateSearch}&rdquo;.
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-[290px] overflow-y-auto pr-1">
                      {filteredTemplates.map((tpl) => {
                        const isSelected = selectedTemplateId === tpl.id;
                        const thumbUrl = resolveCatalogFlyerUrl(tpl.thumbnail_url);

                        return (
                          <button
                            key={tpl.id}
                            type="button"
                            onClick={() => {
                              setSelectedTemplateId(tpl.id);
                              setFormError(null);
                            }}
                            className={`text-left rounded-[4px] border overflow-hidden transition-all cursor-pointer flex flex-col ${
                              isSelected
                                ? "border-[#3b2111] ring-2 ring-[#f5a638]/50 bg-[#faf6f0]"
                                : "border-[#ece4da] bg-white hover:border-[#cbbba8]"
                            }`}
                          >
                            <div className="w-full h-24 bg-[#f3ece2] relative overflow-hidden flex items-center justify-center">
                              {thumbUrl ? (
                                <img
                                  src={thumbUrl}
                                  alt={tpl.name}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <span className="text-[10px] font-semibold text-[#8c827a] px-2 text-center">
                                  {tpl.name}
                                </span>
                              )}
                              {isSelected && (
                                <span className="absolute top-1.5 right-1.5 bg-[#3b2111] text-white text-[9px] font-bold px-1.5 py-0.5 rounded-[4px]">
                                  ✓ Terpilih
                                </span>
                              )}
                            </div>
                            <div className="p-2 flex-1 flex flex-col justify-between gap-1">
                              <span className="text-[11px] font-bold text-[#24140b] line-clamp-1">
                                {tpl.name}
                              </span>
                              <div className="flex items-center justify-between gap-1 text-[10px] text-[#7c6f65]">
                                <span className="truncate">{tpl.category.name}</span>
                                {tpl.tier != null && (
                                  <span className="shrink-0 font-semibold text-[#6e4210]">
                                    T{tpl.tier}
                                  </span>
                                )}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* STEP 2: DATA PEMESANAN (6 FIELD) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1 border-t border-[#f0e9df]">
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
                      Nama Mempelai Wanita{" "}
                      <span className="text-[#dc2626]">*</span>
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
                      Nama Mempelai Pria{" "}
                      <span className="text-[#dc2626]">*</span>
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
                    value={eventLocation}
                    onChange={(e) => setEventLocation(e.target.value)}
                    placeholder="Contoh: Gedung Serbaguna Bali, Jl. Sudirman No. 10, Denpasar"
                    className="w-full border border-[#dcd2c4] rounded-[4px] px-3 py-2 text-xs text-[#24140b] placeholder:text-[#9b8f85] focus:outline-none focus:border-[#3b2111] resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting || templates.length === 0}
                  className="w-full bg-[#3b2111] hover:bg-[#24140b] disabled:opacity-60 text-white text-xs font-bold py-2.5 rounded-[4px] transition-colors cursor-pointer"
                >
                  {isSubmitting ? "Mengirim Pesanan..." : "Kirim Form Pemesanan"}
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
