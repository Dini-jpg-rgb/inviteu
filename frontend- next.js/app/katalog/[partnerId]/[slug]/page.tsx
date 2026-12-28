"use client";

import React, { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import { ApiError } from "@/lib/api-client";
import {
  ClientCatalogOrderDTO,
  getPublicCatalogApi,
  PublicCatalogResponseDTO,
  PublicCatalogTemplateDTO,
  resolveCatalogFlyerUrl,
  submitPublicCatalogOrderApi,
} from "@/lib/catalog-api";
import {
  saveCatalogOrderSnapshot,
  slugifyPartnerSubdomain,
} from "@/lib/catalog-storage";
import { fetchPublicTemplateById } from "@/lib/templates-api";
import {
  LocalDesignerTemplate,
  mapBackendDetailToDesigner,
} from "@/app/(designer)/designer/DesignerTemplatesContext";
import {
  getTemplateEditableFields,
  hasElementorRawHtml,
  StructuredEditableField,
} from "@/components/designer/preview/preview-utils";
import {
  extractCoreOrderValuesFromSectionData,
  extractPresetSectionFormGroups,
  getInitialTemplatePresetSectionData,
  getTemplatePresetSections,
  PresetSectionFormGroup,
  PresetSectionKey,
  resolveTemplatePresetFlags,
} from "@/lib/catalog-template-builder-presets";
import {
  CatalogTemplateCardCover,
  CatalogTemplateLiveViewport,
} from "./CatalogTemplateLiveViewport";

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

  const [step, setStep] = useState<"template" | "form">("template");
  const [selectedTemplateId, setSelectedTemplateId] = useState<number | null>(null);
  const [templateSearch, setTemplateSearch] = useState("");

  // Pop-up Preview Template
  const [previewTemplate, setPreviewTemplate] = useState<PublicCatalogTemplateDTO | null>(
    null
  );
  const [previewDetail, setPreviewDetail] = useState<LocalDesignerTemplate | null>(null);
  const [isLoadingPreview, setIsLoadingPreview] = useState(false);

  // Selected template detail & dynamic fields for Step 2 (Form + Live Preview)
  const [selectedDetail, setSelectedDetail] = useState<LocalDesignerTemplate | null>(null);
  const [isLoadingSelectedDetail, setIsLoadingSelectedDetail] = useState(false);
  const [templateFieldValues, setTemplateFieldValues] = useState<Record<string, string>>(
    {}
  );
  const [appliedTemplateFieldValues, setAppliedTemplateFieldValues] = useState<
    Record<string, string>
  >({});

  // PageBuilder preset sectionData (draft for form, applied for left live preview)
  const [draftPresetSectionData, setDraftPresetSectionData] = useState<
    Record<string, any> | null
  >(null);
  const [appliedPresetSectionData, setAppliedPresetSectionData] = useState<
    Record<string, any> | null
  >(null);

  const [hasUnsavedPreviewChanges, setHasUnsavedPreviewChanges] = useState(false);
  const [previewSavedAt, setPreviewSavedAt] = useState<number | null>(null);
  const [focusedSectionKey, setFocusedSectionKey] = useState<PresetSectionKey | null>(
    null
  );
  const [focusSectionNonce, setFocusSectionNonce] = useState(0);

  const [clientName, setClientName] = useState("");
  const [clientContact, setClientContact] = useState("");
  const [brideName, setBrideName] = useState("");
  const [groomName, setGroomName] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [eventLocation, setEventLocation] = useState("");
  const [isIdentityAgreed, setIsIdentityAgreed] = useState(false);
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
      setSelectedTemplateId((prev) =>
        prev && res.templates.some((t) => t.id === prev) ? prev : null
      );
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

  const selectedPresetFlags = useMemo(
    () => resolveTemplatePresetFlags(selectedTemplate?.slug || "wedding"),
    [selectedTemplate?.slug]
  );

  const selectedPresetSections = useMemo(
    () => getTemplatePresetSections(selectedPresetFlags),
    [selectedPresetFlags]
  );

  const selectedPresetInitialData = useMemo(
    () => getInitialTemplatePresetSectionData(selectedPresetFlags),
    [selectedPresetFlags]
  );

  const presetSectionFormGroups: PresetSectionFormGroup[] = useMemo(
    () =>
      extractPresetSectionFormGroups(
        selectedPresetSections,
        selectedPresetInitialData
      ),
    [selectedPresetSections, selectedPresetInitialData]
  );

  // Fetch full template detail & initialize dynamic form fields whenever selectedTemplateId changes
  useEffect(() => {
    if (!selectedTemplateId) {
      setSelectedDetail(null);
      setTemplateFieldValues({});
      setAppliedTemplateFieldValues({});
      setDraftPresetSectionData(null);
      setAppliedPresetSectionData(null);
      return;
    }

    const clonedInit = JSON.parse(JSON.stringify(selectedPresetInitialData));
    setDraftPresetSectionData(clonedInit);
    setAppliedPresetSectionData(JSON.parse(JSON.stringify(clonedInit)));
    const initCore = extractCoreOrderValuesFromSectionData(clonedInit);
    if (initCore.eventDate) {
      setEventDate(initCore.eventDate);
    }
    setHasUnsavedPreviewChanges(false);
    setPreviewSavedAt(null);

    let active = true;
    const controller = new AbortController();
    setIsLoadingSelectedDetail(true);

    fetchPublicTemplateById(selectedTemplateId, controller.signal)
      .then((detail) => {
        if (!active) return;
        const mapped = mapBackendDetailToDesigner(detail);
        setSelectedDetail(mapped);

        const extracted = getTemplateEditableFields(mapped);
        const initialVals: Record<string, string> = {};
        extracted.forEach((f) => {
          initialVals[f.field_key] = f.defaultValue || "";
        });
        setTemplateFieldValues(initialVals);
        setAppliedTemplateFieldValues(initialVals);
      })
      .catch(() => {
        if (!active || controller.signal.aborted) return;
        setSelectedDetail(null);
        setTemplateFieldValues({});
        setAppliedTemplateFieldValues({});
      })
      .finally(() => {
        if (active) setIsLoadingSelectedDetail(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [selectedTemplateId, selectedPresetInitialData]);

  const isElementorOrStructuredTemplate = useMemo(
    () =>
      Boolean(
        selectedDetail &&
          (hasElementorRawHtml(selectedDetail) ||
            (Array.isArray(selectedDetail.sections) &&
              selectedDetail.sections.length > 0))
      ),
    [selectedDetail]
  );

  const templateEditableFields: StructuredEditableField[] = useMemo(
    () => (isElementorOrStructuredTemplate ? getTemplateEditableFields(selectedDetail) : []),
    [isElementorOrStructuredTemplate, selectedDetail]
  );

  const liveSimulationData: Record<string, string> = useMemo(() => {
    return { ...appliedTemplateFieldValues };
  }, [appliedTemplateFieldValues]);

  const handleSaveToPreview = () => {
    if (draftPresetSectionData) {
      setAppliedPresetSectionData(JSON.parse(JSON.stringify(draftPresetSectionData)));
    }
    setAppliedTemplateFieldValues({ ...templateFieldValues });
    setHasUnsavedPreviewChanges(false);
    setPreviewSavedAt(Date.now());
  };

  const derivedCoreOrderValues = useMemo(() => {
    if (isElementorOrStructuredTemplate && templateEditableFields.length > 0) {
      return {
        brideName: brideName.trim(),
        groomName: groomName.trim(),
        eventLocation: eventLocation.trim(),
        eventDate: eventDate.trim(),
      };
    }
    const extracted = extractCoreOrderValuesFromSectionData(
      draftPresetSectionData || selectedPresetInitialData
    );
    return {
      ...extracted,
      eventDate: eventDate.trim() || extracted.eventDate,
    };
  }, [
    isElementorOrStructuredTemplate,
    templateEditableFields.length,
    brideName,
    groomName,
    eventLocation,
    eventDate,
    draftPresetSectionData,
    selectedPresetInitialData,
  ]);

  const isFormComplete = Boolean(
    selectedTemplateId &&
      clientName.trim() &&
      clientContact.trim() &&
      derivedCoreOrderValues.brideName &&
      derivedCoreOrderValues.groomName &&
      derivedCoreOrderValues.eventDate &&
      derivedCoreOrderValues.eventLocation &&
      isIdentityAgreed
  );

  const handleOpenPreview = async (tpl: PublicCatalogTemplateDTO) => {
    setPreviewTemplate(tpl);
    setPreviewDetail(null);
    setIsLoadingPreview(true);
    try {
      const detail = await fetchPublicTemplateById(tpl.id);
      setPreviewDetail(mapBackendDetailToDesigner(detail));
    } catch {
      setPreviewDetail(null);
    } finally {
      setIsLoadingPreview(false);
    }
  };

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
      !derivedCoreOrderValues.brideName ||
      !derivedCoreOrderValues.groomName ||
      !derivedCoreOrderValues.eventDate ||
      !derivedCoreOrderValues.eventLocation
    ) {
      setFormError("Mohon lengkapi seluruh data pada form pemesanan di bawah ini.");
      return;
    }

    if (!isIdentityAgreed) {
      setFormError(
        "Mohon centang persetujuan pengiriman data identitas terlebih dahulu."
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await submitPublicCatalogOrderApi(partnerId, catalogSlug, {
        template_id: selectedTemplateId,
        client_name: clientName.trim(),
        client_contact: clientContact.trim(),
        bride_name: derivedCoreOrderValues.brideName,
        groom_name: derivedCoreOrderValues.groomName,
        event_date: derivedCoreOrderValues.eventDate,
        event_location: derivedCoreOrderValues.eventLocation,
      });
      saveCatalogOrderSnapshot(result.order.order_code, {
        orderCode: result.order.order_code,
        templateId: selectedTemplateId,
        templateName: selectedTemplate?.name || "",
        templateSlug: selectedTemplate?.slug || "",
        clientName: clientName.trim(),
        clientContact: clientContact.trim(),
        brideName: derivedCoreOrderValues.brideName,
        groomName: derivedCoreOrderValues.groomName,
        eventDate: derivedCoreOrderValues.eventDate,
        eventLocation: derivedCoreOrderValues.eventLocation,
        presetSectionData: draftPresetSectionData,
        templateFieldValues,
        savedAt: new Date().toISOString(),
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
    <div className="min-h-screen bg-[#f6efe6] text-[#24140b] py-6 px-4 sm:px-6 lg:px-8">
      <div className="max-w-[1400px] mx-auto space-y-5">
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

          <span className="text-xs sm:text-sm font-extrabold text-[#24140b] tracking-tight">
            {catalog.package_name}
          </span>
        </div>

        {/* Main Split Layout: Step 1 = Flyer (Left) + Template Picker (Right), Step 2 = Live Template Preview (Left) + Dynamic Form (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT COLUMN */}
          {step === "form" && !submittedOrder && selectedTemplate ? (
            <div className="lg:col-span-5 lg:sticky lg:top-6 bg-white border border-[#ece4da] rounded-[4px] overflow-hidden">
              <div className="px-4 py-3 border-b border-[#ece4da] bg-[#faf6f0] flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#8c827a] block">
                    Pratinjau Langsung Template
                  </span>
                  <h3 className="font-serif text-sm font-bold text-[#24140b] truncate">
                    {selectedTemplate.name}
                  </h3>
                </div>
                <span className="text-[10px] font-semibold bg-white border border-[#e5dcd0] text-[#5e4633] px-2 py-0.5 rounded-[4px] shrink-0">
                  Live Preview
                </span>
              </div>

              <div className="p-3 bg-[#f6efe6]">
                <CatalogTemplateLiveViewport
                  templateName={selectedTemplate.name}
                  templateSlug={selectedTemplate.slug}
                  designerDetail={selectedDetail}
                  isLoading={isLoadingSelectedDetail}
                  simulationData={liveSimulationData}
                  presetSectionData={appliedPresetSectionData}
                  activeSectionKey={focusedSectionKey}
                  scrollTriggerNonce={focusSectionNonce}
                  heightClassName="h-[600px]"
                />
              </div>
            </div>
          ) : (
            <div className="lg:col-span-4 lg:sticky lg:top-6 bg-white border border-[#ece4da] rounded-[4px] overflow-hidden">
              <div className="bg-[#faf6f0] border-b border-[#ece4da] p-3 flex items-center justify-center min-h-[180px]">
                {flyerSrc ? (
                  <img
                    src={flyerSrc}
                    alt={catalog.name}
                    className="w-full max-h-[280px] object-contain rounded-[4px] border border-[#e5dcd0] bg-white"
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
                    {catalog.package_name}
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
          )}

          {/* RIGHT: Template Selection & Client Order Form */}
          <div
            className={`${
              step === "template" && !submittedOrder
                ? "lg:col-span-8"
                : "lg:col-span-7"
            } bg-white border border-[#ece4da] rounded-[4px] p-5 sm:p-6`}
          >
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
                      setStep("template");
                      setSelectedTemplateId(null);
                      setClientName("");
                      setClientContact("");
                      setBrideName("");
                      setGroomName("");
                      setEventDate("");
                      setEventLocation("");
                      setIsIdentityAgreed(false);
                      setFormError(null);
                    }}
                    className="px-4 py-2 text-xs font-bold border border-[#3b2111] text-[#3b2111] hover:bg-[#faf6f0] rounded-[4px] cursor-pointer"
                  >
                    Isi Form Lainnya
                  </button>
                </div>
              </div>
            ) : step === "template" ? (
              /* ============================================================== */
              /* HALAMAN 1: PILIHAN TEMPLATE (DIPISAH DARI FORM PENGISIAN)      */
              /* ============================================================== */
              <div className="space-y-5">
                <div className="border-b border-[#f0e9df] pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h2 className="font-serif text-lg font-bold text-[#24140b]">
                      Pilih Template Undangan
                    </h2>
                    <p className="text-xs text-[#7c6f65] mt-0.5">
                      Pratinjau dan pilih salah satu template di bawah ini sebelum mengisi form pemesanan.
                    </p>
                  </div>
                  {templates.length > 6 && (
                    <input
                      type="text"
                      value={templateSearch}
                      onChange={(e) => setTemplateSearch(e.target.value)}
                      placeholder="Cari template..."
                      className="border border-[#dcd2c4] rounded-[4px] px-3 py-1.5 text-xs text-[#24140b] placeholder:text-[#9b8f85] focus:outline-none focus:border-[#3b2111] w-full sm:w-48"
                    />
                  )}
                </div>

                {templates.length === 0 ? (
                  <div className="border border-dashed border-[#dfd6ca] bg-[#faf6f0] rounded-[4px] p-6 text-center text-xs text-[#7c6f65]">
                    Belum ada template publik yang tersedia untuk tier package katalog ini.
                    Silakan hubungi {partner.name} melalui WhatsApp.
                  </div>
                ) : filteredTemplates.length === 0 ? (
                  <div className="border border-dashed border-[#dfd6ca] bg-[#faf6f0] rounded-[4px] p-6 text-center text-xs text-[#7c6f65]">
                    Template tidak ditemukan untuk kata kunci &ldquo;{templateSearch}&rdquo;.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-h-[680px] overflow-y-auto pr-1">
                    {filteredTemplates.map((tpl) => {
                      const isSelected = selectedTemplateId === tpl.id;
                      const thumbUrl = resolveCatalogFlyerUrl(tpl.thumbnail_url);

                      return (
                        <div
                          key={tpl.id}
                          className={`rounded-[4px] border overflow-hidden transition-all flex flex-col justify-between ${
                            isSelected
                              ? "border-[#3b2111] ring-2 ring-[#f5a638] bg-[#faf6f0] shadow-sm"
                              : "border-[#ece4da] bg-white hover:border-[#cbbba8]"
                          }`}
                        >
                          <div>
                            <div className="w-full aspect-[4/4.25] bg-[#7b7b7b] relative overflow-hidden border-b border-[#ece4da]">
                              <CatalogTemplateCardCover
                                templateName={tpl.name}
                                templateSlug={tpl.slug}
                                thumbnailUrl={thumbUrl}
                              />
                              {isSelected && (
                                <span className="absolute top-2 right-2 bg-[#3b2111] text-white text-[10px] font-bold px-2 py-0.5 rounded-[4px] shadow-sm">
                                  ✓ Dipilih
                                </span>
                              )}
                              {tpl.tier != null && (
                                <span className="absolute bottom-2 left-2 bg-white/90 text-[#6e4210] border border-[#e5dcd0] text-[10px] font-bold px-1.5 py-0.5 rounded-[4px]">
                                  Tier {tpl.tier}
                                </span>
                              )}
                            </div>

                            <div className="p-3 space-y-1">
                              <h3 className="text-xs font-bold text-[#24140b] line-clamp-1">
                                {tpl.name}
                              </h3>
                              <p className="text-[10px] text-[#7c6f65] truncate">
                                {tpl.category.name}
                                {tpl.style ? ` · ${tpl.style}` : ""}
                              </p>
                            </div>
                          </div>

                          <div className="px-3 pb-3 pt-1 flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => void handleOpenPreview(tpl)}
                              className="flex-1 py-1.5 text-[11px] font-semibold border border-[#dcd2c4] bg-white hover:bg-[#faf6f0] text-[#24140b] rounded-[4px] transition-colors cursor-pointer"
                            >
                              Preview
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedTemplateId(tpl.id);
                                setFormError(null);
                              }}
                              className={`flex-1 py-1.5 text-[11px] font-bold rounded-[4px] transition-colors cursor-pointer ${
                                isSelected
                                  ? "bg-[#f5a638] text-[#24140b] border border-[#e59528]"
                                  : "bg-[#3b2111] hover:bg-[#24140b] text-white"
                              }`}
                            >
                              {isSelected ? "✓ Dipilih" : "Pilih"}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="pt-3 border-t border-[#f0e9df] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="text-xs text-[#7c6f65]">
                    {selectedTemplate ? (
                      <span>
                        Template terpilih:{" "}
                        <strong className="text-[#24140b]">{selectedTemplate.name}</strong>
                      </span>
                    ) : (
                      <span>Pilih minimal 1 template untuk melanjutkan ke pengisian form.</span>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={!selectedTemplateId}
                    onClick={() => {
                      if (!selectedTemplateId) return;
                      setFormError(null);
                      setStep("form");
                    }}
                    className={`px-6 py-2.5 text-xs font-bold rounded-[4px] transition-colors ${
                      selectedTemplateId
                        ? "bg-[#3b2111] hover:bg-[#24140b] text-white cursor-pointer"
                        : "bg-neutral-300 text-neutral-500 cursor-not-allowed"
                    }`}
                  >
                    Selanjutnya →
                  </button>
                </div>
              </div>
            ) : (
              /* ============================================================== */
              /* HALAMAN 2: FORM PENGISIAN DATA CLIENT                          */
              /* ============================================================== */
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="border-b border-[#f0e9df] pb-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h2 className="font-serif text-lg font-bold text-[#24140b]">
                      Form Pemesanan Katalog
                    </h2>
                    <p className="text-xs text-[#7c6f65] mt-0.5">
                      Isi data pemesan dan konten undangan, klik Simpan untuk melihat hasilnya di preview, lalu kirim form.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setFormError(null);
                      setStep("template");
                    }}
                    className="self-start sm:self-center px-3 py-1.5 text-[11px] font-bold border border-[#dcd2c4] bg-white hover:bg-[#faf6f0] text-[#24140b] rounded-[4px] cursor-pointer shrink-0"
                  >
                    ← Ganti Template
                  </button>
                </div>

                {/* Ringkasan Template Dipilih dengan Cover Gambar */}
                {selectedTemplate && (
                  <div className="bg-[#faf6f0] border border-[#e5dcd0] rounded-[4px] px-3.5 py-2.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-11 h-14 rounded-[4px] bg-white border border-[#e5dcd0] overflow-hidden shrink-0 relative">
                        {resolveCatalogFlyerUrl(selectedTemplate.thumbnail_url) ? (
                          <img
                            src={resolveCatalogFlyerUrl(selectedTemplate.thumbnail_url)!}
                            alt={selectedTemplate.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-[390px] h-[500px] origin-top-left scale-[0.115] pointer-events-none select-none">
                            <CatalogTemplateLiveViewport
                              templateName={selectedTemplate.name}
                              templateSlug={selectedTemplate.slug}
                              designerDetail={selectedDetail}
                              heightClassName="h-[500px]"
                            />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <span className="text-[10px] font-medium uppercase tracking-wider text-[#8c827a] block">
                          Template Dipilih
                        </span>
                        <span className="text-xs font-bold text-[#24140b] truncate block">
                          {selectedTemplate.name}
                        </span>
                        <span className="text-[10px] text-[#7c6f65] block truncate">
                          {selectedTemplate.category.name}
                          {selectedTemplate.tier != null
                            ? ` · Tier ${selectedTemplate.tier}`
                            : ""}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleOpenPreview(selectedTemplate)}
                      className="px-3 py-1.5 text-[11px] font-bold border border-[#dcd2c4] bg-white hover:bg-[#f6efe6] text-[#3b2111] rounded-[4px] shrink-0 cursor-pointer"
                    >
                      Lihat Preview
                    </button>
                  </div>
                )}

                {formError && (
                  <div className="bg-[#fef2f2] border border-[#fecaca] rounded-[4px] px-3.5 py-2 text-xs text-[#b91c1c]">
                    {formError}
                  </div>
                )}

                {/* BAGIAN 1: DATA PEMESAN (CLIENT) - TERPISAH DARI FIELD TEMPLATE */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#5e4633]">
                      1. Data Pemesan (Client)
                    </span>
                    <span className="text-[10px] text-[#8c827a]">Wajib diisi</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 bg-[#fcfaf7] border border-[#ece4da] rounded-[4px] p-4">
                    <div>
                      <label className="block text-xs font-bold text-[#24140b] mb-1">
                        Nama Client <span className="text-[#dc2626]">*</span>
                      </label>
                      <input
                        type="text"
                        value={clientName}
                        onChange={(e) => setClientName(e.target.value)}
                        placeholder="Contoh: Budi Santoso"
                        className="w-full border border-[#dcd2c4] bg-white rounded-[4px] px-3 py-2 text-xs text-[#24140b] placeholder:text-[#9b8f85] focus:outline-none focus:border-[#3b2111]"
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
                        className="w-full border border-[#dcd2c4] bg-white rounded-[4px] px-3 py-2 text-xs text-[#24140b] placeholder:text-[#9b8f85] focus:outline-none focus:border-[#3b2111]"
                      />
                    </div>
                  </div>
                </div>

                {/* GARIS PEMISAH ANTARA DATA CLIENT & FIELD TEMPLATE */}
                <div className="relative py-1">
                  <div className="border-t border-dashed border-[#d9cfc2]" />
                </div>

                {/* BAGIAN 2: FIELD ISI UNDANGAN (SESUAI TEMPLATE YANG DIPILIH) */}
                <div className="space-y-3.5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#5e4633] block">
                        2. Isi Undangan ({selectedTemplate?.name || "Template"})
                      </span>
                      <p className="text-[11px] text-[#7c6f65] mt-0.5">
                        Isi detail undangan di bawah, lalu klik <strong>Simpan ke Preview</strong> untuk melihat tampilannya di sebelah kiri.
                      </p>
                    </div>
                  </div>

                  <div className="bg-[#fcfaf7] border border-[#ece4da] rounded-[4px] p-4 space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-[#24140b] mb-1">
                        Tanggal Kegiatan <span className="text-[#dc2626]">*</span>
                      </label>
                      <input
                        type="date"
                        value={eventDate}
                        onChange={(e) => {
                          setEventDate(e.target.value);
                          setHasUnsavedPreviewChanges(true);
                        }}
                        className="w-full border border-[#dcd2c4] bg-white rounded-[4px] px-3 py-2 text-xs text-[#24140b] focus:outline-none focus:border-[#3b2111]"
                      />
                    </div>

                    {/* Field Dinamis Hasil Fetch Struktur Template */}
                    {isLoadingSelectedDetail ? (
                      <div className="border border-[#ece4da] bg-white rounded-[4px] p-3 text-xs text-[#7c6f65]">
                        Memuat field konten dari template...
                      </div>
                    ) : isElementorOrStructuredTemplate &&
                      templateEditableFields.length > 0 ? (
                      <div className="space-y-3.5">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                          <div>
                            <label className="block text-xs font-bold text-[#24140b] mb-1">
                              Nama Mempelai Wanita{" "}
                              <span className="text-[#dc2626]">*</span>
                            </label>
                            <input
                              type="text"
                              value={brideName}
                              onChange={(e) => {
                                setBrideName(e.target.value);
                                setHasUnsavedPreviewChanges(true);
                              }}
                              placeholder="Contoh: Putri Ayu"
                              className="w-full border border-[#dcd2c4] bg-white rounded-[4px] px-3 py-2 text-xs text-[#24140b] placeholder:text-[#9b8f85] focus:outline-none focus:border-[#3b2111]"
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
                              onChange={(e) => {
                                setGroomName(e.target.value);
                                setHasUnsavedPreviewChanges(true);
                              }}
                              placeholder="Contoh: Bagus Pratama"
                              className="w-full border border-[#dcd2c4] bg-white rounded-[4px] px-3 py-2 text-xs text-[#24140b] placeholder:text-[#9b8f85] focus:outline-none focus:border-[#3b2111]"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-[#24140b] mb-1">
                            Lokasi <span className="text-[#dc2626]">*</span>
                          </label>
                          <textarea
                            rows={2}
                            value={eventLocation}
                            onChange={(e) => {
                              setEventLocation(e.target.value);
                              setHasUnsavedPreviewChanges(true);
                            }}
                            placeholder="Contoh: Gedung Serbaguna Bali, Jl. Sudirman No. 10, Denpasar"
                            className="w-full border border-[#dcd2c4] bg-white rounded-[4px] px-3 py-2 text-xs text-[#24140b] placeholder:text-[#9b8f85] focus:outline-none focus:border-[#3b2111] resize-none"
                          />
                        </div>

                        <div className="pt-2 border-t border-[#ece4da] space-y-2.5 max-h-[360px] overflow-y-auto pr-1">
                          {templateEditableFields.map((field) => (
                            <div key={field.field_key}>
                              <label className="block text-[11px] font-semibold text-[#24140b] mb-1">
                                {field.label}
                              </label>
                              <input
                                type="text"
                                value={templateFieldValues[field.field_key] ?? ""}
                                onChange={(e) => {
                                  setTemplateFieldValues((prev) => ({
                                    ...prev,
                                    [field.field_key]: e.target.value,
                                  }));
                                  setHasUnsavedPreviewChanges(true);
                                }}
                                placeholder={field.defaultValue || "Isi konten..."}
                                className="w-full border border-[#dcd2c4] bg-white rounded-[4px] px-3 py-1.5 text-xs text-[#24140b] placeholder:text-[#9b8f85] focus:outline-none focus:border-[#3b2111]"
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-4 max-h-[520px] overflow-y-auto pr-1">
                        {presetSectionFormGroups.map((group) => {
                          const isFocused = focusedSectionKey === group.sectionKey;
                          return (
                          <div
                            key={group.sectionKey}
                            onClick={() => {
                              setFocusedSectionKey(group.sectionKey);
                              setFocusSectionNonce((n) => n + 1);
                            }}
                            onFocus={() => {
                              setFocusedSectionKey(group.sectionKey);
                              setFocusSectionNonce((n) => n + 1);
                            }}
                            className={`bg-white border rounded-[4px] p-3.5 space-y-3 transition-all cursor-pointer ${
                              isFocused
                                ? "border-[#3b2111] ring-1 ring-[#f5a638]/60 shadow-sm"
                                : "border-[#e5dcd0] hover:border-[#cbbba8]"
                            }`}
                          >
                            <div className="border-b border-[#f0e9df] pb-1.5 flex items-center justify-between gap-2">
                              <span className="text-[11px] font-bold text-[#3b2111]">
                                {group.sectionLabel}
                              </span>
                              <span className="text-[10px] text-[#8c827a]">
                                {isFocused ? "Fokus di preview" : `${group.fields.length} field`}
                              </span>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              {group.fields.map((field) => {
                                const currentVal =
                                  draftPresetSectionData?.[field.sectionDataKey]?.[
                                    field.fieldKey
                                  ] ?? "";
                                return (
                                  <div
                                    key={`${field.sectionDataKey}.${field.fieldKey}`}
                                    className={
                                      field.multiline ? "sm:col-span-2" : ""
                                    }
                                  >
                                    <label className="block text-[11px] font-semibold text-[#24140b] mb-1">
                                      {field.label}
                                    </label>
                                    {field.multiline ? (
                                      <textarea
                                        rows={2}
                                        value={currentVal}
                                        onChange={(e) => {
                                          const nextVal = e.target.value;
                                          setDraftPresetSectionData((prev) => {
                                            const base = prev || {};
                                            return {
                                              ...base,
                                              [field.sectionDataKey]: {
                                                ...(base[field.sectionDataKey] ||
                                                  {}),
                                                [field.fieldKey]: nextVal,
                                              },
                                            };
                                          });
                                          setHasUnsavedPreviewChanges(true);
                                        }}
                                        className="w-full border border-[#dcd2c4] bg-white rounded-[4px] px-2.5 py-1.5 text-xs text-[#24140b] focus:outline-none focus:border-[#3b2111] resize-y"
                                      />
                                    ) : (
                                      <input
                                        type="text"
                                        value={currentVal}
                                        onChange={(e) => {
                                          const nextVal = e.target.value;
                                          setDraftPresetSectionData((prev) => {
                                            const base = prev || {};
                                            return {
                                              ...base,
                                              [field.sectionDataKey]: {
                                                ...(base[field.sectionDataKey] ||
                                                  {}),
                                                [field.fieldKey]: nextVal,
                                              },
                                            };
                                          });
                                          setHasUnsavedPreviewChanges(true);
                                        }}
                                        className="w-full border border-[#dcd2c4] bg-white rounded-[4px] px-2.5 py-1.5 text-xs text-[#24140b] focus:outline-none focus:border-[#3b2111]"
                                      />
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Tombol Simpan ke Preview */}
                    <div className="pt-3 border-t border-[#ece4da] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                      <span className="text-[11px] text-[#7c6f65]">
                        {hasUnsavedPreviewChanges ? (
                          <span className="text-[#b45309] font-medium">
                            Ada perubahan belum diterapkan ke preview.
                          </span>
                        ) : previewSavedAt ? (
                          <span className="text-[#15803d] font-semibold">
                            ✓ Preview sudah diperbarui sesuai isian terbaru.
                          </span>
                        ) : (
                          "Klik Simpan untuk melihat isian Anda di preview sebelah kiri."
                        )}
                      </span>
                      <button
                        type="button"
                        onClick={handleSaveToPreview}
                        className="px-4 py-2 text-xs font-bold bg-[#f5a638] hover:bg-[#e59528] text-[#24140b] rounded-[4px] transition-colors cursor-pointer shrink-0"
                      >
                        Simpan ke Preview
                      </button>
                    </div>
                  </div>
                </div>

                {/* CATATAN WHATSAPP (RAMPING & CASUAL) */}
                <div className="bg-[#fce8bf]/80 border border-[#f5d89e] rounded-[4px] px-3 py-1.5 text-[11px] text-[#5e4633] leading-snug">
                  <strong>Catatan:</strong> Info lebih lanjut (foto, susunan acara, dll.) akan dikabari lewat WhatsApp ya.
                </div>

                {/* CHECKBOX PERSETUJUAN PENGIRIMAN IDENTITAS */}
                <label className="flex items-start gap-2.5 bg-[#faf6f0] border border-[#e5dcd0] rounded-[4px] p-3 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={isIdentityAgreed}
                    onChange={(e) => setIsIdentityAgreed(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded-[2px] border-[#cbbba8] accent-[#3b2111] cursor-pointer shrink-0"
                  />
                  <span className="text-xs text-[#24140b] leading-relaxed">
                    Saya menyetujui data identitas dan informasi acara yang saya isi di atas
                    dikirimkan kepada <strong>{partner.name}</strong> untuk keperluan
                    pembuatan undangan digital. <span className="text-[#dc2626]">*</span>
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={!isFormComplete || isSubmitting}
                  className={`w-full text-xs font-bold py-2.5 rounded-[4px] transition-colors ${
                    isFormComplete && !isSubmitting
                      ? "bg-[#3b2111] hover:bg-[#24140b] text-white cursor-pointer"
                      : "bg-neutral-300 text-neutral-500 cursor-not-allowed"
                  }`}
                >
                  {isSubmitting ? "Mengirim Pesanan..." : "Kirim Form Pemesanan"}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* POP-UP PREVIEW TEMPLATE */}
      {previewTemplate && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          onClick={() => setPreviewTemplate(null)}
        >
          <div
            className="bg-white border border-[#ece4da] rounded-[4px] w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-[#ece4da] flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h3 className="font-serif text-base font-bold text-[#24140b] truncate">
                  Preview: {previewTemplate.name}
                </h3>
                <p className="text-[11px] text-[#7c6f65] truncate">
                  {previewTemplate.category.name}
                  {previewTemplate.tier != null ? ` · Tier ${previewTemplate.tier}` : ""}
                  {previewTemplate.style ? ` · ${previewTemplate.style}` : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewTemplate(null)}
                className="text-xs text-[#7c6f65] hover:text-[#24140b] px-2 py-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="flex-1 overflow-auto bg-[#faf6f0] p-4 flex items-center justify-center min-h-[360px]">
              <div className="w-full max-w-[400px]">
                <CatalogTemplateLiveViewport
                  templateName={previewTemplate.name}
                  templateSlug={previewTemplate.slug}
                  designerDetail={previewDetail}
                  isLoading={isLoadingPreview}
                  heightClassName="h-[560px]"
                />
              </div>
            </div>

            <div className="px-5 py-3 border-t border-[#ece4da] bg-white flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setPreviewTemplate(null)}
                className="px-4 py-2 text-xs font-semibold border border-[#dcd2c4] bg-white hover:bg-[#faf6f0] text-[#24140b] rounded-[4px] cursor-pointer"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedTemplateId(previewTemplate.id);
                  setFormError(null);
                  setPreviewTemplate(null);
                }}
                className="px-5 py-2 text-xs font-bold bg-[#3b2111] hover:bg-[#24140b] text-white rounded-[4px] cursor-pointer"
              >
                Pilih Template Ini
              </button>
            </div>
          </div>
        </div>
      )}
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
