"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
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
  Palette,
  Layers,
  Image as ImageIcon,
  Edit,
  Maximize2,
  Send,
  Sparkles,
  ShieldCheck,
  FileArchive,
  AlertTriangle,
  Info,
  XCircle,
  MoreHorizontal,
  RotateCcw,
  HardDrive,
  History,
  Sliders,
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
  Radio,
  Segmented,
  Select,
  Skeleton,
  Space,
  Tabs,
  Tag,
  Timeline,
  Typography,
} from "antd";
import type { MenuProps } from "antd";
import { InvitationRenderer } from "@/components/invitations/InvitationRenderer";
import { DesignerPageHeader } from "../../components/DesignerPageHeader";
import { DesignerInvitationFrame } from "../../components/DesignerInvitationFrame";
import { DesignerStatusTag } from "../../components/DesignerStatusTag";
import {
  useDesignerTemplates,
  bumpSemver,
} from "../../DesignerTemplatesContext";
import { getGlobalThemePreset } from "@/lib/theme-system";
import { exportTemplateToJSON } from "@/lib/designer-storage";
import {
  buildInviteUTemplatePackage,
  downloadPackageZip,
} from "@/lib/template-packager";
import {
  validateTemplateForSubmission,
} from "@/lib/validation-engine";
import { DesignerTemplatePreviewModal } from "@/components/designer/preview/DesignerTemplatePreviewModal";
import { UnifiedTemplatePreview } from "@/components/designer/preview/UnifiedTemplatePreview";
import {
  hasElementorRawHtml,
  buildElementorPreviewSrcDoc,
} from "@/components/designer/preview/preview-utils";
import { TemplateExportModal } from "@/components/designer/export/TemplateExportModal";

const { Text, Title } = Typography;

type DevicePreviewMode = "phone" | "mobile" | "tablet" | "desktop";

interface ReviewHistoryItem {
  date: string;
  title: string;
  actor: string;
  status: "approved" | "rejected" | "in_review" | "draft";
  note?: string;
}

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleString("id-ID", {
        dateStyle: "medium",
        timeStyle: "short",
      });
}

function normalizeStatus(status: string): string {
  const normalized = String(status || "").trim().toLowerCase();
  if (normalized === "pending_review" || normalized === "pending") {
    return "in_review";
  }
  if (normalized === "published" || normalized === "active") {
    return "approved";
  }
  if (
    normalized === "revision_needed" ||
    normalized === "revision" ||
    normalized === "revisi"
  ) {
    return "revision";
  }
  return normalized;
}

export default function TemplateInspectionPage() {
  const { message } = AntdApp.useApp();
  const params = useParams();
  const router = useRouter();
  const id = String(params?.id ?? "");

  const {
    isInitialized,
    getTemplate,
    saveTemplate,
    duplicateTemplate,
    deleteTemplate,
    submitForReview,
    simulateReviewAction,
    createRevisedVersion,
    saveVersionSnapshot,
    rollbackToVersion,
  } = useDesignerTemplates();

  const template = getTemplate(id);

  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  const [zoom, setZoom] = useState(100);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [thumbnailError, setThumbnailError] = useState(false);
  const [previewMode, setPreviewMode] = useState<DevicePreviewMode>("phone");

  // Preview Simulation State
  const [simulationData, setSimulationData] = useState<Record<string, string>>({});

  useEffect(() => {
    if (template?.defaultSimulationData) {
      setSimulationData(template.defaultSimulationData);
    }
  }, [template?.defaultSimulationData]);

  // MVP 3 & MVP 5 Modals & Workflow States
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isReviseModalOpen, setIsReviseModalOpen] = useState(false);
  const [reviseNote, setReviseNote] = useState("");
  const [reviseBump, setReviseBump] = useState<"patch" | "minor">("patch");
  const [isSimulateRevisionModalOpen, setIsSimulateRevisionModalOpen] = useState(false);
  const [simulateRevisionNote, setSimulateRevisionNote] = useState("");
  const [isSimulateRejectModalOpen, setIsSimulateRejectModalOpen] = useState(false);
  const [simulateRejectNote, setSimulateRejectNote] = useState("");

  // Edit Metadata Draft State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editName, setEditName] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [editTier, setEditTier] = useState<"basic" | "medium" | "pro">("basic");
  const [editPrimaryColor, setEditPrimaryColor] = useState("");
  const [editSecondaryColor, setEditSecondaryColor] = useState("");

  const handleOpenEditModal = () => {
    if (!template) return;
    setEditName(template.name);
    setEditDesc(template.description || "");
    setEditCategory(template.category_name || "Wedding");
    setEditTier((template.packageTier as any) || "basic");
    setEditPrimaryColor(template.primaryColor || "#3D2516");
    setEditSecondaryColor(template.secondaryColor || "#FFAD38");
    setIsEditModalOpen(true);
  };

  const handleSaveMetadata = () => {
    if (!template) return;
    saveTemplate({
      id: String(template.id),
      name: editName.trim() || template.name,
      slug: template.slug,
      description: editDesc.trim(),
      category_name: editCategory.trim() || template.category_name,
      packageTier: editTier,
      primaryColor: editPrimaryColor || template.primaryColor,
      secondaryColor: editSecondaryColor || template.secondaryColor,
    });
    message.success("Metadata template draft berhasil diperbarui!");
    setIsEditModalOpen(false);
  };

  const status = template ? normalizeStatus(template.status) : "draft";
  const isDraft = status === "draft";
  const isPending = status === "in_review";
  const isPublished = status === "approved";
  const isRejected = status === "rejected";
  const isRevision = status === "revision";

  const isLocked = isPending;
  const hasRejectionOrRevision = isRejected || isRevision || Boolean(template?.rejection_note);

  const handleSimulateApprove = () => {
    if (!template) return;
    simulateReviewAction(template.id, "approve");
    message.success(`Template "${template.name}" disetujui kurator (Simulasi Lokal).`);
  };

  const handleSimulateRequestRevision = () => {
    if (!template) return;
    simulateReviewAction(template.id, "request_revision", simulateRevisionNote);
    message.warning(`Catatan revisi dikirimkan ke desainer (Simulasi Lokal).`);
    setIsSimulateRevisionModalOpen(false);
    setSimulateRevisionNote("");
  };

  const handleSimulateReject = () => {
    if (!template) return;
    simulateReviewAction(template.id, "reject", simulateRejectNote);
    message.error(`Template ditolak dengan alasan tersimpan (Simulasi Lokal).`);
    setIsSimulateRejectModalOpen(false);
    setSimulateRejectNote("");
  };

  const handleCreateRevisedDraft = () => {
    if (!template) return;
    const nextVer = bumpSemver(template.version || "1.0.0", reviseBump);
    createRevisedVersion(template.id, reviseBump, reviseNote);
    message.success(`Draft revisi baru v${nextVer} berhasil dibuat!`);
    setIsReviseModalOpen(false);
    setReviseNote("");
  };

  const handleSaveSnapshot = () => {
    if (!template) return;
    saveVersionSnapshot(template.id, `Manual snapshot disimpan oleh desainer`);
    message.success(`Snapshot versi v${template.version || "1.0.0"} berhasil disimpan ke riwayat.`);
  };

  // Resolved Theme Data
  const themePreset = useMemo(() => {
    if (!template) return null;
    return getGlobalThemePreset(template.themeId);
  }, [template]);

  // Review History timeline
  const reviewHistory = useMemo<ReviewHistoryItem[]>(() => {
    if (!template) return [];
    const history: ReviewHistoryItem[] = [];

    history.push({
      date: formatDate(template.created_at),
      title: "Draft Template Diinisialisasi",
      actor: "Designer (Anda)",
      status: "draft",
      note: `Inisialisasi template versi ${template.version || "1.0"}.`,
    });

    if (isPending || isPublished || isRejected || isRevision) {
      history.push({
        date: formatDate(template.updated_at),
        title: "Template Diajukan untuk Review (Simulasi)",
        actor: "Designer (Anda)",
        status: "in_review",
        note: "Pengajuan kurasi desain template ke Admin.",
      });
    }

    if (isPublished) {
      history.push({
        date: formatDate(template.updated_at),
        title: "Disetujui untuk Publikasi",
        actor: "Admin Kurator InviteU",
        status: "approved",
        note: "Desain telah diverifikasi dan siap digunakan oleh Partner.",
      });
    } else if (hasRejectionOrRevision) {
      history.push({
        date: formatDate(template.updated_at),
        title: "Keputusan Kurasi: Perlu Revisi",
        actor: "Admin Kurator InviteU",
        status: "rejected",
        note:
          template.rejection_note ||
          "Periksa kembali keselarasan tipografi dan kontras teks pada foto latar belakang.",
      });
    }

    return history.reverse();
  }, [template, isPending, isPublished, isRejected, isRevision, hasRejectionOrRevision]);

  // Widget analysis
  const detectedWidgets = useMemo(() => {
    if (!template) return [];
    const items = [
      { name: "Cover & Hero", type: "cover", isAddon: false, description: "Section sampul utama dengan foto mempelai" },
      { name: "Event Details", type: "event_details", isAddon: false, description: "Waktu, tanggal, venue, dan peta lokasi acara" },
      { name: "Countdown Timer", type: "countdown", isAddon: false, description: "Hitung mundur menuju hari pelaksanaan akad & resepsi" },
      { name: "RSVP & Konfirmasi", type: "rsvp", isAddon: false, description: "Form konfirmasi kehadiran tamu undangan" },
      { name: "Amplop Digital", type: "digital_gift", isAddon: false, description: "Nomor rekening bank & dompet digital hadiah pernikahan" },
      { name: "Galeri Foto", type: "gallery", isAddon: false, description: "Koleksi foto pre-wedding dan momen kebersamaan" },
    ];
    return items;
  }, [template]);

  // Validation Engine Report
  const validationReport = useMemo(() => {
    if (!template) return null;
    return validateTemplateForSubmission(template);
  }, [template]);

  const isElementor = Boolean(template && hasElementorRawHtml(template));
  const elementorSrcDoc = useMemo(() => {
    if (!template || !isElementor) return "";
    return buildElementorPreviewSrcDoc(template);
  }, [template, isElementor]);

  if (!template) {
    if (!isInitialized) {
      return (
        <div className="space-y-4">
          <Card className="rounded-[10px] border-[#EAE5DF] bg-white shadow-xs p-6">
            <Skeleton active paragraph={{ rows: 4 }} />
          </Card>
        </div>
      );
    }
    return (
      <Card className="rounded-[10px] border-[#EAE5DF] bg-white shadow-xs py-12 text-center">
        <Empty description="Template tidak ditemukan pada penyimpanan lokal Anda.">
          <Link href="/designer/templates">
            <Button
              type="primary"
              icon={<ArrowLeft size={16} strokeWidth={1.8} />}
              className="!bg-[#FFAD38] !text-[#3D2516] !font-semibold hover:!bg-[#F5A623] !border-[#FFAD38] shadow-xs !rounded-lg"
            >
              Kembali ke Template Management
            </Button>
          </Link>
        </Empty>
      </Card>
    );
  }

  const handleDuplicate = () => {
    try {
      const duplicatedId = duplicateTemplate(template.id);
      if (duplicatedId) {
        message.success(`Template "${template.name}" berhasil diduplikasi ke status Draft.`);
        router.push(`/designer/templates/${duplicatedId}`);
      }
    } catch {
      message.error("Gagal menduplikasi template.");
    }
  };

  const handleExport = () => {
    try {
      exportTemplateToJSON(template);
      message.success(`Template "${template.name}" berhasil diekspor ke format JSON.`);
    } catch {
      message.error("Gagal mengekspor template.");
    }
  };

  const handleExportZip = async () => {
    try {
      const result = await buildInviteUTemplatePackage(template);
      downloadPackageZip(result);
      message.success(`Paket ZIP standar "${template.name}" berhasil diekspor.`);
    } catch (err: any) {
      message.error(`Gagal mengekspor paket ZIP: ${err?.message || "Error"}`);
    }
  };

  const handleSubmitForReview = () => {
    if (!validationReport || !validationReport.isEligibleForSubmission) {
      Modal.error({
        title: "Pengajuan Review Ditolak (Critical Errors Ditemukan)",
        width: 520,
        content: (
          <div className="space-y-3 mt-3">
            <p className="text-xs text-[#CB3025]">
              Template tidak dapat diajukan ke antrean kurator karena ditemukan{" "}
              <strong>{validationReport?.criticalErrors.length || 0} Critical Error</strong> yang memblokir kepatuhan standar InviteU:
            </p>
            <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
              {validationReport?.criticalErrors.map((err, idx) => (
                <div
                  key={idx}
                  className="rounded-lg border border-[#F8C8C4] bg-[#FFF8F7] p-2.5 text-xs text-[#CB3025]"
                >
                  <div className="font-semibold flex items-center gap-1.5">
                    <AlertCircle size={14} className="shrink-0 text-[#CB3025]" />
                    <span>{err.title}</span>
                  </div>
                  <div className="mt-1 text-[11px] text-[#422B1C]">{err.message}</div>
                  {err.actionHint && (
                    <div className="mt-1 text-[10px] text-[#99918A]">
                      <strong>Solusi:</strong> {err.actionHint}
                    </div>
                  )}
                </div>
              ))}
            </div>
            <p className="text-[11px] text-[#99918A] mb-0">
              Silakan perbaiki kesalahan di atas sebelum mengajukan template untuk review.
            </p>
          </div>
        ),
        okText: "Kembali & Perbaiki",
        okButtonProps: {
          className: "!bg-[#3D2516] !border-[#3D2516]",
        },
      });
      return;
    }

    const hasWarnings = validationReport.warnings.length > 0;

    Modal.confirm({
      title: "Submit for Review (Simulasi Lokal)?",
      width: 500,
      content: (
        <div className="space-y-2.5 mt-2">
          <p className="text-xs text-[#422B1C] leading-relaxed">
            Template &quot;<strong>{template.name}</strong>&quot; telah <strong>lolos validasi wajib</strong> InviteU (0 critical errors) dan siap diajukan ke kurator. Status akan beralih ke <strong>Pending Review</strong>.
          </p>
          {hasWarnings && (
            <div className="rounded-lg border border-[#FFE7BA] bg-[#FFFBE6] p-2.5 text-xs text-[#D46B08]">
              <div className="font-semibold flex items-center gap-1.5">
                <AlertTriangle size={14} />
                <span>Peringatan Kepatuhan Non-Kritis ({validationReport.warnings.length}):</span>
              </div>
              <p className="mt-1 text-[11px] text-[#595959] leading-relaxed mb-0">
                Terdapat catatan optimasi (seperti ukuran aset atau kontras). Pengajuan tetap dapat dilanjutkan.
              </p>
            </div>
          )}
        </div>
      ),
      okText: "Ajukan Review",
      cancelText: "Batal",
      okButtonProps: {
        className: "!bg-[#FFAD38] !text-[#3D2516] !font-semibold hover:!bg-[#F5A623] !border-[#FFAD38]",
      },
      onOk: () => {
        submitForReview(template.id);
        message.success("Template berhasil diajukan untuk review (Simulasi lokal).");
      },
    });
  };

  const handleDelete = () => {
    Modal.confirm({
      title: "Hapus Template?",
      content: `Apakah Anda yakin ingin menghapus "${template.name}"? Tindakan ini akan menghapusnya secara permanen dari penyimpanan lokal.`,
      okText: "Hapus Permanen",
      cancelText: "Batal",
      okButtonProps: { danger: true },
      onOk: () => {
        deleteTemplate(template.id);
        message.success("Template berhasil dihapus.");
        router.push("/designer/templates");
      },
    });
  };

  const previewContent = (
    <UnifiedTemplatePreview
      template={template}
      device={previewMode}
      simulationData={simulationData}
      photoOverrides={template?.photoOverrides}
      mapOverrides={template?.mapOverrides}
      videoGreetingMode="disabled"
      audioUrl={template?.audioUrl || template?.backgroundMusic?.url}
      className="min-h-full space-y-4 bg-white"
      emptyState={
        <div className="flex min-h-[420px] flex-col items-center justify-center px-6 text-center">
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description="Template ini belum memiliki konten section"
          />
        </div>
      }
    />
  );

  const moreMenuItems: MenuProps["items"] = [
    {
      key: "export-json",
      icon: <Download size={14} strokeWidth={1.8} />,
      label: "Ekspor JSON",
      onClick: () => setIsExportModalOpen(true),
    },
    {
      key: "export-zip",
      icon: <FileArchive size={14} strokeWidth={1.8} />,
      label: "Export ZIP",
      onClick: handleExportZip,
    },
    {
      key: "duplicate",
      icon: <Copy size={14} strokeWidth={1.8} />,
      label: "Duplikasi Template",
      onClick: handleDuplicate,
    },
  ];

  if (!isLocked) {
    moreMenuItems.push({ type: "divider" });
    moreMenuItems.push({
      key: "delete",
      danger: true,
      icon: <Trash2 size={14} strokeWidth={1.8} />,
      label: "Hapus Template",
      onClick: handleDelete,
    });
  }

  return (
    <div className="space-y-4">
      {/* Back button & Breadcrumb navigation */}
      <div>
        <Link
          href="/designer/templates"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#99918A] hover:text-[#422B1C] transition-colors group"
        >
          <ArrowLeft size={14} strokeWidth={2} className="group-hover:-translate-x-0.5 transition-transform" />
          <span>Kembali ke Template Management</span>
        </Link>
      </div>

      {/* 1. Header with Breadcrumb & Contextual Actions */}
      <DesignerPageHeader
        title={template.name}
        description="Detail spesifikasi template, kepatuhan validasi, dan pratinjau multi-device."
        actions={
          <Space wrap size={8} className="items-center">
            {mounted && (
              <Button
                type="primary"
                icon={<Sliders size={15} strokeWidth={1.8} />}
                onClick={() => router.push(`/designer/templates/${template.id}/content`)}
                className="!bg-[#3D2516] !text-[#FFAD38] !font-medium hover:!bg-[#4d3221] !border-[#3D2516] !rounded-lg"
              >
                Atur Konten &amp; Pratinjau
              </Button>
            )}
            {mounted && (isDraft || isRevision) && (
              <Button
                icon={<Edit size={15} strokeWidth={1.8} />}
                onClick={handleOpenEditModal}
                className="!rounded-lg border-[#FFAD38] text-[#3D2516] font-medium hover:!bg-[#FAF8F5]"
              >
                Edit Metadata Draft
              </Button>
            )}

            {mounted && (isPublished || hasRejectionOrRevision) && (
              <Button
                type="primary"
                icon={<RotateCcw size={15} strokeWidth={1.8} />}
                onClick={() => setIsReviseModalOpen(true)}
                className="!bg-[#3D2516] !text-white !font-semibold hover:!bg-[#5C3B24] !border-[#3D2516] !rounded-lg"
              >
                Buat Versi Revisi
              </Button>
            )}

            {mounted && (isDraft || isRejected || isRevision) && (
              <Button
                type="primary"
                icon={<Send size={15} strokeWidth={1.8} />}
                onClick={handleSubmitForReview}
                className="!bg-[#FFAD38] !text-[#3D2516] !font-semibold hover:!bg-[#F5A623] !border-[#FFAD38] !rounded-lg"
              >
                Submit Review (Simulasi)
              </Button>
            )}

            <Dropdown
              menu={{ items: moreMenuItems }}
              placement="bottomRight"
              trigger={["click"]}
            >
              <Button
                icon={<MoreHorizontal size={15} strokeWidth={1.8} />}
                className="!rounded-lg border-[#EAE5DF] text-[#422B1C] hover:!border-[#FFAD38]"
              >
                Aksi Lainnya
              </Button>
            </Dropdown>
          </Space>
        }
      />

      {/* 2. Status Banners */}
      {mounted && hasRejectionOrRevision && (
        <Card
          className="rounded-[10px] border-[#F8C8C4] bg-[#FFF8F7] shadow-xs"
          styles={{ body: { padding: "16px 20px" } }}
        >
          <div className="flex items-start gap-3">
            <AlertCircle size={22} strokeWidth={1.8} className="mt-0.5 text-[#CB3025] shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Text strong className="text-sm text-[#CB3025]">
                    Status: {isRevision ? "Memerlukan Tindakan / Revisi dari Desainer" : "Pengajuan Template Ditolak Kurator"}
                  </Text>
                  <Tag color="error" className="!rounded-[4px]">Catatan Evaluasi</Tag>
                </div>
                <Button
                  type="primary"
                  icon={<RotateCcw size={14} />}
                  onClick={() => setIsReviseModalOpen(true)}
                  className="!bg-[#CB3025] !border-[#CB3025] !text-white !font-semibold hover:!bg-[#A52219] !rounded-lg"
                >
                  Buat Versi Revisi Baru
                </Button>
              </div>
              <div className="rounded-lg border border-[#F8C8C4] bg-white p-3 text-xs text-[#CB3025]">
                <Text strong className="block text-[#CB3025]">
                  Catatan Evaluasi Kurator:
                </Text>
                <p className="mt-1 italic leading-relaxed mb-0">
                  &quot;{template.rejection_note || "Periksa kembali kontras tipografi terhadap gambar latar dan kelengkapan informasi acara."}&quot;
                </p>
              </div>
            </div>
          </div>
        </Card>
      )}

      {isPending && (
        <Card
          className="rounded-[10px] border-[#FFE7BA] bg-[#FFFDF9] shadow-xs"
          styles={{ body: { padding: "16px 20px" } }}
        >
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <Clock size={20} strokeWidth={1.8} className="text-[#D46B08] mt-0.5 shrink-0" />
                <div>
                  <div className="flex items-center gap-2">
                    <Text strong className="text-sm text-[#422B1C]">
                      Status: Template Dalam Antrean Review (Simulasi Lokal)
                    </Text>
                    <Tag color="orange" className="!rounded-[4px] font-bold text-[10px]">
                      Terkunci (Read-Only)
                    </Tag>
                  </div>
                  <p className="mt-1 text-xs text-[#6E655F] leading-relaxed mb-0">
                    Template ini sedang ditinjau dalam alur kurasi lokal. Untuk tujuan pengujian fungsionalitas dan siklus hidup template, Anda dapat mensimulasikan keputusan kurator di bawah ini:
                  </p>
                </div>
              </div>
            </div>

            <Divider className="!my-2 border-[#FFE7BA]" />

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3 rounded-lg border border-[#FFE7BA]">
              <div className="space-y-0.5">
                <span className="text-xs font-semibold text-[#422B1C] flex items-center gap-1.5">
                  <ShieldCheck size={14} className="text-[#258447]" />
                  Simulasikan Keputusan Kurator (Pengujian Lokal):
                </span>
                <span className="text-[11px] text-[#99918A]">
                  Uji transisi status dan catatan kurasi tanpa terhubung ke backend.
                </span>
              </div>

              <Space wrap size={8}>
                <Button
                  size="small"
                  type="primary"
                  icon={<CheckCircle2 size={13} />}
                  onClick={handleSimulateApprove}
                  className="!bg-[#258447] !border-[#258447] !font-medium"
                >
                  Setujui (Approve)
                </Button>
                <Button
                  size="small"
                  icon={<AlertCircle size={13} />}
                  onClick={() => setIsSimulateRevisionModalOpen(true)}
                  className="!border-[#D46B08] !text-[#D46B08] !font-medium"
                >
                  Minta Revisi
                </Button>
                <Button
                  size="small"
                  danger
                  icon={<XCircle size={13} />}
                  onClick={() => setIsSimulateRejectModalOpen(true)}
                  className="!font-medium"
                >
                  Tolak (Reject)
                </Button>
                <Button
                  size="small"
                  onClick={() => simulateReviewAction(template.id, "reset_draft")}
                >
                  Reset ke Draft
                </Button>
              </Space>
            </div>
          </div>
        </Card>
      )}

      {isPublished && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-[10px] bg-[#EAF5EE] border border-[#258447]/30 text-xs text-[#258447]">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 size={20} className="shrink-0" />
            <div>
              <span className="font-semibold text-sm block">Template Approved & Published</span>
              <span className="text-[11px] opacity-90">
                Template ini aktif di katalog resmi InviteU. Anda dapat membuat versi revisi baru kapan saja tanpa mengubah atau merusak data versi publikasi.
              </span>
            </div>
          </div>
          <Button
            type="primary"
            icon={<RotateCcw size={14} />}
            onClick={() => setIsReviseModalOpen(true)}
            className="!bg-[#258447] !border-[#258447] !text-white !font-semibold hover:!bg-[#1E6B39] !rounded-lg shrink-0"
          >
            Buat Versi Revisi Baru
          </Button>
        </div>
      )}

      {/* 3. Main Split View: Left (Specifications Tabs) vs Right (Live Multi-device Preview) */}
      <div className="grid gap-5 xl:grid-cols-[minmax(380px,1.2fr)_minmax(0,1.8fr)] items-start">
        {/* Left Column: Comprehensive Specifications */}
        <div className="space-y-4">
          <Card
            className="rounded-[10px] border-[#EAE5DF] bg-white shadow-xs"
            styles={{ body: { padding: 18 } }}
          >
            <Tabs
              defaultActiveKey="info"
              className="text-xs"
              items={[
                // Tab 1: Template Information & Thumbnail
                {
                  key: "info",
                  label: (
                    <span className="flex items-center gap-1.5 font-medium">
                      <FileText size={14} /> Info Template
                    </span>
                  ),
                  children: (
                    <div className="space-y-4 pt-1">
                      {/* Thumbnail */}
                      <div className="relative aspect-video w-full overflow-hidden rounded-[8px] border border-[#EAE5DF] bg-[#F7F6F4]">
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
                          <div className="flex h-full w-full items-center justify-center text-xs text-[#99918A]">
                            Thumbnail belum tersedia
                          </div>
                        )}
                        <div className="absolute top-2.5 right-2.5">
                          <DesignerStatusTag status={template.status} />
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between">
                          <Title level={5} className="!mb-0 !font-['Playfair_Display'] !text-[17px] !text-[#422B1C]">
                            {template.name}
                          </Title>
                          <Tag color="blue" className="font-mono !rounded-[4px] !mr-0">
                            v{template.version || "1.0"}
                          </Tag>
                        </div>
                        <p className="mt-1 text-xs text-[#99918A] leading-relaxed mb-0">
                          {template.description || "Tidak ada deskripsi tambahan."}
                        </p>
                      </div>

                      {/* Catatan Penolakan / Revisi Admin (jika ada) */}
                      {hasRejectionOrRevision && (
                        <div className="p-3 rounded-lg border border-[#F8C8C4] bg-[#FFF8F7] text-xs space-y-1">
                          <span className="font-semibold text-[#CB3025] flex items-center gap-1.5">
                            <AlertCircle size={14} /> Catatan Kurator / Admin:
                          </span>
                          <p className="text-[11px] text-[#422B1C] mb-0 leading-relaxed">
                            {template.rejection_note || "Periksa kembali keselarasan tipografi dan kontras teks pada foto latar belakang."}
                          </p>
                        </div>
                      )}

                      <Divider className="my-2" />

                      <Descriptions
                        column={1}
                        size="small"
                        styles={{ label: { width: "120px", color: "#99918A" } }}
                        items={[
                          {
                            key: "id",
                            label: "Template ID",
                            children: <code className="text-[11px]">#{template.id}</code>,
                          },
                          {
                            key: "slug",
                            label: "Slug",
                            children: <code className="text-[11px]">{template.slug}</code>,
                          },
                          {
                            key: "category",
                            label: "Kategori",
                            children: <span className="font-medium">{template.category_name}</span>,
                          },
                          {
                            key: "swatches",
                            label: "Palet Warna",
                            children: (
                              <div className="flex items-center gap-1.5">
                                {[
                                  template.primaryColor || "#3D2516",
                                  template.secondaryColor || "#FFAD38",
                                  (template.themeConfig as any)?.colorPalette?.accent || "#C5A880",
                                  (template.themeConfig as any)?.colorPalette?.background || "#FAF8F5",
                                ].map((color, i) => (
                                  <span
                                    key={i}
                                    className="inline-block h-3.5 w-3.5 rounded-full border border-black/15 shadow-2xs shrink-0"
                                    style={{ backgroundColor: color }}
                                    title={color}
                                  />
                                ))}
                                <span className="text-[10px] text-[#99918A] ml-1">
                                  ({template.primaryColor} / {template.secondaryColor})
                                </span>
                              </div>
                            ),
                          },
                          {
                            key: "tier",
                            label: "Package Tier",
                            children: (
                              <Tag color="gold" className="uppercase font-bold text-[10px] !rounded-[4px]">
                                {template.packageTier || "Basic"}
                              </Tag>
                            ),
                          },
                          {
                            key: "created",
                            label: "Dibuat",
                            children: formatDate(template.created_at),
                          },
                          {
                            key: "updated",
                            label: "Terakhir Diedit",
                            children: formatDate(template.updated_at),
                          },
                        ]}
                      />

                      {/* Snapshot Versi Ringkas */}
                      <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#FAF8F5] border border-[#EAE5DF] text-xs">
                        <div>
                          <span className="font-semibold text-[#422B1C] block">
                            Versi: v{template.version || "1.0.0"} ({template.status.toUpperCase()})
                          </span>
                          <span className="text-[10px] text-[#99918A]">
                            {template.versionHistory?.length || 1} snapshot versi tersimpan
                          </span>
                        </div>
                        <Button
                          size="small"
                          icon={<Sparkles size={12} />}
                          onClick={handleSaveSnapshot}
                          className="!rounded-md !text-xs shrink-0"
                        >
                          Simpan Snapshot
                        </Button>
                      </div>
                    </div>
                  ),
                },

                // Tab 2: Widget & Validasi
                {
                  key: "widgets-validation",
                  label: (
                    <span className="flex items-center gap-1.5 font-medium">
                      <ShieldCheck size={14} /> Widget & Validasi
                      {validationReport && validationReport.criticalErrors.length > 0 && (
                        <Tag color="error" className="!mr-0 !px-1 text-[10px] !rounded-full">
                          {validationReport.criticalErrors.length}
                        </Tag>
                      )}
                    </span>
                  ),
                  children: (
                    <div className="space-y-4 pt-1">
                      {/* Ringkasan Status Validasi */}
                      {validationReport?.isEligibleForSubmission ? (
                        <div className="flex items-center justify-between p-3 rounded-lg bg-white border border-[#EAE5DF] text-xs">
                          <div className="flex items-center gap-2.5">
                            <CheckCircle2 size={18} className="shrink-0 text-[#258447]" />
                            <div>
                              <span className="font-semibold block text-[#422B1C]">Lolos Validasi Standar InviteU</span>
                              <span className="text-[11px] text-[#7A6B63]">
                                0 Critical Errors · Template siap diajukan untuk kurasi.
                              </span>
                            </div>
                          </div>
                          <Tag color="success" className="!mr-0 text-[10px] !rounded-[4px] uppercase font-semibold">
                            Siap Diajukan
                          </Tag>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between p-3 rounded-lg bg-white border border-[#EAE5DF] text-xs">
                          <div className="flex items-center gap-2.5">
                            <XCircle size={18} className="shrink-0 text-[#CB3025]" />
                            <div>
                              <span className="font-semibold block text-[#422B1C]">
                                Ditemukan {validationReport?.criticalErrors.length || 0} Critical Error
                              </span>
                              <span className="text-[11px] text-[#7A6B63]">
                                Harap perbaiki sebelum mengajukan template untuk review kurator.
                              </span>
                            </div>
                          </div>
                          <Tag color="error" className="!mr-0 text-[10px] !rounded-[4px] uppercase font-semibold">
                            Perlu Perbaikan
                          </Tag>
                        </div>
                      )}

                      {/* Critical Errors List (jika ada) */}
                      {validationReport && validationReport.criticalErrors.length > 0 && (
                        <div className="space-y-2">
                          <span className="text-xs font-semibold text-[#CB3025] flex items-center gap-1.5">
                            <XCircle size={14} /> Critical Errors ({validationReport.criticalErrors.length})
                          </span>
                          <div className="space-y-2">
                            {validationReport.criticalErrors.map((err, idx) => (
                              <div
                                key={idx}
                                className="p-2.5 rounded-lg border border-[#EAE5DF] bg-white text-xs space-y-1"
                              >
                                <div className="flex items-center justify-between">
                                  <span className="font-semibold text-[#CB3025] flex items-center gap-1">
                                    <AlertCircle size={13} /> {err.title}
                                  </span>
                                  <Tag color="red" className="!mr-0 text-[10px] !rounded-[4px]">
                                    {err.code}
                                  </Tag>
                                </div>
                                <p className="text-[11px] text-[#422B1C] mb-0 leading-relaxed">
                                  {err.message}
                                </p>
                                {err.actionHint && (
                                  <div className="text-[10px] text-[#99918A]">
                                    <span className="font-semibold text-[#CB3025]">Solusi:</span> {err.actionHint}
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Peringatan Kepatuhan Non-Kritis (jika ada) */}
                      {validationReport && validationReport.warnings.length > 0 && (
                        <div className="p-2.5 rounded-lg border border-[#EAE5DF] bg-white text-xs space-y-1">
                          <span className="font-semibold text-[#D46B08] flex items-center gap-1.5">
                            <AlertTriangle size={13} /> {validationReport.warnings.length} Catatan Rekomendasi
                          </span>
                          <p className="text-[11px] text-[#7A6B63] mb-0 leading-relaxed">
                            {validationReport.warnings[0].message}
                          </p>
                        </div>
                      )}

                      <Divider className="my-2" />

                      {/* Daftar Widget Fungsional Terdeteksi */}
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-xs text-[#422B1C]">
                            Widget Fungsional Terdeteksi ({detectedWidgets.length})
                          </span>
                        </div>
                        <div className="space-y-2">
                          {detectedWidgets.map((wdg, i) => (
                            <div key={i} className="p-2.5 rounded-lg border border-[#EAE5DF] bg-white text-xs">
                              <div className="flex items-center justify-between">
                                <span className="font-semibold text-[#422B1C]">{wdg.name}</span>
                                <code className="text-[10px] text-[#7A6B63] bg-[#FAF8F5] px-1.5 py-0.5 rounded border border-[#EAE5DF] font-mono">
                                  {wdg.type}
                                </code>
                              </div>
                              <p className="mt-1 text-[11px] text-[#99918A] mb-0">{wdg.description}</p>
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

          {/* Data Portability & Backup Card */}
          <Card
            className="rounded-[10px] border-[#EAE5DF] bg-[#FAF8F5] shadow-xs"
            styles={{ body: { padding: "16px 20px" } }}
          >
            <div className="flex items-start gap-3">
              <HardDrive size={22} className="text-[#D46B08] shrink-0 mt-0.5" />
              <div className="space-y-2 flex-1">
                <div>
                  <span className="font-semibold text-xs text-[#422B1C] block">
                    Jaminan Portabilitas Data & Cadangan Lokal
                  </span>
                  <p className="text-[11px] text-[#6E655F] leading-relaxed mb-0">
                    Penyimpanan InviteU Designer Workspace berjalan sepenuhnya di peramban lokal (IndexedDB). Untuk memastikan aset dan riwayat Anda tidak hilang ketika cache dibersihkan, unduh paket arsip ZIP mandiri.
                  </p>
                </div>
                <Space>
                  <Button
                    size="small"
                    type="primary"
                    icon={<FileArchive size={13} />}
                    onClick={handleExportZip}
                    className="!bg-[#FFAD38] !text-[#3D2516] !font-medium hover:!bg-[#F5A623] !border-[#FFAD38]"
                  >
                    Unduh Arsip ZIP Backup
                  </Button>
                  <Button
                    size="small"
                    icon={<Download size={13} />}
                    onClick={() => setIsExportModalOpen(true)}
                  >
                    Format Lainnya...
                  </Button>
                </Space>
              </div>
            </div>
          </Card>
        </div>

        {/* Right Column: Multi-device Live Preview */}
        <Card
          title={
            <div className="flex flex-col gap-3 py-1 font-sans w-full">
              {/* Baris 1: Judul & Tombol Pratinjau Interaktif */}
              <div className="flex items-center justify-between gap-2 w-full">
                <div className="flex items-center gap-2">
                  <Smartphone size={18} strokeWidth={1.8} className="text-[#FFAD38]" />
                  <span className="font-['Playfair_Display'] text-[16px] font-semibold text-[#422B1C]">
                    Pratinjau Undangan
                  </span>
                </div>

                <Button
                  size="small"
                  type="primary"
                  icon={<Maximize2 size={13} strokeWidth={1.8} />}
                  onClick={() => setIsFullscreen(true)}
                  className="!bg-[#FFAD38] !text-[#3D2516] !font-medium hover:!bg-[#F5A623] !border-[#FFAD38]"
                >
                  Pratinjau Interaktif
                </Button>
              </div>

              {/* Baris 2: Switcher Viewport & Kontrol Zoom */}
              <div className="flex flex-wrap items-center justify-between gap-2 w-full pt-2 border-t border-[#EAE5DF]">
                <Segmented
                  value={previewMode}
                  onChange={(val) => setPreviewMode(val as DevicePreviewMode)}
                  options={[
                    {
                      value: "phone",
                      icon: <Smartphone size={14} strokeWidth={1.8} />,
                      label: "Phone Frame",
                    },
                    {
                      value: "mobile",
                      label: "Mobile (390px)",
                    },
                    {
                      value: "tablet",
                      icon: <Tablet size={14} strokeWidth={1.8} />,
                      label: "Tablet (768px)",
                    },
                    {
                      value: "desktop",
                      icon: <Monitor size={14} strokeWidth={1.8} />,
                      label: "Desktop",
                    },
                  ]}
                  className="bg-[#FAF8F5] border border-[#EAE5DF]"
                />

                {previewMode === "phone" ? (
                  <Space.Compact>
                    <Button onClick={() => setZoom((z) => Math.max(40, z - 10))}>-</Button>
                    <Button onClick={() => setZoom(100)} className="font-mono text-xs">{zoom}%</Button>
                    <Button onClick={() => setZoom((z) => Math.min(130, z + 10))}>+</Button>
                  </Space.Compact>
                ) : (
                  <div />
                )}
              </div>
            </div>
          }
          className="rounded-[10px] border-[#EAE5DF] bg-white shadow-xs"
          styles={{
            header: { padding: "14px 16px" },
            body: { padding: 16 },
          }}
        >
          <div className="flex min-h-[620px] items-start justify-center overflow-auto rounded-[10px] bg-[#F7F6F4] p-4">
            {previewMode === "phone" && (
              <DesignerInvitationFrame
                url={`inviteu.id/preview/${template.slug}`}
                title={template.name}
                zoom={zoom}
              >
                {previewContent}
              </DesignerInvitationFrame>
            )}

            {previewMode === "mobile" && (
              <div
                className="w-[390px] box-content max-w-full overflow-hidden rounded-[10px] border border-[#EAE5DF] bg-white shadow-md"
                style={{ width: "390px", boxSizing: "content-box" }}
              >
                <div className="border-b border-[#EAE5DF] bg-[#FFF8EE] px-3 py-1.5 text-center text-[11px] font-medium text-[#422B1C]">
                  Mobile Screen (390px) · inviteu.id/preview/{template.slug}
                </div>
                <div className="h-[700px] w-[390px] overflow-hidden">
                  {previewContent}
                </div>
              </div>
            )}

            {previewMode === "tablet" && (
              <div className="w-[768px] max-w-full overflow-hidden rounded-[10px] border border-[#EAE5DF] bg-white shadow-md">
                <div className="border-b border-[#EAE5DF] bg-[#FFF8EE] px-4 py-2 text-center text-xs font-medium text-[#422B1C]">
                  Tablet Viewport (768px) · inviteu.id/preview/{template.slug}
                </div>
                <div className="h-[720px] overflow-y-auto">
                  {previewContent}
                </div>
              </div>
            )}

            {previewMode === "desktop" && (
              <div className="w-full max-w-[1080px] overflow-hidden rounded-[10px] border border-[#EAE5DF] bg-white shadow-md">
                <div className="border-b border-[#EAE5DF] bg-[#FFF8EE] px-4 py-2 text-center text-xs font-medium text-[#422B1C]">
                  Desktop Viewport (100%) · inviteu.id/preview/{template.slug}
                </div>
                <div className="h-[760px] overflow-y-auto">
                  {previewContent}
                </div>
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* 4. Fullscreen Multi-Device Interactive Preview Modal */}
      <DesignerTemplatePreviewModal
        open={isFullscreen}
        onCancel={() => setIsFullscreen(false)}
        template={template}
        simulationData={simulationData}
        videoGreetingMode="disabled"
        onExportJson={handleExport}
        onExportZip={handleExportZip}
      />

      {/* 5. Template Export Modal (MVP 5 Standard Format & Guidance) */}
      <TemplateExportModal
        open={isExportModalOpen}
        onCancel={() => setIsExportModalOpen(false)}
        template={template}
      />

      {/* 6. Modal Buat Versi Revisi Baru */}
      <Modal
        open={isReviseModalOpen}
        title={
          <div className="flex items-center gap-2">
            <RotateCcw size={18} className="text-[#CB3025]" />
            <span className="font-['Playfair_Display'] text-[16px] font-semibold text-[#422B1C]">
              Buat Versi Revisi Baru — {template.name}
            </span>
          </div>
        }
        onCancel={() => setIsReviseModalOpen(false)}
        onOk={handleCreateRevisedDraft}
        okText="Buat Draft Revisi"
        cancelText="Batal"
        okButtonProps={{
          className: "!bg-[#FFAD38] !text-[#3D2516] !font-semibold hover:!bg-[#F5A623] !border-[#FFAD38]",
        }}
      >
        <div className="space-y-3 py-2 text-xs">
          <div className="rounded-lg border border-[#EAE5DF] bg-[#FAF8F5] p-3 space-y-1">
            <span className="font-semibold text-[#422B1C] block">
              Siklus Hidup Revisi Template:
            </span>
            <p className="text-[#6E655F] leading-relaxed mb-0">
              Sistem akan mengarsipkan snapshot versi aktif saat ini (v{template.version || "1.0.0"}) ke riwayat versi, kemudian menaikkan nomor versi dan mengembalikan status template ke <strong>Draft</strong> agar Anda dapat mengedit kembali.
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="font-semibold text-[#422B1C] block">
              Jenis Kenaikan Versi (SemVer):
            </label>
            <Radio.Group
              value={reviseBump}
              onChange={(e) => setReviseBump(e.target.value)}
              className="w-full flex flex-col gap-2"
            >
              <Radio value="patch">
                <span className="font-medium text-[#422B1C]">
                  Patch (v{bumpSemver(template.version || "1.0.0", "patch")})
                </span>
                <span className="text-[11px] text-[#99918A] block ml-6">
                  Perbaikan minor, penyesuaian kontras, atau koreksi aset.
                </span>
              </Radio>
              <Radio value="minor">
                <span className="font-medium text-[#422B1C]">
                  Minor (v{bumpSemver(template.version || "1.0.0", "minor")})
                </span>
                <span className="text-[11px] text-[#99918A] block ml-6">
                  Penambahan section baru, perubahan tema, atau perombakan layout.
                </span>
              </Radio>
            </Radio.Group>
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-[#422B1C] block">
              Catatan Perubahan / Rencana Revisi:
            </label>
            <Input.TextArea
              rows={3}
              value={reviseNote}
              onChange={(e) => setReviseNote(e.target.value)}
              placeholder="Contoh: Memperbaiki kontras font cover dan melengkapi informasi venue."
            />
          </div>
        </div>
      </Modal>

      {/* 8. Modal Simulasi Minta Revisi (Kurator) */}
      <Modal
        open={isSimulateRevisionModalOpen}
        title="Simulasi Kurator: Minta Revisi Desain"
        onCancel={() => setIsSimulateRevisionModalOpen(false)}
        onOk={handleSimulateRequestRevision}
        okText="Kirim Catatan Revisi"
        cancelText="Batal"
        okButtonProps={{ className: "!bg-[#D46B08] !border-[#D46B08]" }}
      >
        <div className="space-y-2 py-2 text-xs">
          <p className="text-[#6E655F]">
            Status template akan beralih ke <strong>Revision Required</strong> dan catatan revisi berikut akan ditampilkan kepada desainer:
          </p>
          <Input.TextArea
            rows={3}
            value={simulateRevisionNote}
            onChange={(e) => setSimulateRevisionNote(e.target.value)}
            placeholder="Masukkan catatan instruksi revisi untuk desainer..."
          />
        </div>
      </Modal>

      {/* 9. Modal Simulasi Tolak Template (Kurator) */}
      <Modal
        open={isSimulateRejectModalOpen}
        title="Simulasi Kurator: Tolak Template"
        onCancel={() => setIsSimulateRejectModalOpen(false)}
        onOk={handleSimulateReject}
        okText="Tolak Template"
        cancelText="Batal"
        okButtonProps={{ danger: true }}
      >
        <div className="space-y-2 py-2 text-xs">
          <p className="text-[#6E655F]">
            Status template akan beralih ke <strong>Rejected</strong>. Berikan alasan penolakan untuk arsip riwayat:
          </p>
          <Input.TextArea
            rows={3}
            value={simulateRejectNote}
            onChange={(e) => setSimulateRejectNote(e.target.value)}
            placeholder="Masukkan alasan penolakan template..."
          />
        </div>
      </Modal>

      {/* 10. Modal Edit Metadata Draft */}
      <Modal
        open={isEditModalOpen}
        title={
          <div className="flex items-center gap-2">
            <Edit size={18} className="text-[#FFAD38]" />
            <span className="font-['Playfair_Display'] text-[16px] font-semibold text-[#422B1C]">
              Edit Metadata Draft — {template.name}
            </span>
          </div>
        }
        onCancel={() => setIsEditModalOpen(false)}
        onOk={handleSaveMetadata}
        okText="Simpan Perubahan"
        cancelText="Batal"
        okButtonProps={{
          className: "!bg-[#FFAD38] !text-[#3D2516] !font-semibold hover:!bg-[#F5A623] !border-[#FFAD38]",
        }}
      >
        <div className="space-y-3 py-2 text-xs">
          <div>
            <label className="font-semibold text-[#422B1C] block mb-1">
              Nama Template <span className="text-red-500">*</span>
            </label>
            <Input
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              placeholder="Masukkan nama template..."
            />
          </div>

          <div>
            <label className="font-semibold text-[#422B1C] block mb-1">
              Deskripsi Template
            </label>
            <Input.TextArea
              rows={3}
              value={editDesc}
              onChange={(e) => setEditDesc(e.target.value)}
              placeholder="Deskripsi tema atau konsep template..."
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-semibold text-[#422B1C] block mb-1">
                Kategori / Jenis Undangan
              </label>
              <Input
                value={editCategory}
                onChange={(e) => setEditCategory(e.target.value)}
                placeholder="Contoh: Wedding, Birthday..."
              />
            </div>
            <div>
              <label className="font-semibold text-[#422B1C] block mb-1">
                Package Tier
              </label>
              <Select
                value={editTier}
                onChange={(val) => setEditTier(val)}
                className="w-full"
                options={[
                  { value: "basic", label: "Basic Tier" },
                  { value: "medium", label: "Medium Tier" },
                  { value: "pro", label: "Pro Tier" },
                ]}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-semibold text-[#422B1C] block mb-1">
                Warna Primer (Primary Hex)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={editPrimaryColor.startsWith("#") ? editPrimaryColor : "#3D2516"}
                  onChange={(e) => setEditPrimaryColor(e.target.value)}
                  className="h-8 w-10 p-0 border border-[#EAE5DF] rounded cursor-pointer"
                />
                <Input
                  value={editPrimaryColor}
                  onChange={(e) => setEditPrimaryColor(e.target.value)}
                  placeholder="#3D2516"
                  className="font-mono"
                />
              </div>
            </div>
            <div>
              <label className="font-semibold text-[#422B1C] block mb-1">
                Warna Sekunder (Secondary Hex)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={editSecondaryColor.startsWith("#") ? editSecondaryColor : "#FFAD38"}
                  onChange={(e) => setEditSecondaryColor(e.target.value)}
                  className="h-8 w-10 p-0 border border-[#EAE5DF] rounded cursor-pointer"
                />
                <Input
                  value={editSecondaryColor}
                  onChange={(e) => setEditSecondaryColor(e.target.value)}
                  placeholder="#FFAD38"
                  className="font-mono"
                />
              </div>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
