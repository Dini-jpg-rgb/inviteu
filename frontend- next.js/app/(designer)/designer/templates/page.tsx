"use client";

import React, { useMemo, useState, useCallback, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import {
  Upload,
  MoreVertical,
  Eye,
  Edit,
  Copy,
  Trash2,
  Download,
  Search,
  RotateCcw,
  FileArchive,
  ChevronDown,
  Film,
  Image as ImageIcon,
  X,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { App as AntdApp, Dropdown, Input, Modal, Pagination } from "antd";
import type { MenuProps } from "antd";
import {
  LocalDesignerTemplate,
  useDesignerTemplates,
} from "../DesignerTemplatesContext";
import {
  DesignerTierFilter,
  getTierLabel,
  matchesExactTierFilter,
} from "../utils/tierUtils";
import {
  DesignerStatusTag,
  normalizeDesignerStatus,
} from "../components/DesignerStatusTag";

const importWizardLoader = () =>
  import("./components/TemplateImportWizardModal").then(
    (mod) => mod.TemplateImportWizardModal
  );
const previewModalLoader = () =>
  import("@/components/designer/preview/DesignerTemplatePreviewModal").then(
    (mod) => mod.DesignerTemplatePreviewModal
  );
const exportModalLoader = () =>
  import("@/components/designer/export/TemplateExportModal").then(
    (mod) => mod.TemplateExportModal
  );

const TemplateImportWizardModal = dynamic(importWizardLoader, { ssr: false });
const DesignerTemplatePreviewModal = dynamic(previewModalLoader, { ssr: false });
const TemplateExportModal = dynamic(exportModalLoader, { ssr: false });

const PAGE_SIZE = 12;

const TIER_PILLS: Array<{ value: DesignerTierFilter; label: string }> = [
  { value: "all", label: "Semua Tier" },
  { value: "tier_1", label: "Tier 1" },
  { value: "tier_2", label: "Tier 2" },
  { value: "tier_3", label: "Tier 3" },
];

function getCardMenuItems(
  template: LocalDesignerTemplate,
  callbacks: {
    onDuplicate: (t: LocalDesignerTemplate) => void;
    onRename: (t: LocalDesignerTemplate) => void;
    onExportModal: (t: LocalDesignerTemplate) => void;
    onExportZip: (t: LocalDesignerTemplate) => void;
    onDelete: (t: LocalDesignerTemplate) => void;
  }
): MenuProps["items"] {
  const status = normalizeDesignerStatus(template.status);
  const canEditMeta = status === "draft" || status === "rejected";
  const canDelete = status === "draft";

  return [
    {
      key: "detail",
      icon: <Eye size={14} />,
      label: <Link href={`/designer/templates/${template.id}`}>Detail Template</Link>,
    },
    {
      key: "duplicate",
      icon: <Copy size={14} />,
      label: "Duplikasi",
      onClick: () => callbacks.onDuplicate(template),
    },
    ...(canEditMeta
      ? [
          {
            key: "rename",
            icon: <Edit size={14} />,
            label: "Ganti Nama",
            onClick: () => callbacks.onRename(template),
          },
        ]
      : []),
    {
      key: "export",
      icon: <Download size={14} />,
      label: "Ekspor JSON / ZIP",
      onClick: () => callbacks.onExportModal(template),
    },
    {
      key: "export-zip",
      icon: <FileArchive size={14} />,
      label: "Unduh Paket ZIP",
      onClick: () => callbacks.onExportZip(template),
    },
    ...(canDelete
      ? [
          { type: "divider" as const },
          {
            key: "delete",
            icon: <Trash2 size={14} />,
            danger: true,
            label: "Hapus",
            onClick: () => callbacks.onDelete(template),
          },
        ]
      : []),
  ];
}

const TemplateCatalogCard = React.memo(function TemplateCatalogCard({
  template,
  preloadThumbnail,
  onPreview,
  onDuplicate,
  onRename,
  onExportModal,
  onExportZip,
  onDelete,
}: {
  template: LocalDesignerTemplate;
  preloadThumbnail: boolean;
  onPreview: (t: LocalDesignerTemplate) => void;
  onDuplicate: (t: LocalDesignerTemplate) => void;
  onRename: (t: LocalDesignerTemplate) => void;
  onExportModal: (t: LocalDesignerTemplate) => void;
  onExportZip: (t: LocalDesignerTemplate) => void;
  onDelete: (t: LocalDesignerTemplate) => void;
}) {
  const [imgError, setImgError] = useState(false);
  const tierLabel = getTierLabel(template.packageTier);
  const normStatus = normalizeDesignerStatus(template.status);
  const bgMedia = template.backgroundMedia;
  const hasBgVideo = bgMedia?.type === "video" && Boolean(bgMedia.url);
  const hasBgImage = bgMedia?.type === "image" && Boolean(bgMedia.url);
  const previewThumb =
    (hasBgImage ? bgMedia?.url : null) ||
    (!imgError && template.thumbnail ? template.thumbnail : "");

  const menuItems = useMemo(
    () =>
      getCardMenuItems(template, {
        onDuplicate,
        onRename,
        onExportModal,
        onExportZip,
        onDelete,
      }),
    [template, onDuplicate, onRename, onExportModal, onExportZip, onDelete]
  );

  return (
    <article
      onMouseEnter={() => {
        void previewModalLoader();
      }}
      className="group rounded-md bg-white border border-[#E4DDD4] hover:border-[#D98218] p-2.5 transition-colors flex flex-col justify-between"
    >
      <div>
        {/* Crisp Compact Preview Surface with Centered Phone Frame */}
        <div className="relative aspect-[4/3] w-full rounded overflow-hidden bg-[#E7E1D9] flex items-center justify-center p-2.5 mb-2.5">
          {previewThumb && !hasBgVideo && (
            <Image
              src={previewThumb}
              alt=""
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              loading={preloadThumbnail ? "eager" : "lazy"}
              unoptimized
              onError={() => setImgError(true)}
              className="object-cover opacity-25"
            />
          )}
          <div className="absolute inset-0 bg-[#3B2314]/20" />

          {/* Centered Phone Frame */}
          <button
            type="button"
            onClick={() => onPreview(template)}
            aria-label={`Preview ${template.name}`}
            className="relative z-10 h-[88%] aspect-[9/16] rounded-[8px] border-[2px] border-[#24140B] bg-white shadow-sm overflow-hidden cursor-pointer transition-transform duration-200 group-hover:scale-[1.02]"
          >
            <div className="relative w-full h-full bg-[#FAF8F5]">
              {hasBgVideo && bgMedia?.url ? (
                <video
                  src={bgMedia.url}
                  muted
                  loop
                  autoPlay
                  playsInline
                  className="w-full h-full object-cover"
                />
              ) : previewThumb ? (
                <Image
                  src={previewThumb}
                  alt={template.name}
                  fill
                  sizes="140px"
                  loading={preloadThumbnail ? "eager" : "lazy"}
                  unoptimized
                  onError={() => setImgError(true)}
                  className="object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-[10px] font-semibold text-[#7A6C61] px-1.5 text-center">
                  {template.name}
                </div>
              )}
            </div>
          </button>

          {/* Status Indicator when Ditolak / Menunggu Review / Draft */}
          {normStatus !== "approved" && (
            <div className="absolute top-1.5 left-1.5 z-20">
              <DesignerStatusTag status={template.status} />
            </div>
          )}

          {/* Custom Background Media Tag */}
          {(hasBgVideo || hasBgImage) && (
            <div className="absolute bottom-1.5 left-1.5 z-20 inline-flex items-center gap-1 rounded bg-[#24140B]/90 px-1.5 py-0.5 text-[9.5px] font-semibold text-white">
              {hasBgVideo ? <Film size={9} /> : <ImageIcon size={9} />}
              <span>{hasBgVideo ? "BG Video" : "BG Foto"}</span>
            </div>
          )}

          {/* Action Menu */}
          <div className="absolute top-1.5 right-1.5 z-20">
            <Dropdown menu={{ items: menuItems }} trigger={["click"]} placement="bottomRight">
              <button
                type="button"
                aria-label={`Menu aksi ${template.name}`}
                className="w-6 h-6 rounded bg-white/95 hover:bg-white border border-[#DFD7CD] text-[#24140B] flex items-center justify-center transition-colors cursor-pointer"
              >
                <MoreVertical size={12} />
              </button>
            </Dropdown>
          </div>
        </div>

        {/* Title + Tier Badge */}
        <div className="px-0.5">
          <div className="flex items-center justify-between gap-1.5">
            <Link
              href={`/designer/templates/${template.id}`}
              className="text-[12.5px] font-bold text-[#24140B] hover:text-[#C97614] truncate transition-colors leading-snug"
            >
              {template.name}
            </Link>
            <span className="shrink-0 rounded bg-[#FAF1E2] border border-[#E5CFAF] px-1.5 py-0.5 text-[10px] font-bold text-[#6E4411] leading-none">
              {tierLabel}
            </span>
          </div>
          <div className="mt-0.5 text-[11px] text-[#7A6C61] truncate leading-snug">
            {template.category_name} · {template.style || template.themeCategory}
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="mt-2.5 grid grid-cols-2 gap-1.5">
        <button
          type="button"
          onClick={() => onPreview(template)}
          className="rounded border border-[#DFD7CD] bg-white hover:bg-[#FAF6F0] hover:border-[#D98218] py-1.5 text-[11px] font-semibold text-[#24140B] transition-colors cursor-pointer leading-none"
        >
          Preview
        </button>
        <Link
          href={`/designer/templates/${template.id}`}
          className="rounded bg-[#F5A638] hover:bg-[#E39422] py-1.5 text-[11px] font-bold text-[#24140B] text-center transition-colors leading-none"
        >
          Kelola
        </Link>
      </div>
    </article>
  );
});

export default function DesignerTemplatesPage() {
  const { message } = AntdApp.useApp();
  const router = useRouter();

  const {
    templates,
    categories: backendCategories,
    styles: backendStyles,
    isInitialized,
    isRefreshing,
    apiError,
    refreshWorkspace,
    fetchTemplateDetail,
    duplicateTemplate,
    renameTemplate,
    deleteTemplate,
    importTemplate,
    exportTemplate,
  } = useDesignerTemplates();

  // Strictly 4 filters: Nama (search), Tier, Kategori, Tema
  const [search, setSearch] = useState("");
  const [tierFilter, setTierFilter] = useState<DesignerTierFilter>("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [themeFilter, setThemeFilter] = useState("all");
  const [page, setPage] = useState(1);

  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [exportModalTemplate, setExportModalTemplate] =
    useState<LocalDesignerTemplate | null>(null);
  const [previewTarget, setPreviewTarget] =
    useState<LocalDesignerTemplate | null>(null);
  const [renameTarget, setRenameTarget] =
    useState<LocalDesignerTemplate | null>(null);
  const [renameInput, setRenameInput] = useState("");
  const [renaming, setRenaming] = useState(false);

  // Check ?action=import without suspending the whole route
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("action") === "import") {
      const id = window.requestAnimationFrame(() => setIsImportModalOpen(true));
      return () => window.cancelAnimationFrame(id);
    }
  }, []);

  const categories = useMemo(() => {
    const set = new Set<string>();
    backendCategories.forEach((c) => {
      if (c.name?.trim()) set.add(c.name.trim());
    });
    templates.forEach((t) => {
      if (t.category_name?.trim()) set.add(t.category_name.trim());
    });
    return Array.from(set).sort();
  }, [backendCategories, templates]);

  const themes = useMemo(() => {
    const set = new Set<string>();
    backendStyles.forEach((s) => {
      if (s?.trim()) set.add(s.trim());
    });
    templates.forEach((t) => {
      const themeVal = (t.style || t.themeCategory || "").trim();
      if (themeVal) set.add(themeVal);
    });
    return Array.from(set).sort();
  }, [backendStyles, templates]);

  const filteredTemplates = useMemo(() => {
    const query = search.trim().toLowerCase();

    return templates.filter((template) => {
      if (query) {
        const matchesName =
          template.name.toLowerCase().includes(query) ||
          template.slug.toLowerCase().includes(query);
        if (!matchesName) return false;
      }

      if (!matchesExactTierFilter(template.packageTier, tierFilter)) {
        return false;
      }

      if (categoryFilter !== "all" && template.category_name !== categoryFilter) {
        return false;
      }

      if (themeFilter !== "all") {
        const tplTheme = (template.style || template.themeCategory || "").toLowerCase();
        if (tplTheme !== themeFilter.toLowerCase()) return false;
      }

      return true;
    });
  }, [templates, search, tierFilter, categoryFilter, themeFilter]);

  const hasActiveFilter =
    Boolean(search.trim()) ||
    tierFilter !== "all" ||
    categoryFilter !== "all" ||
    themeFilter !== "all";

  const resetFilters = () => {
    setSearch("");
    setTierFilter("all");
    setCategoryFilter("all");
    setThemeFilter("all");
    setPage(1);
  };

  const handleOpenPreview = useCallback(
    (template: LocalDesignerTemplate) => {
      setPreviewTarget(template);
      if (!template.backendSectionsLoaded) {
        void fetchTemplateDetail(template.id).then((hydrated) => {
          if (hydrated) {
            setPreviewTarget((curr) =>
              curr && curr.id === hydrated.id ? hydrated : curr
            );
          }
        });
      }
    },
    [fetchTemplateDetail]
  );

  const handleExportJson = useCallback(
    async (template: LocalDesignerTemplate) => {
      try {
        await exportTemplate(template.id);
        message.success(`Template "${template.name}" diekspor ke JSON.`);
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Gagal mengekspor JSON.";
        message.error(msg);
      }
    },
    [exportTemplate, message]
  );

  const handleExportZip = useCallback(
    async (template: LocalDesignerTemplate) => {
      try {
        const target =
          (!template.backendSectionsLoaded
            ? await fetchTemplateDetail(template.id)
            : null) || template;
        const { buildInviteUTemplatePackage, downloadPackageZip } = await import(
          "@/lib/template-packager"
        );
        const result = await buildInviteUTemplatePackage(target);
        downloadPackageZip(result);
        message.success(`Paket ZIP "${target.name}" berhasil diunduh.`);
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Error";
        message.error(`Gagal mengekspor ZIP: ${msg}`);
      }
    },
    [fetchTemplateDetail, message]
  );

  const handleDuplicate = useCallback(
    async (template: LocalDesignerTemplate) => {
      try {
        const newId = await duplicateTemplate(template.id);
        if (newId) {
          message.success(
            `Template "${template.name}" berhasil diduplikasi sebagai Draft di server.`
          );
        } else {
          message.error("Gagal menduplikasi template.");
        }
      } catch (err: unknown) {
        const msg =
          err instanceof Error ? err.message : "Gagal menduplikasi template.";
        message.error(msg);
      }
    },
    [duplicateTemplate, message]
  );

  const handleOpenRename = useCallback((template: LocalDesignerTemplate) => {
    setRenameTarget(template);
    setRenameInput(template.name);
  }, []);

  const handleConfirmRename = useCallback(async () => {
    if (!renameTarget) return;
    const trimmed = renameInput.trim();
    if (!trimmed) {
      message.error("Nama template tidak boleh kosong.");
      return;
    }
    setRenaming(true);
    try {
      await renameTemplate(renameTarget.id, trimmed);
      message.success(`Nama template diubah menjadi "${trimmed}".`);
      setRenameTarget(null);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Gagal mengganti nama template.";
      message.error(msg);
    } finally {
      setRenaming(false);
    }
  }, [renameTarget, renameInput, renameTemplate, message]);

  const handleDelete = useCallback(
    (template: LocalDesignerTemplate) => {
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
          } catch (err: unknown) {
            const msg =
              err instanceof Error ? err.message : "Gagal menghapus template.";
            message.error(msg);
          }
        },
      });
    },
    [deleteTemplate, message]
  );

  const totalPages = Math.max(1, Math.ceil(filteredTemplates.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginatedTemplates = filteredTemplates.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  return (
    <div className="space-y-4">
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-[#E4DDD4]">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#24140B] tracking-tight m-0">
            Template Management
          </h1>
          <p className="text-xs text-[#7A6C61] mt-0.5 mb-0">
            {!isInitialized
              ? "Memuat katalog template dari server..."
              : `Katalog template undangan (${filteredTemplates.length} tersedia)`}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => void refreshWorkspace()}
            disabled={isRefreshing}
            title="Sinkronkan ulang katalog dari server"
            className="h-9 w-9 rounded-md border border-[#DFD7CD] bg-white hover:border-[#D98218] text-[#5A4B40] hover:text-[#24140B] inline-flex items-center justify-center transition-colors cursor-pointer disabled:opacity-60"
          >
            <RefreshCw size={14} className={isRefreshing ? "animate-spin" : ""} />
          </button>
          <button
            type="button"
            onMouseEnter={() => {
              void importWizardLoader();
            }}
            onClick={() => setIsImportModalOpen(true)}
            className="inline-flex items-center justify-center gap-1.5 rounded-md bg-[#F5A638] hover:bg-[#E39422] px-3.5 py-2 text-xs font-bold text-[#24140B] transition-colors cursor-pointer shrink-0"
          >
            <Upload size={14} strokeWidth={2.2} />
            <span>Upload Template</span>
          </button>
        </div>
      </div>

      {apiError && (
        <div className="rounded-md border border-[#F5C2C0] bg-[#FDECEC] px-3.5 py-2.5 text-xs text-[#B42318] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <AlertCircle size={15} className="shrink-0" />
            <span className="truncate">{apiError}</span>
          </div>
          <button
            type="button"
            onClick={() => void refreshWorkspace()}
            className="shrink-0 rounded bg-[#B42318] hover:bg-[#961D13] px-2.5 py-1 text-[11px] font-semibold text-white cursor-pointer"
          >
            Muat Ulang
          </button>
        </div>
      )}

      {/* 2. Single-Row Desktop Filter Bar (Nama, Tier, Kategori, Tema) */}
      <div className="flex flex-wrap lg:flex-nowrap items-center gap-2 w-full">
        {/* Search by Nama */}
        <div className="relative flex-1 min-w-[160px]">
          <Search
            size={14}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#93857A]"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Cari nama template"
            className="w-full h-9 rounded-md border border-[#DFD7CD] bg-white pl-8.5 pr-7 text-xs text-[#24140B] placeholder-[#93857A] focus:outline-none focus:border-[#D98218] transition-colors"
          />
          {search && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setPage(1);
              }}
              aria-label="Hapus pencarian"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#93857A] hover:text-[#24140B] cursor-pointer"
            >
              <X size={13} />
            </button>
          )}
        </div>

        {/* Tier Segmented Group (Semua Tier, Tier 1, Tier 2, Tier 3) */}
        <div className="inline-flex items-center h-9 rounded-md border border-[#DFD7CD] bg-white p-0.5 shrink-0">
          {TIER_PILLS.map((pill) => {
            const active = tierFilter === pill.value;
            return (
              <button
                key={pill.value}
                type="button"
                onClick={() => {
                  setTierFilter(pill.value);
                  setPage(1);
                }}
                className={`h-full px-2.5 xl:px-3 rounded text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? "bg-[#361E10] text-white"
                    : "text-[#5A4B40] hover:text-[#24140B]"
                }`}
              >
                {pill.label}
              </button>
            );
          })}
        </div>

        {/* Kategori Dropdown */}
        <div className="relative w-[132px] xl:w-[148px] shrink-0">
          <select
            aria-label="Filter Kategori"
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(1);
            }}
            className="w-full h-9 appearance-none rounded-md border border-[#DFD7CD] bg-white pl-2.5 pr-7 text-xs font-semibold text-[#24140B] focus:outline-none focus:border-[#D98218] cursor-pointer truncate"
          >
            <option value="all">Semua Kategori</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          <ChevronDown
            size={13}
            className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[#6B5B4F]"
          />
        </div>

        {/* Tema Dropdown */}
        <div className="relative w-[132px] xl:w-[152px] shrink-0">
          <select
            aria-label="Filter Tema"
            value={themeFilter}
            onChange={(e) => {
              setThemeFilter(e.target.value);
              setPage(1);
            }}
            className="w-full h-9 appearance-none rounded-md border border-[#DFD7CD] bg-white pl-2.5 pr-7 text-xs font-semibold text-[#24140B] focus:outline-none focus:border-[#D98218] cursor-pointer truncate"
          >
            <option value="all">Semua Tema</option>
            {themes.map((theme) => (
              <option key={theme} value={theme}>
                {theme}
              </option>
            ))}
          </select>
          <ChevronDown
            size={13}
            className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[#6B5B4F]"
          />
        </div>

        {/* Compact Reset Button (only when filtered) */}
        {hasActiveFilter && (
          <button
            type="button"
            onClick={resetFilters}
            title="Reset filter"
            aria-label="Reset filter"
            className="h-9 w-9 shrink-0 rounded-md border border-[#DFD7CD] bg-white hover:border-[#D98218] text-[#5A4B40] hover:text-[#24140B] inline-flex items-center justify-center transition-colors cursor-pointer"
          >
            <RotateCcw size={13} />
          </button>
        )}
      </div>

      {/* 3. Balanced Compact 4-Column Catalog Grid */}
      {!isInitialized && templates.length === 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 animate-pulse">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="rounded-md bg-white border border-[#E4DDD4] p-2.5 space-y-2"
            >
              <div className="aspect-[4/3] rounded bg-[#ECE7E0]" />
              <div className="flex items-center justify-between gap-2">
                <div className="h-3.5 w-24 rounded bg-[#E4DDD4]" />
                <div className="h-4 w-11 rounded bg-[#FAF1E2]" />
              </div>
              <div className="h-3 w-20 rounded bg-[#EFEAE2]" />
              <div className="grid grid-cols-2 gap-1.5 pt-0.5">
                <div className="h-7 rounded bg-[#EFEAE2]" />
                <div className="h-7 rounded bg-[#FCE2B4]" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredTemplates.length === 0 ? (
        <div className="rounded-md bg-white border border-dashed border-[#D6CCC0] py-10 px-6 text-center">
          <p className="text-sm font-bold text-[#24140B] m-0">
            {hasActiveFilter ? "Template tidak ditemukan" : "Belum ada template di katalog"}
          </p>
          <p className="text-xs text-[#7A6C61] mt-1 mb-4">
            {hasActiveFilter
              ? "Ubah kata kunci pencarian atau pilih filter lainnya."
              : "Unggah file JSON template pertama Anda untuk mulai mengisi katalog."}
          </p>
          {hasActiveFilter ? (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#361E10] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#4A2B18] transition-colors cursor-pointer"
            >
              <RotateCcw size={13} />
              <span>Reset Filter</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setIsImportModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#F5A638] hover:bg-[#E39422] px-3.5 py-2 text-xs font-bold text-[#24140B] transition-colors cursor-pointer"
            >
              <Upload size={13} />
              <span>Upload Template</span>
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {paginatedTemplates.map((template, idx) => (
              <TemplateCatalogCard
                key={template.id}
                template={template}
                preloadThumbnail={idx < 4}
                onPreview={handleOpenPreview}
                onDuplicate={handleDuplicate}
                onRename={handleOpenRename}
                onExportModal={setExportModalTemplate}
                onExportZip={handleExportZip}
                onDelete={handleDelete}
              />
            ))}
          </div>

          {filteredTemplates.length > PAGE_SIZE && (
            <div className="flex justify-end pt-1">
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
      )}

      {/* 4. Preview Modal */}
      {Boolean(previewTarget) && (
        <DesignerTemplatePreviewModal
          open={Boolean(previewTarget)}
          onCancel={() => setPreviewTarget(null)}
          template={previewTarget}
          onExportJson={handleExportJson}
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
        confirmLoading={renaming}
        okText="Simpan"
        cancelText="Batal"
      >
        <div className="py-2 space-y-1.5">
          <label className="text-xs font-semibold text-[#24140B]">
            Nama Template
          </label>
          <Input
            value={renameInput}
            onChange={(e) => setRenameInput(e.target.value)}
            placeholder="Masukkan nama template"
            onPressEnter={handleConfirmRename}
          />
        </div>
      </Modal>

      {/* 6. Import Wizard Modal */}
      {isImportModalOpen && (
        <TemplateImportWizardModal
          open={isImportModalOpen}
          onCancel={() => setIsImportModalOpen(false)}
          existingTemplates={templates}
          onImportComplete={async (importedTemplate, mode, rawPayload) => {
            try {
              const created = await importTemplate(importedTemplate, {
                rawJsonFile: rawPayload?.rawJsonFile,
                rawJsonText: rawPayload?.rawJsonText,
                mode,
              });
              message.success(
                `Template "${created.name}" berhasil disimpan ke server.`
              );
              setIsImportModalOpen(false);
              router.push(`/designer/templates/${created.id}`);
            } catch (err: unknown) {
              const msg =
                err instanceof Error
                  ? err.message
                  : "Gagal menyimpan template ke server.";
              message.error(msg);
              throw err;
            }
          }}
        />
      )}

      {/* 7. Export Modal */}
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
