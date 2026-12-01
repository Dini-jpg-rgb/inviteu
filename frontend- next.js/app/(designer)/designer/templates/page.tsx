"use client";

import React, { useMemo, useState, useEffect, useCallback, Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useRouter, useSearchParams } from "next/navigation";
import {
  LayoutGrid,
  List as ListIcon,
  Upload,
  MoreVertical,
  Eye,
  Edit,
  Copy,
  Trash2,
  Send,
  Download,
  Search,
  Filter,
  RotateCcw,
  Smartphone,
  Tablet,
  Monitor,
  FileArchive,
} from "lucide-react";
import {
  App as AntdApp,
  Button,
  Card,
  Dropdown,
  Empty,
  Input,
  Modal,
  Pagination,
  Segmented,
  Select,
  Space,
  Table,
  Tag,
  Typography,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import type { MenuProps } from "antd";
import { DesignerPageHeader } from "../components/DesignerPageHeader";
import {
  LocalDesignerTemplate,
  useDesignerTemplates,
  bumpSemver,
} from "../DesignerTemplatesContext";
import { DesignerStatusTag } from "../components/DesignerStatusTag";
import {
  buildInviteUTemplatePackage,
  downloadPackageZip,
} from "@/lib/template-packager";
import { getAllGlobalThemePresets } from "@/lib/theme-system";
import { InviteUTemplateJSON } from "@/lib/template-json";
import {
  loadUIPreferences,
  saveUIPreferences,
  exportTemplateToJSON,
} from "@/lib/designer-storage";
import { InvitationRenderer } from "@/components/invitations/InvitationRenderer";

const TemplateImportWizardModal = dynamic(
  () =>
    import("./components/TemplateImportWizardModal").then(
      (mod) => mod.TemplateImportWizardModal
    ),
  { ssr: false }
);

const DesignerTemplatePreviewModal = dynamic(
  () =>
    import(
      "@/components/designer/preview/DesignerTemplatePreviewModal"
    ).then((mod) => mod.DesignerTemplatePreviewModal),
  { ssr: false }
);

const TemplateExportModal = dynamic(
  () =>
    import("@/components/designer/export/TemplateExportModal").then(
      (mod) => mod.TemplateExportModal
    ),
  { ssr: false }
);

const { Text, Title } = Typography;

const PAGE_SIZE = 9;

type StatusFilter =
  | "all"
  | "draft"
  | "in_review"
  | "approved"
  | "rejected"
  | "revision";
type TierFilter = "all" | "basic" | "medium" | "pro";
type SortOption =
  | "updated_desc"
  | "updated_asc"
  | "created_desc"
  | "created_asc"
  | "name_asc"
  | "name_desc";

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

function formatUpdatedAt(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
}

function getActionItems(
  template: LocalDesignerTemplate,
  callbacks: {
    onPreview: (template: LocalDesignerTemplate) => void;
    onDuplicate: (template: LocalDesignerTemplate) => void;
    onExport: (template: LocalDesignerTemplate) => void;
    onExportZip: (template: LocalDesignerTemplate) => void;
    onExportModal: (template: LocalDesignerTemplate) => void;
    onRevision: (template: LocalDesignerTemplate) => void;
    onRename: (template: LocalDesignerTemplate) => void;
    onSubmit: (template: LocalDesignerTemplate) => void;
    onDelete: (template: LocalDesignerTemplate) => void;
  }
): MenuProps["items"] {
  const status = normalizeStatus(template.status);
  const isDraft = status === "draft";
  const isRejected = status === "rejected";
  const isRevision = status === "revision";

  const canSubmit = isDraft || isRejected || isRevision;
  const canDelete = isDraft || isRejected || isRevision;

  return [
    {
      key: "detail",
      icon: <Eye size={15} strokeWidth={1.8} />,
      label: <Link href={`/designer/templates/${template.id}`}>Detail & Pratinjau</Link>,
    },
    {
      key: "quick-preview",
      icon: <Smartphone size={15} strokeWidth={1.8} />,
      label: "Pratinjau Cepat",
      onClick: () => callbacks.onPreview(template),
    },
    {
      key: "export-modal",
      icon: <Download size={15} strokeWidth={1.8} />,
      label: "Ekspor Template (Pilih Format)...",
      onClick: () => callbacks.onExportModal(template),
    },
    {
      key: "export-zip",
      icon: <FileArchive size={15} strokeWidth={1.8} />,
      label: "Export Paket ZIP (Backup)",
      onClick: () => callbacks.onExportZip(template),
    },
    ...(status === "approved" || isRevision || isRejected
      ? [
          {
            key: "create-revision",
            icon: <RotateCcw size={15} strokeWidth={1.8} />,
            label: `Buat Versi Revisi Baru (v${bumpSemver(template.version || "1.0.0", "patch")})`,
            onClick: () => callbacks.onRevision(template),
          },
        ]
      : []),
    {
      key: "duplicate",
      icon: <Copy size={15} strokeWidth={1.8} />,
      label: "Duplicate",
      onClick: () => callbacks.onDuplicate(template),
    },
    {
      key: "rename",
      icon: <Edit size={15} strokeWidth={1.8} />,
      label: "Ganti Nama",
      onClick: () => callbacks.onRename(template),
    },
    ...(canSubmit
      ? [
          {
            key: "submit",
            icon: <Send size={15} strokeWidth={1.8} />,
            label: "Submit for Review (Simulasi)",
            onClick: () => callbacks.onSubmit(template),
          },
        ]
      : []),
    ...(canDelete
      ? [
          { type: "divider" as const },
          {
            key: "delete",
            icon: <Trash2 size={15} strokeWidth={1.8} />,
            danger: true,
            label: "Delete",
            onClick: () => callbacks.onDelete(template),
          },
        ]
      : []),
  ];
}

const TemplateCard = React.memo(function TemplateCard({
  template,
  preloadThumbnail,
  onPreview,
  onDuplicate,
  onExport,
  onExportZip,
  onExportModal,
  onRevision,
  onRename,
  onDelete,
  onSubmit,
}: {
  template: LocalDesignerTemplate;
  preloadThumbnail: boolean;
  onPreview: (template: LocalDesignerTemplate) => void;
  onDuplicate: (template: LocalDesignerTemplate) => void;
  onExport: (template: LocalDesignerTemplate) => void;
  onExportZip: (template: LocalDesignerTemplate) => void;
  onExportModal: (template: LocalDesignerTemplate) => void;
  onRevision: (template: LocalDesignerTemplate) => void;
  onRename: (template: LocalDesignerTemplate) => void;
  onDelete: (template: LocalDesignerTemplate) => void;
  onSubmit: (template: LocalDesignerTemplate) => void;
}) {
  const [thumbnailError, setThumbnailError] = useState(false);
  const actionItems = getActionItems(template, {
    onPreview,
    onDuplicate,
    onExport,
    onExportZip,
    onExportModal,
    onRevision,
    onRename,
    onSubmit,
    onDelete,
  });

  const tier = (template.packageTier || "basic").toLowerCase();

  const status = normalizeStatus(template.status);
  const swatches = useMemo(() => {
    const rawPalette = (template.themeConfig as any)?.colorPalette || {};
    return [
      template.primaryColor || rawPalette.primary || "#3D2516",
      template.secondaryColor || rawPalette.secondary || "#FFAD38",
      rawPalette.accent || "#C5A880",
      rawPalette.background || "#FAF8F5",
    ];
  }, [template.primaryColor, template.secondaryColor, template.themeConfig]);

  return (
    <Card
      hoverable
      className="h-full flex flex-col justify-between overflow-hidden rounded-[10px] border-[#EAE5DF] bg-white transition-all hover:border-[#FFAD38] shadow-xs hover:shadow-md"
      styles={{ body: { padding: 16 } }}
      cover={
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F7F6F4] border-b border-[#EAE5DF]">
          <Link
            href={`/designer/templates/${template.id}`}
            aria-label={`Detail ${template.name}`}
            className="block h-full w-full"
          >
            {template.thumbnail && !thumbnailError ? (
              <Image
                src={template.thumbnail}
                alt={`Thumbnail ${template.name}`}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1200px) 50vw, 33vw"
                loading={preloadThumbnail ? "eager" : "lazy"}
                className="object-cover"
                unoptimized
                onError={() => setThumbnailError(true)}
              />
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-[#99918A] bg-[#F7F6F4]">
                Thumbnail belum tersedia
              </div>
            )}
          </Link>
          <div className="absolute left-2.5 top-2.5 z-10 pointer-events-none">
            <Tag
              color={tier === "pro" ? "gold" : tier === "medium" ? "cyan" : "default"}
              className="!mr-0 !font-bold shadow-xs uppercase !text-[10px] !rounded-[4px]"
            >
              {tier}
            </Tag>
          </div>
          <div className="absolute right-2.5 top-2.5 z-10 pointer-events-none">
            <DesignerStatusTag status={template.status} />
          </div>
        </div>
      }
    >
      <div>
        <div className="mb-2 flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <Link href={`/designer/templates/${template.id}`}>
              <Title
                level={5}
                className="!mb-0.5 !truncate !font-['Playfair_Display'] !text-[16px] !font-semibold !text-[#422B1C] hover:!text-[#FFAD38]"
              >
                {template.name}
              </Title>
            </Link>
            <div className="flex items-center gap-1.5 flex-wrap mt-0.5">
              <Text className="truncate text-xs text-[#99918A]">
                {template.category_name}
              </Text>
              <span className="text-stone-300">·</span>
              <Tag color="orange" className="!mr-0 !text-[10px] !px-1.5 !py-0 !rounded-[4px]">
                {template.themeId
                  ? template.themeId.replace(/^theme-/, "")
                  : template.style || "Minimalist"}
              </Tag>
              <Tag color="default" className="!mr-0 !font-mono !text-[10px] !px-1.5 !py-0 !rounded-[4px]">
                v{template.version || "1.0.0"}
              </Tag>
            </div>

            {/* Color Swatches (Hasil Ekstraksi Otomatis) */}
            <div className="mt-2.5 flex items-center justify-between text-xs">
              <span className="text-[11px] text-[#99918A]">Warna Tema:</span>
              <div className="flex items-center -space-x-1" title="Palet Warna Ekstraksi Otomatis">
                {swatches.map((color, i) => (
                  <span
                    key={i}
                    className="inline-block h-3.5 w-3.5 rounded-full border border-white shadow-2xs shrink-0"
                    style={{ backgroundColor: color }}
                    title={color}
                  />
                ))}
              </div>
            </div>
          </div>
          <Dropdown menu={{ items: actionItems }} trigger={["click"]}>
            <Button
              type="text"
              icon={<MoreVertical size={16} strokeWidth={1.8} />}
              size="small"
              className="text-[#422B1C] hover:text-[#FFAD38]"
              aria-label={`Aksi untuk ${template.name}`}
            />
          </Dropdown>
        </div>
      </div>

      {/* Tombol Aksi Sesuai Status Template (Edit Draft, Preview, Submit, Create Revision) */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-1.5 border-t border-[#EAE5DF] pt-2.5 text-xs">
        <Text suppressHydrationWarning className="truncate text-[11px] text-[#99918A]">
          {formatUpdatedAt(template.updated_at)}
        </Text>
        <Space size={4} wrap>
          {status === "draft" && (
            <>
              <Link href={`/designer/templates/${template.id}`}>
                <Button
                  size="small"
                  icon={<Edit size={12} />}
                  className="!rounded-lg text-xs border-[#EAE5DF] text-[#422B1C] hover:!border-[#FFAD38]"
                >
                  Edit Draft
                </Button>
              </Link>
              <Button
                size="small"
                icon={<Smartphone size={12} />}
                onClick={() => onPreview(template)}
                className="!rounded-lg text-xs"
              >
                Preview
              </Button>
              <Button
                size="small"
                type="primary"
                icon={<Send size={12} />}
                onClick={() => onSubmit(template)}
                className="!rounded-lg text-xs !bg-[#FFAD38] !text-[#3D2516] !font-semibold hover:!bg-[#F5A623] !border-[#FFAD38]"
              >
                Submit
              </Button>
            </>
          )}

          {status === "approved" && (
            <>
              <Button
                size="small"
                icon={<Smartphone size={12} />}
                onClick={() => onPreview(template)}
                className="!rounded-lg text-xs"
              >
                Preview
              </Button>
              <Button
                size="small"
                icon={<RotateCcw size={12} />}
                onClick={() => onRevision(template)}
                className="!rounded-lg text-xs border-[#FFAD38] text-[#3D2516] font-medium hover:!bg-[#FAF8F5]"
              >
                Create Revision
              </Button>
              <Link href={`/designer/templates/${template.id}`}>
                <Button
                  size="small"
                  type="primary"
                  className="!rounded-lg text-xs !bg-[#FFAD38] !text-[#3D2516] !font-semibold hover:!bg-[#F5A623] !border-[#FFAD38]"
                >
                  Detail
                </Button>
              </Link>
            </>
          )}

          {(status === "rejected" || status === "revision") && (
            <>
              <Button
                size="small"
                icon={<Smartphone size={12} />}
                onClick={() => onPreview(template)}
                className="!rounded-lg text-xs"
              >
                Preview
              </Button>
              <Button
                size="small"
                danger
                icon={<RotateCcw size={12} />}
                onClick={() => onRevision(template)}
                className="!rounded-lg text-xs font-medium"
              >
                Create Revision
              </Button>
              <Button
                size="small"
                type="primary"
                icon={<Send size={12} />}
                onClick={() => onSubmit(template)}
                className="!rounded-lg text-xs !bg-[#FFAD38] !text-[#3D2516] !font-semibold hover:!bg-[#F5A623] !border-[#FFAD38]"
              >
                Submit
              </Button>
            </>
          )}

          {status === "in_review" && (
            <>
              <Button
                size="small"
                icon={<Smartphone size={12} />}
                onClick={() => onPreview(template)}
                className="!rounded-lg text-xs"
              >
                Preview
              </Button>
              <Link href={`/designer/templates/${template.id}`}>
                <Button
                  size="small"
                  type="primary"
                  className="!rounded-lg text-xs !bg-[#FFAD38] !text-[#3D2516] !font-semibold hover:!bg-[#F5A623] !border-[#FFAD38]"
                >
                  Detail
                </Button>
              </Link>
            </>
          )}
        </Space>
      </div>
    </Card>
  );
});

function TemplatesPageContent() {
  const { message } = AntdApp.useApp();
  const router = useRouter();
  const searchParams = useSearchParams();

  const {
    templates,
    duplicateTemplate,
    renameTemplate,
    deleteTemplate,
    submitForReview,
    createRevisedVersion,
    importTemplate,
  } = useDesignerTemplates();

  // Load preferences from local storage
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [search, setSearch] = useState("");
  const initialStatus = (searchParams.get("status") as StatusFilter) || "all";
  const [statusFilter, setStatusFilter] = useState<StatusFilter>(initialStatus);
  const [tierFilter, setTierFilter] = useState<TierFilter>("all");
  const [themeFilter, setThemeFilter] = useState<string>("all");
  const [sortOption, setSortOption] = useState<SortOption>("updated_desc");
  const [page, setPage] = useState(1);

  // Sync preference on initial load
  useEffect(() => {
    const prefs = loadUIPreferences();
    if (prefs.viewMode) setViewMode(prefs.viewMode);
    if (prefs.sortOption) setSortOption(prefs.sortOption as SortOption);
  }, []);

  // Update URL param sync
  useEffect(() => {
    const statusParam = searchParams.get("status") as StatusFilter;
    if (
      statusParam &&
      ["all", "draft", "in_review", "approved", "rejected", "revision"].includes(
        statusParam
      )
    ) {
      setStatusFilter(statusParam);
      setPage(1);
    }

    if (searchParams.get("action") === "import") {
      setIsImportModalOpen(true);
    }
  }, [searchParams]);

  // Save UI preferences on change
  const handleViewModeChange = (mode: "grid" | "list") => {
    setViewMode(mode);
    saveUIPreferences({ viewMode: mode });
  };

  const handleSortChange = (opt: SortOption) => {
    setSortOption(opt);
    saveUIPreferences({ sortOption: opt });
  };

  // Modals state
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [exportModalTemplate, setExportModalTemplate] = useState<LocalDesignerTemplate | null>(null);
  const [previewTarget, setPreviewTarget] = useState<LocalDesignerTemplate | null>(null);
  const [previewDevice, setPreviewDevice] = useState<"phone" | "tablet" | "desktop">("phone");
  const [renameTarget, setRenameTarget] = useState<LocalDesignerTemplate | null>(null);
  const [renameInput, setRenameInput] = useState("");

  const handleRevision = useCallback((tmpl: LocalDesignerTemplate) => {
    Modal.confirm({
      title: `Buat Versi Revisi Baru untuk "${tmpl.name}"?`,
      content: `Template berstatus ${tmpl.status}. Sistem akan mengarsipkan versi aktif (v${tmpl.version || "1.0.0"}) ke riwayat dan membuat draft revisi baru dengan nomor versi dinaikkan (v${bumpSemver(tmpl.version || "1.0.0", "patch")}).`,
      okText: "Buat Draft Revisi",
      cancelText: "Batal",
      okButtonProps: {
        className: "!bg-[#FFAD38] !text-[#3D2516] !font-semibold hover:!bg-[#F5A623] !border-[#FFAD38]",
      },
      onOk: () => {
        createRevisedVersion(tmpl.id, "patch");
        message.success(`Draft revisi baru untuk "${tmpl.name}" berhasil dibuat.`);
        router.push(`/designer/templates/${tmpl.id}`);
      },
    });
  }, [createRevisedVersion, message, router]);

  // Kategori unik untuk dropdown filter
  const categories = useMemo(
    () => [...new Set(templates.map((t) => t.category_name))],
    [templates]
  );
  const [categoryFilter, setCategoryFilter] = useState("all");

  const globalThemes = getAllGlobalThemePresets();

  // Status counts for top tabs
  const statusCounts = useMemo(() => {
    return {
      all: templates.length,
      draft: templates.filter((t) => normalizeStatus(t.status) === "draft").length,
      in_review: templates.filter((t) => normalizeStatus(t.status) === "in_review").length,
      revision: templates.filter(
        (t) =>
          normalizeStatus(t.status) === "revision" ||
          (normalizeStatus(t.status) === "rejected" && Boolean(t.rejection_note))
      ).length,
      approved: templates.filter((t) => normalizeStatus(t.status) === "approved").length,
      rejected: templates.filter((t) => normalizeStatus(t.status) === "rejected").length,
    };
  }, [templates]);

  // Filtering & Sorting
  const filteredTemplates = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filtered = templates.filter((template) => {
      const matchesSearch =
        template.name.toLowerCase().includes(query) ||
        template.slug.toLowerCase().includes(query);

      const status = normalizeStatus(template.status);
      let matchesStatus = true;
      if (statusFilter === "draft") matchesStatus = status === "draft";
      else if (statusFilter === "in_review") matchesStatus = status === "in_review";
      else if (statusFilter === "approved") matchesStatus = status === "approved";
      else if (statusFilter === "rejected") matchesStatus = status === "rejected";
      else if (statusFilter === "revision") {
        matchesStatus =
          status === "revision" ||
          (status === "rejected" && Boolean(template.rejection_note));
      }

      const matchesCategory =
        categoryFilter === "all" || template.category_name === categoryFilter;

      const templateTier = (template.packageTier || "basic").toLowerCase();
      const matchesTier = tierFilter === "all" || templateTier === tierFilter;

      const templateTheme = template.themeId || template.themeCategory || template.style;
      const matchesTheme = themeFilter === "all" || templateTheme === themeFilter;

      return matchesSearch && matchesStatus && matchesCategory && matchesTier && matchesTheme;
    });

    return filtered.sort((a, b) => {
      switch (sortOption) {
        case "updated_desc":
          return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
        case "updated_asc":
          return new Date(a.updated_at).getTime() - new Date(b.updated_at).getTime();
        case "created_desc":
          return (
            new Date(b.created_at || b.updated_at).getTime() -
            new Date(a.created_at || a.updated_at).getTime()
          );
        case "created_asc":
          return (
            new Date(a.created_at || a.updated_at).getTime() -
            new Date(b.created_at || b.updated_at).getTime()
          );
        case "name_asc":
          return a.name.localeCompare(b.name);
        case "name_desc":
          return b.name.localeCompare(a.name);
        default:
          return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
      }
    });
  }, [templates, search, statusFilter, categoryFilter, tierFilter, themeFilter, sortOption]);

  // Actions handlers
  const handleDuplicate = useCallback((template: LocalDesignerTemplate) => {
    try {
      const newId = duplicateTemplate(template.id);
      if (newId) {
        message.success(`Template "${template.name}" berhasil diduplikasi ke status Draft.`);
      } else {
        message.error("Gagal menduplikasi template: Template sumber tidak ditemukan.");
      }
    } catch {
      message.error("Gagal menduplikasi template.");
    }
  }, [duplicateTemplate, message]);

  const handleExport = useCallback((template: LocalDesignerTemplate) => {
    try {
      exportTemplateToJSON(template);
      message.success(`Template "${template.name}" berhasil diekspor ke format JSON.`);
    } catch {
      message.error("Gagal mengekspor template ke format JSON.");
    }
  }, [message]);

  const handleExportZip = useCallback(async (template: LocalDesignerTemplate) => {
    try {
      const result = await buildInviteUTemplatePackage(template);
      downloadPackageZip(result);
      message.success(`Paket ZIP standar "${template.name}" berhasil diekspor.`);
    } catch (err: any) {
      message.error(`Gagal mengekspor paket ZIP: ${err?.message || "Error"}`);
    }
  }, [message]);

  const handleOpenRename = useCallback((template: LocalDesignerTemplate) => {
    setRenameTarget(template);
    setRenameInput(template.name);
  }, []);

  const handleConfirmRename = useCallback(() => {
    if (!renameTarget) return;
    const trimmed = renameInput.trim();
    if (!trimmed) {
      message.error("Nama template tidak boleh kosong.");
      return;
    }
    renameTemplate(renameTarget.id, trimmed);
    message.success(`Nama template berhasil diubah menjadi "${trimmed}".`);
    setRenameTarget(null);
  }, [renameTarget, renameInput, renameTemplate, message]);

  const handleDelete = useCallback((template: LocalDesignerTemplate) => {
    Modal.confirm({
      title: "Hapus Template?",
      content: `Apakah Anda yakin ingin menghapus "${template.name}"? Tindakan ini tidak dapat dibatalkan dan akan menghapus template dari penyimpanan lokal Anda.`,
      okText: "Hapus Permanen",
      cancelText: "Batal",
      okButtonProps: { danger: true },
      onOk: () => {
        try {
          deleteTemplate(template.id);
          message.success("Template berhasil dihapus.");
        } catch {
          message.error("Gagal menghapus template.");
        }
      },
    });
  }, [deleteTemplate, message]);

  const handleSubmit = useCallback((template: LocalDesignerTemplate) => {
    Modal.confirm({
      title: "Submit for Review (Simulasi)?",
      content: `Template "${template.name}" akan diajukan ke antrean kurator admin. Status template akan beralih menjadi Pending Review secara lokal.`,
      okText: "Ajukan Review",
      cancelText: "Batal",
      onOk: () => {
        submitForReview(template.id);
        message.success("Template berhasil diajukan untuk review (Simulasi lokal).");
      },
    });
  }, [submitForReview, message]);

  const resetFilters = () => {
    setSearch("");
    setStatusFilter("all");
    setCategoryFilter("all");
    setTierFilter("all");
    setThemeFilter("all");
    setPage(1);
  };

  // Pagination slice
  const totalPages = Math.max(1, Math.ceil(filteredTemplates.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginatedTemplates = filteredTemplates.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  // Table Columns for List View
  const listColumns: ColumnsType<LocalDesignerTemplate> = [
    {
      title: "Template",
      key: "template",
      render: (_, template) => (
        <div className="flex items-center gap-3">
          <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-md border border-[#EAE5DF] bg-[#F7F6F4]">
            {template.thumbnail ? (
              <Image
                src={template.thumbnail}
                alt={template.name}
                fill
                className="object-cover"
                unoptimized
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-[10px] text-[#99918A]">
                IU
              </div>
            )}
          </div>
          <div className="min-w-0">
            <Link
              href={`/designer/templates/${template.id}`}
              className="block truncate font-semibold text-[#422B1C] hover:!text-[#FFAD38]"
            >
              {template.name}
            </Link>
            <div className="flex items-center gap-1.5 text-xs text-[#99918A]">
              <span>{template.category_name}</span>
              <span>·</span>
              <Tag color="orange" className="!mr-0 !text-[10px] !px-1.5 !py-0">
                {template.themeId
                  ? template.themeId.replace(/^theme-/, "")
                  : template.style || "Minimalist"}
              </Tag>
            </div>
          </div>
        </div>
      ),
    },
    {
      title: "Warna Tema",
      key: "swatches",
      width: 120,
      render: (_, template) => {
        const rawPalette = (template.themeConfig as any)?.colorPalette || {};
        const colors = [
          template.primaryColor || rawPalette.primary || "#3D2516",
          template.secondaryColor || rawPalette.secondary || "#FFAD38",
          rawPalette.accent || "#C5A880",
          rawPalette.background || "#FAF8F5",
        ];
        return (
          <div className="flex items-center -space-x-1" title="Palet Warna Ekstraksi Otomatis">
            {colors.map((color, i) => (
              <span
                key={i}
                className="inline-block h-3.5 w-3.5 rounded-full border border-white shadow-2xs shrink-0"
                style={{ backgroundColor: color }}
                title={color}
              />
            ))}
          </div>
        );
      },
    },
    {
      title: "Versi",
      dataIndex: "version",
      key: "version",
      width: 85,
      render: (ver: string) => (
        <Tag color="default" className="!font-mono !text-[10px] !rounded-[4px]">
          v{ver || "1.0.0"}
        </Tag>
      ),
    },
    {
      title: "Tier",
      dataIndex: "packageTier",
      key: "tier",
      width: 90,
      render: (tier: string) => {
        const val = (tier || "basic").toLowerCase();
        return (
          <Tag
            color={val === "pro" ? "gold" : val === "medium" ? "cyan" : "default"}
            className="!font-bold uppercase !text-[10px] !rounded-[4px]"
          >
            {val}
          </Tag>
        );
      },
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      width: 140,
      render: (status: string) => <DesignerStatusTag status={status} />,
    },
    {
      title: "Terakhir Diedit",
      dataIndex: "updated_at",
      key: "updated_at",
      width: 160,
      responsive: ["md"],
      render: (dateStr: string) => (
        <Text suppressHydrationWarning className="text-xs text-[#99918A]">{formatUpdatedAt(dateStr)}</Text>
      ),
    },
    {
      title: "Aksi",
      key: "actions",
      align: "right",
      width: 270,
      render: (_, template) => {
        const status = normalizeStatus(template.status);
        const actionItems = getActionItems(template, {
          onPreview: setPreviewTarget,
          onDuplicate: handleDuplicate,
          onExport: handleExport,
          onExportZip: handleExportZip,
          onExportModal: setExportModalTemplate,
          onRevision: handleRevision,
          onRename: handleOpenRename,
          onSubmit: handleSubmit,
          onDelete: handleDelete,
        });

        return (
          <Space size={4} wrap className="justify-end">
            {status === "draft" && (
              <>
                <Link href={`/designer/templates/${template.id}`}>
                  <Button size="small" icon={<Edit size={12} />}>
                    Edit Draft
                  </Button>
                </Link>
                <Button
                  size="small"
                  icon={<Smartphone size={12} />}
                  onClick={() => setPreviewTarget(template)}
                >
                  Preview
                </Button>
                <Button
                  size="small"
                  type="primary"
                  icon={<Send size={12} />}
                  onClick={() => handleSubmit(template)}
                  className="!bg-[#FFAD38] !text-[#3D2516] !font-semibold"
                >
                  Submit
                </Button>
              </>
            )}

            {status === "approved" && (
              <>
                <Button
                  size="small"
                  icon={<Smartphone size={12} />}
                  onClick={() => setPreviewTarget(template)}
                >
                  Preview
                </Button>
                <Button
                  size="small"
                  icon={<RotateCcw size={12} />}
                  onClick={() => handleRevision(template)}
                  className="border-[#FFAD38] text-[#3D2516] font-medium"
                >
                  Create Revision
                </Button>
                <Link href={`/designer/templates/${template.id}`}>
                  <Button
                    size="small"
                    type="primary"
                    className="!bg-[#FFAD38] !text-[#3D2516] !font-semibold"
                  >
                    Detail
                  </Button>
                </Link>
              </>
            )}

            {(status === "rejected" || status === "revision") && (
              <>
                <Button
                  size="small"
                  icon={<Smartphone size={12} />}
                  onClick={() => setPreviewTarget(template)}
                >
                  Preview
                </Button>
                <Button
                  size="small"
                  danger
                  icon={<RotateCcw size={12} />}
                  onClick={() => handleRevision(template)}
                >
                  Create Revision
                </Button>
                <Button
                  size="small"
                  type="primary"
                  icon={<Send size={12} />}
                  onClick={() => handleSubmit(template)}
                  className="!bg-[#FFAD38] !text-[#3D2516] !font-semibold"
                >
                  Submit
                </Button>
              </>
            )}

            {status === "in_review" && (
              <>
                <Button
                  size="small"
                  icon={<Smartphone size={12} />}
                  onClick={() => setPreviewTarget(template)}
                >
                  Preview
                </Button>
                <Link href={`/designer/templates/${template.id}`}>
                  <Button
                    size="small"
                    type="primary"
                    className="!bg-[#FFAD38] !text-[#3D2516] !font-semibold"
                  >
                    Detail
                  </Button>
                </Link>
              </>
            )}

            <Dropdown menu={{ items: actionItems }} trigger={["click"]}>
              <Button
                size="small"
                icon={<MoreVertical size={16} strokeWidth={1.8} />}
                className="border-transparent hover:border-[#EAE5DF]"
              />
            </Dropdown>
          </Space>
        );
      },
    },
  ];

  return (
    <div className="space-y-4">
      {/* 1. Header & Actions */}
      <DesignerPageHeader
        title="Template Management"
        description="Pusat inventaris dan tata kelola template undangan digital: validasi, pratinjau multi-device, ekspor, dan kurasi."
        actions={
          <Button
            type="primary"
            icon={<Upload size={16} strokeWidth={2.0} />}
            onClick={() => setIsImportModalOpen(true)}
            className="!bg-[#FFAD38] !text-[#3D2516] !font-semibold hover:!bg-[#F5A623] !border-[#FFAD38] shadow-xs !rounded-lg"
          >
            Upload Template Baru
          </Button>
        }
      />

      {/* 2. Top-level Status Tabs & Compact Filtering Toolbar */}
      <div className="space-y-3">
        {/* Status Segmented Tabs */}
        <div className="flex items-center justify-between gap-3 overflow-x-auto pb-1">
          <Segmented
            value={statusFilter}
            onChange={(val) => {
              setStatusFilter(val as StatusFilter);
              setPage(1);
            }}
            className="p-1 bg-white border border-[#EAE5DF] rounded-[10px] shadow-xs"
            options={[
              { value: "all", label: `Semua (${statusCounts.all})` },
              { value: "draft", label: `Draft (${statusCounts.draft})` },
              { value: "in_review", label: `Pending Review (${statusCounts.in_review})` },
              { value: "revision", label: `Revision Required (${statusCounts.revision})` },
              { value: "approved", label: `Approved (${statusCounts.approved})` },
            ]}
          />
        </div>

        {/* Search, Category, Tier, Theme, Sort & View Mode Toolbar */}
        <Card
          className="rounded-[10px] border-[#EAE5DF] bg-white shadow-xs"
          styles={{ body: { padding: "12px 16px" } }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Left Controls */}
            <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[280px]">
              <div className="w-full sm:w-64">
                <Input
                  allowClear
                  prefix={<Search size={14} className="text-[#99918A]" />}
                  placeholder="Cari nama template..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  className="!rounded-lg"
                />
              </div>

              {/* Category Filter */}
              <Select
                className="w-36"
                value={categoryFilter}
                onChange={(val) => {
                  setCategoryFilter(val);
                  setPage(1);
                }}
                options={[
                  { value: "all", label: "Semua Kategori" },
                  ...categories.map((c) => ({ value: c, label: c })),
                ]}
              />

              {/* Tier Filter */}
              <Select
                className="w-28"
                value={tierFilter}
                onChange={(val: TierFilter) => {
                  setTierFilter(val);
                  setPage(1);
                }}
                options={[
                  { value: "all", label: "Semua Tier" },
                  { value: "basic", label: "Basic" },
                  { value: "medium", label: "Medium" },
                  { value: "pro", label: "Pro" },
                ]}
              />

              {/* Theme Filter */}
              <Select
                className="w-36"
                value={themeFilter}
                onChange={(val) => {
                  setThemeFilter(val);
                  setPage(1);
                }}
                options={[
                  { value: "all", label: "Semua Tema" },
                  ...globalThemes.map((t) => ({ value: t.id, label: t.name })),
                ]}
              />

              {/* Sort By */}
              <Select
                className="w-44"
                value={sortOption}
                onChange={(val: SortOption) => handleSortChange(val)}
                options={[
                  { value: "updated_desc", label: "Diedit: Terbaru" },
                  { value: "updated_asc", label: "Diedit: Terlama" },
                  { value: "created_desc", label: "Dibuat: Terbaru" },
                  { value: "created_asc", label: "Dibuat: Terlama" },
                  { value: "name_asc", label: "Nama: A - Z" },
                  { value: "name_desc", label: "Nama: Z - A" },
                ]}
              />
            </div>

            {/* Right Controls: View Mode */}
            <div className="flex items-center gap-2">
              <Segmented
                value={viewMode}
                onChange={(val) => handleViewModeChange(val as "grid" | "list")}
                className="bg-[#F7F6F4] p-0.5 border border-[#EAE5DF] rounded-lg"
                options={[
                  {
                    value: "grid",
                    icon: <LayoutGrid size={15} className="mt-0.5" />,
                  },
                  {
                    value: "list",
                    icon: <ListIcon size={15} className="mt-0.5" />,
                  },
                ]}
              />
            </div>
          </div>
        </Card>
      </div>

      {/* 3. Main Content: Grid or List */}
      {filteredTemplates.length === 0 ? (
        <Card className="rounded-[10px] border-[#EAE5DF] bg-white shadow-xs py-12 text-center">
          {templates.length === 0 ? (
            <Empty description="Belum ada template tersimpan pada workspace Anda.">
              <Button
                type="primary"
                icon={<Upload size={16} strokeWidth={2.0} />}
                onClick={() => setIsImportModalOpen(true)}
                className="!bg-[#FFAD38] !text-[#3D2516] !font-semibold !rounded-lg"
              >
                Import Template (.json)
              </Button>
            </Empty>
          ) : (
            <Empty description="Tidak ada template yang cocok dengan filter atau kata kunci pencarian.">
              <Button
                icon={<RotateCcw size={14} />}
                onClick={resetFilters}
                className="!rounded-lg text-xs"
              >
                Reset Semua Filter
              </Button>
            </Empty>
          )}
        </Card>
      ) : viewMode === "grid" ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {paginatedTemplates.map((template, idx) => (
              <TemplateCard
                key={template.id}
                template={template}
                preloadThumbnail={idx < 3}
                onPreview={setPreviewTarget}
                onDuplicate={handleDuplicate}
                onExport={handleExport}
                onExportZip={handleExportZip}
                onExportModal={setExportModalTemplate}
                onRevision={handleRevision}
                onRename={handleOpenRename}
                onDelete={handleDelete}
                onSubmit={handleSubmit}
              />
            ))}
          </div>

          {/* Pagination */}
          {filteredTemplates.length > PAGE_SIZE && (
            <div className="flex justify-end pt-2">
              <Pagination
                current={currentPage}
                total={filteredTemplates.length}
                pageSize={PAGE_SIZE}
                onChange={(p) => setPage(p)}
                showSizeChanger={false}
              />
            </div>
          )}
        </div>
      ) : (
        <Card className="rounded-[10px] border-[#EAE5DF] bg-white shadow-xs overflow-hidden" styles={{ body: { padding: 0 } }}>
          <Table
            columns={listColumns}
            dataSource={filteredTemplates}
            rowKey="id"
            pagination={{
              pageSize: PAGE_SIZE,
              showSizeChanger: false,
              className: "!px-4 !mb-4",
            }}
          />
        </Card>
      )}

      {/* 4. Interactive Responsive Preview Modal */}
      {Boolean(previewTarget) && (
        <DesignerTemplatePreviewModal
          open={Boolean(previewTarget)}
          onCancel={() => setPreviewTarget(null)}
          template={previewTarget}
          onExportJson={handleExport}
          onExportZip={handleExportZip}
          onOpenDetail={(tmpl) => {
            setPreviewTarget(null);
            router.push(`/designer/templates/${tmpl.id}`);
          }}
        />
      )}

      {/* 5. Rename Modal */}
      <Modal
        title="Ganti Nama Template"
        open={Boolean(renameTarget)}
        onCancel={() => setRenameTarget(null)}
        onOk={handleConfirmRename}
        okText="Simpan"
        cancelText="Batal"
      >
        <div className="py-2 space-y-2">
          <label className="text-xs font-semibold text-[#422B1C]">Nama Baru:</label>
          <Input
            value={renameInput}
            onChange={(e) => setRenameInput(e.target.value)}
            placeholder="Masukkan nama template baru"
            onPressEnter={handleConfirmRename}
          />
        </div>
      </Modal>

      {/* 6. Standard Package & JSON Import Wizard */}
      {isImportModalOpen && (
        <TemplateImportWizardModal
          open={isImportModalOpen}
          onCancel={() => setIsImportModalOpen(false)}
          existingTemplates={templates}
          onImportComplete={(importedTemplate) => {
            importTemplate(importedTemplate);
            message.success(`Template "${importedTemplate.name}" berhasil diimpor sebagai Draft.`);
            router.push(`/designer/templates/${importedTemplate.id}`);
          }}
        />
      )}

      {/* 7. Template Export Modal (MVP 5 Standard Format & Guidance) */}
      {Boolean(exportModalTemplate) && (
        <TemplateExportModal
          open={Boolean(exportModalTemplate)}
          onCancel={() => setExportModalTemplate(null)}
          template={exportModalTemplate}
        />
      )}
    </div>
  );
}

export default function DesignerTemplatesPage() {
  return (
    <Suspense
      fallback={
        <div className="py-12 text-center text-xs text-[#99918A]">
          Memuat template...
        </div>
      }
    >
      <TemplatesPageContent />
    </Suspense>
  );
}
