"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Copy,
  Trash2,
  Smartphone,
  Tablet,
  Monitor,
  Download,
  AlertCircle,
  FileText,
  Edit,
  Maximize2,
  Send,
  ShieldCheck,
  FileArchive,
  AlertTriangle,
  XCircle,
  MoreHorizontal,
  Sliders,
  Upload,
} from "lucide-react";
import {
  App as AntdApp,
  Button,
  Card,
  Descriptions,
  Divider,
  Dropdown,
  Empty,
  Input,
  Modal,
  Segmented,
  Space,
  Tabs,
  Tag,
} from "antd";
import type { MenuProps } from "antd";
import { DesignerInvitationFrame } from "../../components/DesignerInvitationFrame";
import {
  DesignerStatusTag,
  normalizeDesignerStatus,
} from "../../components/DesignerStatusTag";
import {
  LocalDesignerTemplate,
  TemplateBackgroundMedia,
  useDesignerTemplates,
} from "../../DesignerTemplatesContext";
import { validateTemplateForSubmission } from "@/lib/validation-engine";
import { UnifiedTemplatePreview } from "@/components/designer/preview/UnifiedTemplatePreview";
import { saveMediaBlobToIndexedDB } from "@/lib/designer-storage";
import {
  getTierLabel,
  normalizeTierKey,
  TIER_CAPABILITIES,
} from "../../utils/tierUtils";
import {
  TemplateMetadataFormFields,
  TemplateMetadataFormState,
} from "../components/TemplateMetadataFormFields";

const DesignerTemplatePreviewModal = dynamic(
  () =>
    import("@/components/designer/preview/DesignerTemplatePreviewModal").then(
      (m) => m.DesignerTemplatePreviewModal
    ),
  { ssr: false }
);

const TemplateExportModal = dynamic(
  () =>
    import("@/components/designer/export/TemplateExportModal").then(
      (m) => m.TemplateExportModal
    ),
  { ssr: false }
);

const TemplateImportWizardModal = dynamic(
  () =>
    import("../components/TemplateImportWizardModal").then(
      (m) => m.TemplateImportWizardModal
    ),
  { ssr: false }
);

type DevicePreviewMode = "phone" | "tablet" | "desktop";

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleString("id-ID", {
        dateStyle: "medium",
        timeStyle: "short",
      });
}

function buildMetaFormFromTemplate(
  template: LocalDesignerTemplate
): TemplateMetadataFormState {
  const bg = template.backgroundMedia;
  return {
    title: template.name || "",
    category: template.category_name || "Wedding",
    categoryId: template.category_id,
    themeName: template.style || template.themeCategory || "Elegant",
    tierKey: normalizeTierKey(template.packageTier),
    description: template.description || "",
    thumbnailPreview: template.thumbnail || null,
    bgMediaMode: bg?.type || "none",
    bgImageFile: null,
    bgImagePreviewUrl: bg?.type === "image" ? bg.url || null : null,
    bgImageFileName: bg?.type === "image" ? bg.fileName || "" : "",
    bgVideoFile: null,
    bgVideoPreviewUrl: bg?.type === "video" ? bg.url || null : null,
    bgVideoFileName: bg?.type === "video" ? bg.fileName || "" : "",
  };
}

export default function TemplateInspectionPage() {
  const { message } = AntdApp.useApp();
  const params = useParams();
  const router = useRouter();
  const id = String(params?.id ?? "");

  const {
    templates,
    isInitialized,
    getTemplate,
    fetchTemplateDetail,
    saveTemplate,
    duplicateTemplate,
    deleteTemplate,
    submitForReview,
    simulateReviewAction,
    reuploadRejectedTemplate,
    exportTemplate,
  } = useDesignerTemplates();

  const template = getTemplate(id);
  const [loadedDetailId, setLoadedDetailId] = useState<string | null>(null);
  const detailLoading =
    Boolean(id) && !template?.backendSectionsLoaded && loadedDetailId !== id;

  useEffect(() => {
    if (!id) return;
    let active = true;
    void fetchTemplateDetail(id).finally(() => {
      if (active) setLoadedDetailId(id);
    });
    return () => {
      active = false;
    };
  }, [id, fetchTemplateDetail]);

  const [zoom, setZoom] = useState(100);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [thumbnailError, setThumbnailError] = useState(false);
  const [previewMode, setPreviewMode] = useState<DevicePreviewMode>("phone");

  // Modals
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isReuploadModalOpen, setIsReuploadModalOpen] = useState(false);
  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);
  const [rejectFeedback, setRejectFeedback] = useState("");

  // Edit Metadata Modal State (identical structure to Import Step 1)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editMeta, setEditMeta] = useState<TemplateMetadataFormState | null>(null);
  const [editValidated, setEditValidated] = useState(false);
  const [savingMeta, setSavingMeta] = useState(false);

  const handleOpenEditModal = () => {
    if (!template) return;
    setEditMeta(buildMetaFormFromTemplate(template));
    setEditValidated(false);
    setIsEditModalOpen(true);
  };

  const handleSaveMetadata = async () => {
    if (!template || !editMeta) return;
    setEditValidated(true);

    if (!editMeta.title.trim()) {
      message.error("Nama template wajib diisi.");
      return;
    }
    if (!editMeta.themeName.trim()) {
      message.error("Tema wajib dipilih atau dibuat.");
      return;
    }
    if (!editMeta.description.trim()) {
      message.error("Deskripsi template wajib diisi.");
      return;
    }

    setSavingMeta(true);
    try {
      const tierCap = TIER_CAPABILITIES[editMeta.tierKey];
      let backgroundMedia: TemplateBackgroundMedia | undefined;

      if (editMeta.tierKey === "tier_1" || editMeta.bgMediaMode === "none") {
        backgroundMedia = undefined;
      } else if (editMeta.bgMediaMode === "video" && tierCap.allowVideoBackground) {
        if (editMeta.bgVideoFile) {
          const saved = await saveMediaBlobToIndexedDB(editMeta.bgVideoFile, "video");
          backgroundMedia = {
            type: "video",
            assetId: saved.assetId,
            url: saved.previewUrl,
            fileName: editMeta.bgVideoFile.name,
            fileSize: editMeta.bgVideoFile.size,
            mimeType: editMeta.bgVideoFile.type || "video/mp4",
          };
        } else if (editMeta.bgVideoPreviewUrl) {
          backgroundMedia = {
            ...(template.backgroundMedia || {}),
            type: "video",
            url: editMeta.bgVideoPreviewUrl,
            fileName: editMeta.bgVideoFileName,
          };
        }
      } else if (editMeta.bgMediaMode === "image" && tierCap.allowImageBackground) {
        if (editMeta.bgImageFile) {
          const saved = await saveMediaBlobToIndexedDB(editMeta.bgImageFile, "images");
          backgroundMedia = {
            type: "image",
            assetId: saved.assetId,
            url: saved.previewUrl,
            fileName: editMeta.bgImageFile.name,
            fileSize: editMeta.bgImageFile.size,
            mimeType: editMeta.bgImageFile.type || "image/jpeg",
          };
        } else if (editMeta.bgImagePreviewUrl) {
          backgroundMedia = {
            ...(template.backgroundMedia || {}),
            type: "image",
            url: editMeta.bgImagePreviewUrl,
            fileName: editMeta.bgImageFileName,
          };
        }
      }

      await saveTemplate({
        id: String(template.id),
        category_id: editMeta.categoryId ?? template.category_id,
        name: editMeta.title.trim(),
        slug: template.slug,
        description: editMeta.description.trim(),
        category_name: editMeta.category,
        style: editMeta.themeName.trim(),
        themeCategory: editMeta.themeName.trim(),
        packageTier: tierCap.label,
        thumbnail: editMeta.thumbnailPreview || template.thumbnail,
        backgroundMedia,
        primaryColor: template.primaryColor,
        secondaryColor: template.secondaryColor,
      });
      message.success("Metadata template berhasil diperbarui di server.");
      setIsEditModalOpen(false);
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Gagal memperbarui metadata template.";
      message.error(msg);
    } finally {
      setSavingMeta(false);
    }
  };

  const normStatus = template ? normalizeDesignerStatus(template.status) : "draft";
  const isDraft = normStatus === "draft";
  const isPending = normStatus === "in_review";
  const isPublished = normStatus === "approved";
  const isRejected = normStatus === "rejected" || Boolean(template?.rejection_note);

  const detectedWidgets = useMemo(() => {
    if (!template) return [];
    if (Array.isArray(template.sections) && template.sections.length > 0) {
      return template.sections.map((sec, idx) => ({
        name: sec.name || `Section ${idx + 1}`,
        type: `${sec.type || "section"}-${idx}`,
      }));
    }
    return [
      { name: "Cover & Hero", type: "cover" },
      { name: "Detail Acara", type: "event_details" },
    ];
  }, [template]);

  const validationReport = useMemo(() => {
    if (!template) return null;
    return validateTemplateForSubmission(template);
  }, [template]);

  if (!template) {
    if (!isInitialized || detailLoading) {
      return (
        <div className="space-y-4 animate-pulse">
          <div className="h-5 w-44 rounded bg-[#E4DDD4]" />
          <div className="grid gap-4 xl:grid-cols-[minmax(360px,1.15fr)_minmax(0,1.85fr)]">
            <div className="h-96 rounded-md bg-white border border-[#E4DDD4]" />
            <div className="h-[520px] rounded-md bg-white border border-[#E4DDD4]" />
          </div>
        </div>
      );
    }
    return (
      <Card className="rounded-md border-[#E4DDD4] bg-white shadow-none py-12 text-center">
        <Empty description="Template tidak ditemukan.">
          <Link href="/designer/templates">
            <Button
              type="primary"
              icon={<ArrowLeft size={14} />}
              className="!bg-[#F5A638] !text-[#24140B] !font-semibold hover:!bg-[#E39422] !border-[#F5A638]"
            >
              Kembali ke Template Management
            </Button>
          </Link>
        </Empty>
      </Card>
    );
  }

  const tierLabel = getTierLabel(template.packageTier);

  const handleDuplicate = async () => {
    try {
      const duplicatedId = await duplicateTemplate(template.id);
      if (duplicatedId) {
        message.success(
          `Template "${template.name}" berhasil diduplikasi sebagai Draft di server.`
        );
        router.push(`/designer/templates/${duplicatedId}`);
      }
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Gagal menduplikasi template.";
      message.error(msg);
    }
  };

  const handleExportJson = async () => {
    try {
      await exportTemplate(template.id);
      message.success(`JSON "${template.name}" berhasil diunduh.`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Gagal mengekspor JSON.";
      message.error(msg);
    }
  };

  const handleExportZip = async () => {
    try {
      const { buildInviteUTemplatePackage, downloadPackageZip } = await import(
        "@/lib/template-packager"
      );
      const result = await buildInviteUTemplatePackage(template);
      downloadPackageZip(result);
      message.success(`Paket ZIP "${template.name}" berhasil diunduh.`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error";
      message.error(`Gagal mengekspor ZIP: ${msg}`);
    }
  };

  const handleSubmitForReview = () => {
    if (!validationReport || !validationReport.isEligibleForSubmission) {
      Modal.error({
        title: "Pengajuan Belum Memenuhi Syarat",
        content: (
          <ul className="list-disc pl-4 mt-2 space-y-1 text-xs">
            {validationReport?.criticalErrors.map((err, idx) => (
              <li key={idx}>{err.message}</li>
            ))}
          </ul>
        ),
      });
      return;
    }

    Modal.confirm({
      title: isRejected ? "Ajukan Ulang ke Admin?" : "Ajukan Review ke Admin?",
      content: `Status "${template.name}" akan berubah menjadi Menunggu Review.`,
      okText: isRejected ? "Ajukan Ulang" : "Ajukan",
      cancelText: "Batal",
      okButtonProps: {
        className:
          "!bg-[#F5A638] !text-[#24140B] !font-semibold hover:!bg-[#E39422] !border-[#F5A638]",
      },
      onOk: () => {
        submitForReview(template.id);
        message.success("Template berhasil diajukan ke Admin.");
      },
    });
  };

  const handleDelete = () => {
    Modal.confirm({
      title: "Hapus Template?",
      content: `Hapus "${template.name}" secara permanen dari server?`,
      okText: "Hapus",
      cancelText: "Batal",
      okButtonProps: { danger: true },
      onOk: async () => {
        try {
          await deleteTemplate(template.id);
          message.success("Template berhasil dihapus dari server.");
          router.push("/designer/templates");
        } catch (err: unknown) {
          const msg =
            err instanceof Error ? err.message : "Gagal menghapus template.";
          message.error(msg);
        }
      },
    });
  };

  const previewContent = (
    <UnifiedTemplatePreview
      template={template}
      device={previewMode}
      simulationData={template.defaultSimulationData}
      photoOverrides={template.photoOverrides}
      mapOverrides={template.mapOverrides}
      videoGreetingMode="disabled"
      audioUrl={template.audioUrl || template.backgroundMusic?.url}
      className="min-h-full bg-white"
      emptyState={
        <div className="flex min-h-[420px] flex-col items-center justify-center px-6 text-center">
          <Empty description="Template belum memiliki section" />
        </div>
      }
    />
  );

  const moreMenuItems: MenuProps["items"] = [
    {
      key: "export",
      icon: <Download size={14} />,
      label: "Ekspor JSON / ZIP",
      onClick: () => setIsExportModalOpen(true),
    },
    {
      key: "export-zip",
      icon: <FileArchive size={14} />,
      label: "Unduh Paket ZIP",
      onClick: handleExportZip,
    },
    {
      key: "duplicate",
      icon: <Copy size={14} />,
      label: "Duplikasi",
      onClick: handleDuplicate,
    },
  ];

  if (!isPending && !isPublished) {
    moreMenuItems.push({ type: "divider" });
    moreMenuItems.push({
      key: "delete",
      danger: true,
      icon: <Trash2 size={14} />,
      label: "Hapus",
      onClick: handleDelete,
    });
  }

  return (
    <div className="space-y-4 min-w-0">
      {/* Compact Header: Icon-only Back Button + Title + Non-overflowing Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E4DDD4]">
        <div className="flex items-center gap-2.5 min-w-0">
          <Link
            href="/designer/templates"
            prefetch={true}
            aria-label="Kembali"
            title="Kembali"
            className="h-8 w-8 rounded-md border border-[#DFD7CD] bg-white hover:border-[#D98218] hover:bg-[#FAF6F0] text-[#24140B] inline-flex items-center justify-center shrink-0 transition-colors"
            style={{ color: "#24140B", backgroundColor: "#FFFFFF" }}
          >
            <ArrowLeft size={15} />
          </Link>
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-bold text-[#24140B] tracking-tight leading-tight m-0 truncate">
              {template.name}
            </h1>
            <p className="text-xs text-[#7A6C61] m-0 mt-0.5 truncate">
              {tierLabel} · {template.category_name} ·{" "}
              {template.style || template.themeCategory}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Button
            size="small"
            type="primary"
            icon={<Sliders size={13} />}
            onClick={() => router.push(`/designer/templates/${template.id}/content`)}
            className="!h-8 !px-3 !bg-[#361E10] !text-white hover:!bg-[#4A2B18] !border-[#361E10] !text-xs"
          >
            Atur Konten
          </Button>

          {!isPending && (
            <Button
              size="small"
              icon={<Edit size={13} />}
              onClick={handleOpenEditModal}
              className="!h-8 !px-3 !text-xs"
            >
              Edit Metadata
            </Button>
          )}

          {isRejected && (
            <Button
              size="small"
              type="primary"
              danger
              icon={<Upload size={13} />}
              onClick={() => setIsReuploadModalOpen(true)}
              className="!h-8 !px-3 !bg-[#B42318] !border-[#B42318] !text-xs"
            >
              Upload Ulang
            </Button>
          )}

          {(isDraft || isRejected) && (
            <Button
              size="small"
              type="primary"
              icon={<Send size={13} />}
              onClick={handleSubmitForReview}
              className="!h-8 !px-3 !bg-[#F5A638] !text-[#24140B] !font-semibold hover:!bg-[#E39422] !border-[#F5A638] !text-xs"
            >
              {isRejected ? "Submit Ulang" : "Ajukan"}
            </Button>
          )}

          <Dropdown menu={{ items: moreMenuItems }} trigger={["click"]} placement="bottomRight">
            <Button size="small" icon={<MoreHorizontal size={14} />} className="!h-8 !w-8" />
          </Dropdown>
        </div>
      </div>

      {/* Status Ditolak + Feedback Penolakan Admin */}
      {isRejected && (
        <div className="rounded-md border border-[#F5C2C0] bg-[#FDECEC] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <AlertCircle size={17} className="text-[#B42318] shrink-0 mt-0.5" />
            <div className="text-xs">
              <div className="font-bold text-[#B42318]">
                Status: Ditolak — Feedback Penolakan Admin
              </div>
              <p className="text-[#24140B] mt-1 mb-0">
                {template.rejection_note ||
                  "Periksa kembali kontras teks dan kelengkapan komponen sebelum diajukan ulang."}
              </p>
            </div>
          </div>
          <Button
            type="primary"
            danger
            icon={<Upload size={13} />}
            onClick={() => setIsReuploadModalOpen(true)}
            className="!bg-[#B42318] !border-[#B42318] shrink-0"
          >
            Upload Ulang &amp; Submit
          </Button>
        </div>
      )}

      {/* Status Menunggu Review */}
      {isPending && (
        <div className="rounded-md border border-[#E2C8A4] bg-[#FAF1E2] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs">
            <Clock size={16} className="text-[#9A5B06] shrink-0" />
            <div>
              <div className="font-bold text-[#24140B]">Menunggu Review Admin</div>
              <div className="text-[#5A3D28]">
                Template terkunci selama proses kurasi Admin.
              </div>
            </div>
          </div>
          <Space wrap size={6}>
            <Button
              size="small"
              type="primary"
              icon={<CheckCircle2 size={12} />}
              onClick={() => {
                simulateReviewAction(template.id, "approve");
                message.success("Template disetujui dan dipublikasikan.");
              }}
              className="!bg-[#1F6F3D] !border-[#1F6F3D]"
            >
              Setujui
            </Button>
            <Button
              size="small"
              danger
              onClick={() => setIsRejectModalOpen(true)}
            >
              Tolak + Feedback
            </Button>
          </Space>
        </div>
      )}

      {/* Main 2-Column Split */}
      <div className="grid gap-4 xl:grid-cols-[minmax(360px,1.15fr)_minmax(0,1.85fr)] items-start">
        <Card className="rounded-md border-[#E4DDD4] bg-white shadow-none" styles={{ body: { padding: 16 } }}>
          <Tabs
            defaultActiveKey="info"
            className="text-xs"
            items={[
              {
                key: "info",
                label: (
                  <span className="flex items-center gap-1.5 font-semibold">
                    <FileText size={13} /> Info
                  </span>
                ),
                children: (
                  <div className="space-y-3.5 pt-1">
                    <div className="relative aspect-video w-full overflow-hidden rounded border border-[#E4DDD4] bg-[#F7F5F2]">
                      {template.thumbnail && !thumbnailError ? (
                        <Image
                          src={template.thumbnail}
                          alt={template.name}
                          fill
                          className="object-cover"
                          unoptimized
                          onError={() => setThumbnailError(true)}
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-xs text-[#7A6C61]">
                          Thumbnail belum tersedia
                        </div>
                      )}
                      <div className="absolute top-2 right-2">
                        <DesignerStatusTag status={template.status} />
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h2 className="text-base font-bold text-[#24140B] m-0">
                          {template.name}
                        </h2>
                        <span className="rounded bg-[#FAF1E2] border border-[#E5CFAF] px-2 py-0.5 text-[11px] font-bold text-[#6E4411]">
                          {tierLabel}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#7A6C61] leading-relaxed mb-0">
                        {template.description || "Tidak ada deskripsi."}
                      </p>
                    </div>

                    <Divider className="!my-2" />

                    <Descriptions
                      column={1}
                      size="small"
                      styles={{ label: { width: "106px", color: "#7A6C61" } }}
                      items={[
                        { key: "cat", label: "Kategori", children: template.category_name },
                        {
                          key: "theme",
                          label: "Tema",
                          children: template.style || template.themeCategory,
                        },
                        { key: "tier", label: "Tier", children: tierLabel },
                        {
                          key: "bg",
                          label: "Background",
                          children:
                            template.backgroundMedia?.type === "video"
                              ? `Video (${template.backgroundMedia.fileName || "Custom"})`
                              : template.backgroundMedia?.type === "image"
                              ? `Foto (${template.backgroundMedia.fileName || "Custom"})`
                              : "Bawaan Template",
                        },
                        { key: "ver", label: "Versi", children: `v${template.version || "1.0.0"}` },
                        {
                          key: "updated",
                          label: "Diperbarui",
                          children: formatDate(template.updated_at),
                        },
                      ]}
                    />
                  </div>
                ),
              },
              {
                key: "validation",
                label: (
                  <span className="flex items-center gap-1.5 font-semibold">
                    <ShieldCheck size={13} /> Validasi &amp; Widget
                  </span>
                ),
                children: (
                  <div className="space-y-3 pt-1">
                    {validationReport?.isEligibleForSubmission ? (
                      <div className="flex items-center justify-between p-2.5 rounded bg-[#E9F5EE] border border-[#BBE0C9] text-xs text-[#1F6F3D]">
                        <span className="font-semibold flex items-center gap-1.5">
                          <CheckCircle2 size={15} /> Siap diajukan
                        </span>
                        <Tag color="success" className="!m-0 text-[10px]">
                          Valid
                        </Tag>
                      </div>
                    ) : (
                      <div className="p-2.5 rounded bg-[#FDECEC] border border-[#F5C2C0] text-xs space-y-1">
                        <div className="font-semibold text-[#B42318] flex items-center gap-1.5">
                          <XCircle size={14} /> {validationReport?.criticalErrors.length || 0} kesalahan ditemukan
                        </div>
                        {validationReport?.criticalErrors.map((err, i) => (
                          <div key={i} className="text-[11px] text-[#24140B]">
                            • {err.message}
                          </div>
                        ))}
                      </div>
                    )}

                    {validationReport && validationReport.warnings.length > 0 && (
                      <div className="p-2.5 rounded bg-[#FAF6F0] border border-[#E2C8A4] text-[11px] text-[#5A3D28] flex items-start gap-2">
                        <AlertTriangle size={13} className="text-[#D98218] shrink-0 mt-0.5" />
                        <span>{validationReport.warnings[0].message}</span>
                      </div>
                    )}

                    <div className="space-y-1.5">
                      <div className="text-xs font-bold text-[#24140B]">
                        Widget Utama ({detectedWidgets.length})
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        {detectedWidgets.map((w) => (
                          <div
                            key={w.type}
                            className="px-2.5 py-1.5 rounded border border-[#E4DDD4] bg-[#FAF6F0] text-xs font-medium text-[#24140B]"
                          >
                            {w.name}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ),
              },
            ]}
          />
        </Card>

        {/* Right: Multi-device Preview */}
        <Card
          title={
            <div className="flex flex-wrap items-center justify-between gap-2 py-0.5">
              <div className="flex items-center gap-2">
                <Smartphone size={16} className="text-[#D98218]" />
                <span className="text-[14px] font-bold text-[#24140B]">
                  Pratinjau Template
                </span>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <Segmented
                  size="small"
                  value={previewMode}
                  onChange={(val) => setPreviewMode(val as DevicePreviewMode)}
                  options={[
                    { value: "phone", icon: <Smartphone size={13} />, label: "Phone" },
                    { value: "tablet", icon: <Tablet size={13} />, label: "Tablet" },
                    { value: "desktop", icon: <Monitor size={13} />, label: "Desktop" },
                  ]}
                />
                {previewMode === "phone" && (
                  <Space.Compact size="small">
                    <Button onClick={() => setZoom((z) => Math.max(50, z - 10))}>-</Button>
                    <Button onClick={() => setZoom(100)} className="font-mono text-xs">
                      {zoom}%
                    </Button>
                    <Button onClick={() => setZoom((z) => Math.min(120, z + 10))}>+</Button>
                  </Space.Compact>
                )}
                <Button
                  size="small"
                  type="primary"
                  icon={<Maximize2 size={12} />}
                  onClick={() => setIsFullscreen(true)}
                  className="!bg-[#F5A638] !text-[#24140B] !font-semibold hover:!bg-[#E39422] !border-[#F5A638]"
                >
                  Layar Penuh
                </Button>
              </div>
            </div>
          }
          className="rounded-md border-[#E4DDD4] bg-white shadow-none"
          styles={{ body: { padding: 14 } }}
        >
          <div className="flex min-h-[580px] items-start justify-center overflow-auto rounded bg-[#EFEAE2] p-4">
            {detailLoading && !template.backendSectionsLoaded ? (
              <div className="w-[360px] h-[540px] rounded-[18px] border-[6px] border-[#24140B]/30 bg-white p-4 space-y-3 animate-pulse">
                <div className="h-44 rounded bg-[#ECE7E0]" />
                <div className="h-5 w-2/3 mx-auto rounded bg-[#E4DDD4]" />
                <div className="h-3.5 w-1/2 mx-auto rounded bg-[#EFEAE2]" />
                <div className="h-28 rounded bg-[#F5F1EB]" />
                <div className="h-28 rounded bg-[#F5F1EB]" />
              </div>
            ) : (
              <>
                {previewMode === "phone" && (
                  <DesignerInvitationFrame
                    url={`inviteu.id/preview/${template.slug}`}
                    title={template.name}
                    zoom={zoom}
                  >
                    {previewContent}
                  </DesignerInvitationFrame>
                )}
                {previewMode === "tablet" && (
                  <div className="w-[768px] max-w-full overflow-hidden rounded-md border border-[#E4DDD4] bg-white shadow-sm">
                    <div className="h-[660px] overflow-y-auto">{previewContent}</div>
                  </div>
                )}
                {previewMode === "desktop" && (
                  <div className="w-full overflow-hidden rounded-md border border-[#E4DDD4] bg-white shadow-sm">
                    <div className="h-[680px] overflow-y-auto">{previewContent}</div>
                  </div>
                )}
              </>
            )}
          </div>
        </Card>
      </div>

      {/* Fullscreen Preview Modal */}
      {isFullscreen && (
        <DesignerTemplatePreviewModal
          open={isFullscreen}
          onCancel={() => setIsFullscreen(false)}
          template={template}
          simulationData={template.defaultSimulationData}
          videoGreetingMode="disabled"
          onExportJson={handleExportJson}
          onExportZip={handleExportZip}
        />
      )}

      {/* Export Modal */}
      {isExportModalOpen && (
        <TemplateExportModal
          open={isExportModalOpen}
          onCancel={() => setIsExportModalOpen(false)}
          template={template}
        />
      )}

      {/* Re-upload Modal for Rejected Template */}
      {isReuploadModalOpen && (
        <TemplateImportWizardModal
          open={isReuploadModalOpen}
          onCancel={() => setIsReuploadModalOpen(false)}
          existingTemplates={templates}
          reuploadTemplate={template}
          onImportComplete={async (updated, mode, rawPayload) => {
            try {
              await reuploadRejectedTemplate(
                template.id,
                updated,
                mode === "submit",
                {
                  rawJsonFile: rawPayload?.rawJsonFile,
                  rawJsonText: rawPayload?.rawJsonText,
                  mode,
                }
              );
              setIsReuploadModalOpen(false);
              message.success(
                mode === "submit"
                  ? `Template "${updated.name}" diunggah ulang ke server dan diajukan ke Admin.`
                  : `Perbaikan "${updated.name}" disimpan sebagai Draft di server.`
              );
            } catch (err: unknown) {
              const msg =
                err instanceof Error
                  ? err.message
                  : "Gagal mengunggah ulang template ke server.";
              message.error(msg);
              throw err;
            }
          }}
        />
      )}

      {/* Reject Modal (Status: Ditolak + Feedback Penolakan) */}
      <Modal
        open={isRejectModalOpen}
        title="Tolak Template & Berikan Feedback"
        onCancel={() => setIsRejectModalOpen(false)}
        onOk={() => {
          simulateReviewAction(template.id, "reject", rejectFeedback);
          message.warning("Status diubah menjadi Ditolak dengan feedback tersimpan.");
          setIsRejectModalOpen(false);
          setRejectFeedback("");
        }}
        okText="Tolak Template"
        cancelText="Batal"
        okButtonProps={{ danger: true }}
      >
        <div className="space-y-2 py-1 text-xs">
          <p className="text-[#7A6C61] m-0">
            Status template akan berubah menjadi <strong>Ditolak</strong> dan feedback berikut menjadi acuan perbaikan Designer.
          </p>
          <Input.TextArea
            rows={3}
            value={rejectFeedback}
            onChange={(e) => setRejectFeedback(e.target.value)}
            placeholder="Masukkan feedback penolakan dari Admin..."
          />
        </div>
      </Modal>

      {/* Edit Metadata Modal (Identical Structure to Import Step 1, Tier 1/2/3 Rules) */}
      <Modal
        open={isEditModalOpen}
        width={680}
        title="Edit Metadata Template"
        onCancel={() => setIsEditModalOpen(false)}
        onOk={handleSaveMetadata}
        confirmLoading={savingMeta}
        okText="Simpan Perubahan"
        cancelText="Batal"
        okButtonProps={{
          className:
            "!bg-[#F5A638] !text-[#24140B] !font-semibold hover:!bg-[#E39422] !border-[#F5A638]",
        }}
      >
        {editMeta && (
          <div className="py-2">
            <TemplateMetadataFormFields
              value={editMeta}
              onChange={(patch) =>
                setEditMeta((prev) => (prev ? { ...prev, ...patch } : prev))
              }
              existingTemplates={templates}
              validated={editValidated}
            />
          </div>
        )}
      </Modal>
    </div>
  );
}
