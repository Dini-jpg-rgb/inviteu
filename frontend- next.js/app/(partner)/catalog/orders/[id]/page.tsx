"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { usePartner } from "@/context/PartnerContext";
import { showAppToast } from "@/components/ui/GlobalToast";
import { ApiError } from "@/lib/api-client";
import {
  ClientCatalogOrderDTO,
  getPartnerCatalogOrderByIdApi,
  updatePartnerCatalogOrderStatusApi,
} from "@/lib/catalog-api";
import {
  CatalogOrderFormSnapshot,
  loadCatalogOrderSnapshot,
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
  extractPresetSectionFormGroups,
  getInitialTemplatePresetSectionData,
  getTemplatePresetSections,
  PresetSectionFormGroup,
  PresetSectionKey,
  resolveTemplatePresetFlags,
} from "@/lib/catalog-template-builder-presets";
import { CatalogTemplateLiveViewport } from "@/app/katalog/[partnerId]/[slug]/CatalogTemplateLiveViewport";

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
    month: "short",
    year: "numeric",
  });
}

function tierNumberToPackageTier(
  tier?: number | null
): "basic" | "medium" | "pro" {
  if (tier === 3) return "pro";
  if (tier === 2) return "medium";
  return "basic";
}

export default function PartnerCatalogOrderReviewPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { upsertInvitation, lang } = usePartner();
  const isEn = lang === "EN";

  const orderId = decodeURIComponent(params?.id || "").trim();

  const [order, setOrder] = useState<ClientCatalogOrderDTO | null>(null);
  const [snapshot, setSnapshot] = useState<CatalogOrderFormSnapshot | null>(null);
  const [templateDetail, setTemplateDetail] =
    useState<LocalDesignerTemplate | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [focusedSectionKey, setFocusedSectionKey] =
    useState<PresetSectionKey | null>(null);
  const [focusSectionNonce, setFocusSectionNonce] = useState(0);

  const [confirmAction, setConfirmAction] = useState<"accept" | "reject" | null>(
    null
  );
  const [isProcessing, setIsProcessing] = useState(false);

  const loadOrder = useCallback(async () => {
    if (!orderId) {
      setLoadError("ID pesanan tidak valid.");
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setLoadError(null);
    try {
      const ord = await getPartnerCatalogOrderByIdApi(orderId);
      setOrder(ord);
      const snap = loadCatalogOrderSnapshot(ord.order_code);
      setSnapshot(snap);

      if (ord.template_id) {
        try {
          const tplDetail = await fetchPublicTemplateById(ord.template_id);
          setTemplateDetail(mapBackendDetailToDesigner(tplDetail));
        } catch {
          setTemplateDetail(null);
        }
      }
    } catch (err) {
      setLoadError(
        err instanceof ApiError
          ? err.message
          : "Gagal memuat detail pesanan client."
      );
      setOrder(null);
    } finally {
      setIsLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    void loadOrder();
  }, [loadOrder]);

  const templateSlug = useMemo(
    () =>
      order?.template_slug ||
      snapshot?.templateSlug ||
      templateDetail?.slug ||
      "elegan-brown",
    [order?.template_slug, snapshot?.templateSlug, templateDetail?.slug]
  );

  const templateName = useMemo(
    () =>
      order?.template_name ||
      snapshot?.templateName ||
      templateDetail?.name ||
      "Template",
    [order?.template_name, snapshot?.templateName, templateDetail?.name]
  );

  const presetFlags = useMemo(
    () => resolveTemplatePresetFlags(templateSlug),
    [templateSlug]
  );

  const presetSections = useMemo(
    () => getTemplatePresetSections(presetFlags),
    [presetFlags]
  );

  const presetInitialData = useMemo(
    () => getInitialTemplatePresetSectionData(presetFlags),
    [presetFlags]
  );

  const presetSectionGroups: PresetSectionFormGroup[] = useMemo(
    () => extractPresetSectionFormGroups(presetSections, presetInitialData),
    [presetSections, presetInitialData]
  );

  const effectivePresetSectionData = useMemo(() => {
    if (snapshot?.presetSectionData) return snapshot.presetSectionData;
    if (!order) return presetInitialData;

    const cloned = JSON.parse(JSON.stringify(presetInitialData));
    const coupleKey = cloned.couple ? "couple" : cloned.brideGroom ? "brideGroom" : null;
    if (coupleKey) {
      if ("brideFullName" in cloned[coupleKey]) cloned[coupleKey].brideFullName = order.bride_name;
      if ("brideName" in cloned[coupleKey]) cloned[coupleKey].brideName = order.bride_name;
      if ("groomFullName" in cloned[coupleKey]) cloned[coupleKey].groomFullName = order.groom_name;
      if ("groomName" in cloned[coupleKey]) cloned[coupleKey].groomName = order.groom_name;
    }
    if (cloned.cover) {
      if ("coupleTitle" in cloned.cover) {
        cloned.cover.coupleTitle = `${order.bride_name} & ${order.groom_name}`;
      }
      if ("coupleNames" in cloned.cover) {
        cloned.cover.coupleNames = `${order.bride_name} & ${order.groom_name}`;
      }
      if ("venue" in cloned.cover) cloned.cover.venue = order.event_location;
    }
    if (cloned.eventDetails) {
      if ("akadVenue" in cloned.eventDetails) cloned.eventDetails.akadVenue = order.event_location;
      if ("eventLocation" in cloned.eventDetails) cloned.eventDetails.eventLocation = order.event_location;
    }
    return cloned;
  }, [snapshot, order, presetInitialData]);

  const isElementorOrStructured = useMemo(
    () =>
      Boolean(
        templateDetail &&
          (hasElementorRawHtml(templateDetail) ||
            (Array.isArray(templateDetail.sections) &&
              templateDetail.sections.length > 0))
      ),
    [templateDetail]
  );

  const editableFields: StructuredEditableField[] = useMemo(
    () => (isElementorOrStructured ? getTemplateEditableFields(templateDetail) : []),
    [isElementorOrStructured, templateDetail]
  );

  const simulationData = useMemo(
    () => snapshot?.templateFieldValues || {},
    [snapshot?.templateFieldValues]
  );

  const handleConfirmReject = async () => {
    if (!order) return;
    setIsProcessing(true);
    try {
      await updatePartnerCatalogOrderStatusApi(order.id, "cancelled");
      showAppToast({
        title: isEn ? "Order rejected" : "Pesanan ditolak",
        subtitle: `${order.client_name} (${order.order_code})`,
        variant: "warning",
      });
      setConfirmAction(null);
      router.push("/catalog?tab=orders");
    } catch (err) {
      showAppToast({
        title: isEn ? "Failed to reject order" : "Gagal menolak pesanan",
        subtitle: err instanceof ApiError ? err.message : "Silakan coba lagi.",
        variant: "warning",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleConfirmAccept = async () => {
    if (!order) return;
    setIsProcessing(true);
    try {
      upsertInvitation({
        title: `${order.bride_name} & ${order.groom_name}`,
        template: templateName,
        templateSlug,
        backendTemplateId: order.template_id ?? undefined,
        templateTier: tierNumberToPackageTier(order.template_tier),
        eventDate: formatEventDateID(order.event_date),
        eventIsoDate: order.event_date,
        eventVenue: order.event_location,
        status: "Draft",
      });

      await updatePartnerCatalogOrderStatusApi(order.id, "completed");

      showAppToast({
        title: isEn
          ? "Order accepted & added to My Invitations"
          : "Pesanan diterima & masuk ke My Invitations",
        subtitle: `${order.bride_name} & ${order.groom_name}`,
        variant: "success",
      });
      setConfirmAction(null);
      router.push("/invitations");
    } catch (err) {
      showAppToast({
        title: isEn ? "Failed to accept order" : "Gagal menerima pesanan",
        subtitle: err instanceof ApiError ? err.message : "Silakan coba lagi.",
        variant: "warning",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto py-16 text-center text-xs text-[#7c6f65]">
        {isEn ? "Loading order preview..." : "Memuat preview & data pesanan client..."}
      </div>
    );
  }

  if (!order || loadError) {
    return (
      <div className="max-w-xl mx-auto py-16 text-center space-y-4">
        <h1 className="font-serif text-xl font-bold text-[#24140b]">
          {isEn ? "Order not found" : "Pesanan tidak ditemukan"}
        </h1>
        <p className="text-xs text-[#7c6f65]">
          {loadError || "Data pesanan client tidak tersedia."}
        </p>
        <Link
          href="/catalog?tab=orders"
          className="inline-block px-4 py-2 text-xs font-bold bg-[#3b2111] text-white rounded-[4px]"
        >
          ← Kembali ke Catalog
        </Link>
      </div>
    );
  }

  const isRejected = order.status === "cancelled";

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12 text-[#24140b]">
      {/* TOP HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-[#ece4da] rounded-[4px] px-5 py-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="font-serif text-xl font-bold text-[#24140b]">
              Review Pesanan Client
            </h1>
            <span className="font-mono text-[11px] font-bold bg-[#faf6f0] border border-[#e5dcd0] text-[#5e4633] px-2 py-0.5 rounded-[4px]">
              {order.order_code}
            </span>
            {isRejected && (
              <span className="text-[11px] font-bold bg-[#fef2f2] border border-[#fecaca] text-[#b91c1c] px-2 py-0.5 rounded-[4px]">
                Ditolak
              </span>
            )}
          </div>
          <p className="text-xs text-[#7c6f65] mt-1">
            {order.catalog_name} · {order.package_name} · Template: <strong>{templateName}</strong>
          </p>
        </div>

        <Link
          href="/catalog?tab=orders"
          className="self-start sm:self-center px-3.5 py-2 text-xs font-bold border border-[#dcd2c4] bg-white hover:bg-[#faf6f0] text-[#24140b] rounded-[4px]"
        >
          ← Kembali ke Catalog
        </Link>
      </div>

      {/* 2-COLUMN READ-ONLY PREVIEW & FORM */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT: LIVE TEMPLATE PREVIEW */}
        <div className="lg:col-span-5 lg:sticky lg:top-6 bg-white border border-[#ece4da] rounded-[4px] overflow-hidden">
          <div className="px-4 py-3 border-b border-[#ece4da] bg-[#faf6f0] flex items-center justify-between gap-2">
            <div className="min-w-0">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#8c827a] block">
                Preview Isian Client
              </span>
              <h2 className="font-serif text-sm font-bold text-[#24140b] truncate">
                {templateName}
              </h2>
            </div>
            <span className="text-[10px] font-semibold bg-white border border-[#e5dcd0] text-[#5e4633] px-2 py-0.5 rounded-[4px] shrink-0">
              Hanya Lihat
            </span>
          </div>

          <div className="p-3 bg-[#f6efe6]">
            <CatalogTemplateLiveViewport
              templateName={templateName}
              templateSlug={templateSlug}
              designerDetail={templateDetail}
              simulationData={simulationData}
              presetSectionData={effectivePresetSectionData}
              activeSectionKey={focusedSectionKey}
              scrollTriggerNonce={focusSectionNonce}
              heightClassName="h-[600px]"
            />
          </div>
        </div>

        {/* RIGHT: READ-ONLY FORM + TOLAK / TERIMA */}
        <div className="lg:col-span-7 bg-white border border-[#ece4da] rounded-[4px] p-5 sm:p-6 space-y-5">
          {/* 1. Data Pemesan (Client) */}
          <div className="space-y-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#5e4633] block">
              1. Data Pemesan (Client)
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 bg-[#fcfaf7] border border-[#ece4da] rounded-[4px] p-4">
              <div>
                <label className="block text-xs font-bold text-[#24140b] mb-1">
                  Nama Client
                </label>
                <input
                  type="text"
                  readOnly
                  value={order.client_name}
                  className="w-full border border-[#e5dcd0] bg-[#f8f4ee] rounded-[4px] px-3 py-2 text-xs text-[#24140b] cursor-default focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#24140b] mb-1">
                  Kontak Client (No. WhatsApp)
                </label>
                <input
                  type="text"
                  readOnly
                  value={order.client_contact}
                  className="w-full border border-[#e5dcd0] bg-[#f8f4ee] rounded-[4px] px-3 py-2 text-xs text-[#24140b] cursor-default focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="border-t border-dashed border-[#d9cfc2]" />

          {/* 2. Isi Undangan Client (Read-Only) */}
          <div className="space-y-3.5">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#5e4633] block">
                2. Isi Undangan dari Client ({templateName})
              </span>
              <p className="text-[11px] text-[#7c6f65] mt-0.5">
                Klik bagian section di bawah untuk langsung melihat posisinya pada preview di sebelah kiri.
              </p>
            </div>

            <div className="bg-[#fcfaf7] border border-[#ece4da] rounded-[4px] p-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#24140b] mb-1">
                  Tanggal Kegiatan
                </label>
                <input
                  type="text"
                  readOnly
                  value={formatEventDateID(order.event_date)}
                  className="w-full border border-[#e5dcd0] bg-[#f8f4ee] rounded-[4px] px-3 py-2 text-xs text-[#24140b] cursor-default focus:outline-none"
                />
              </div>

              {isElementorOrStructured && editableFields.length > 0 ? (
                <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
                  {editableFields.map((field) => (
                    <div key={field.field_key}>
                      <label className="block text-[11px] font-semibold text-[#24140b] mb-1">
                        {field.label}
                      </label>
                      <input
                        type="text"
                        readOnly
                        value={
                          simulationData[field.field_key] ??
                          field.defaultValue ??
                          ""
                        }
                        className="w-full border border-[#e5dcd0] bg-[#f8f4ee] rounded-[4px] px-3 py-1.5 text-xs text-[#24140b] cursor-default focus:outline-none"
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-3 max-h-[480px] overflow-y-auto pr-1">
                  {presetSectionGroups.map((group) => {
                    const isFocused = focusedSectionKey === group.sectionKey;
                    return (
                      <div
                        key={group.sectionKey}
                        onClick={() => {
                          setFocusedSectionKey(group.sectionKey);
                          setFocusSectionNonce((n) => n + 1);
                        }}
                        className={`bg-white border rounded-[4px] p-3.5 space-y-2.5 transition-all cursor-pointer ${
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
                            {isFocused
                              ? "Fokus di preview"
                              : `${group.fields.length} field`}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {group.fields.map((field) => {
                            const val =
                              effectivePresetSectionData?.[
                                field.sectionDataKey
                              ]?.[field.fieldKey] ?? "";
                            return (
                              <div
                                key={`${field.sectionDataKey}.${field.fieldKey}`}
                                className={field.multiline ? "sm:col-span-2" : ""}
                              >
                                <label className="block text-[11px] font-semibold text-[#24140b] mb-1">
                                  {field.label}
                                </label>
                                {field.multiline ? (
                                  <textarea
                                    rows={2}
                                    readOnly
                                    value={val}
                                    className="w-full border border-[#e5dcd0] bg-[#f8f4ee] rounded-[4px] px-2.5 py-1.5 text-xs text-[#24140b] cursor-default focus:outline-none resize-none"
                                  />
                                ) : (
                                  <input
                                    type="text"
                                    readOnly
                                    value={val}
                                    className="w-full border border-[#e5dcd0] bg-[#f8f4ee] rounded-[4px] px-2.5 py-1.5 text-xs text-[#24140b] cursor-default focus:outline-none"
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
            </div>
          </div>

          {/* ACTION BAR: HANYA TOLAK & TERIMA */}
          <div className="pt-3 border-t border-[#f0e9df] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span className="text-[11px] text-[#7c6f65]">
              {isRejected
                ? "Pesanan ini berstatus Ditolak. Anda tetap bisa menerimanya jika berubah pikiran."
                : "Tinjau isian client, lalu pilih Tolak atau Terima untuk memasukkannya ke My Invitations."}
            </span>

            <div className="flex items-center gap-2.5 shrink-0">
              {!isRejected && (
                <button
                  type="button"
                  onClick={() => setConfirmAction("reject")}
                  disabled={isProcessing}
                  className="px-5 py-2.5 text-xs font-bold border border-[#fecaca] bg-[#fef2f2] hover:bg-[#fee2e2] text-[#b91c1c] rounded-[4px] transition-colors cursor-pointer disabled:opacity-60"
                >
                  Tolak
                </button>
              )}
              <button
                type="button"
                onClick={() => setConfirmAction("accept")}
                disabled={isProcessing}
                className="px-5 py-2.5 text-xs font-bold bg-[#3b2111] hover:bg-[#24140b] text-white rounded-[4px] transition-colors cursor-pointer disabled:opacity-60"
              >
                {isRejected ? "Terima Sekarang" : "Terima"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* POP-UP KONFIRMASI TOLAK / TERIMA */}
      {confirmAction && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          onClick={() => {
            if (!isProcessing) setConfirmAction(null);
          }}
        >
          <div
            className="bg-white border border-[#ece4da] rounded-[4px] w-full max-w-md p-5 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <h3 className="font-serif text-base font-bold text-[#24140b]">
                {confirmAction === "accept"
                  ? "Terima Pesanan Client?"
                  : "Tolak Pesanan Client?"}
              </h3>
              <p className="text-xs text-[#5e544d] mt-1.5 leading-relaxed">
                {confirmAction === "accept" ? (
                  <>
                    Pesanan dari <strong>{order.client_name}</strong> (
                    {order.bride_name} &amp; {order.groom_name}) akan langsung
                    dimasukkan ke menu <strong>My Invitations</strong> dan dihapus
                    dari daftar pesanan di menu Catalog.
                  </>
                ) : (
                  <>
                    Pesanan dari <strong>{order.client_name}</strong> akan
                    ditandai <strong>Ditolak</strong> dan diletakkan di bagian
                    paling bawah daftar Catalog. Anda tetap dapat menerimanya
                    kembali nanti jika berubah pikiran.
                  </>
                )}
              </p>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#f0e9df]">
              <button
                type="button"
                disabled={isProcessing}
                onClick={() => setConfirmAction(null)}
                className="px-4 py-2 text-xs font-semibold border border-[#dcd2c4] bg-white hover:bg-[#faf6f0] text-[#24140b] rounded-[4px] cursor-pointer disabled:opacity-60"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={isProcessing}
                onClick={() =>
                  void (confirmAction === "accept"
                    ? handleConfirmAccept()
                    : handleConfirmReject())
                }
                className={`px-4 py-2 text-xs font-bold rounded-[4px] cursor-pointer disabled:opacity-60 ${
                  confirmAction === "accept"
                    ? "bg-[#3b2111] hover:bg-[#24140b] text-white"
                    : "bg-[#dc2626] hover:bg-[#b91c1c] text-white"
                }`}
              >
                {isProcessing
                  ? "Memproses..."
                  : confirmAction === "accept"
                  ? "Ya, Terima Pesanan"
                  : "Ya, Tolak Pesanan"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
