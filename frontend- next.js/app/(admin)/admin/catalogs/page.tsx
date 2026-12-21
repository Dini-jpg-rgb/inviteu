"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  BackendPackageDTO,
  formatDateID,
  formatIDR,
  listPackagesApi,
  mapAdminApiError,
} from "@/lib/admin-api";
import { ApiError } from "@/lib/api-client";
import {
  CatalogDTO,
  createAdminCatalogApi,
  deleteAdminCatalogApi,
  listAdminCatalogsApi,
  resolveCatalogFlyerUrl,
  updateAdminCatalogApi,
} from "@/lib/catalog-api";
import { showAppToast } from "@/components/ui/GlobalToast";

function getCatalogFlyerSrc(item: Pick<CatalogDTO, "flyer_url" | "updated_at">): string {
  const base = resolveCatalogFlyerUrl(item.flyer_url);
  if (!base) return "";
  if (base.startsWith("data:") || base.startsWith("blob:")) return base;
  const sep = base.includes("?") ? "&" : "?";
  const version = item.updated_at ? encodeURIComponent(item.updated_at) : "";
  return version ? `${base}${sep}v=${version}` : base;
}

function formatTierLabel(tiers: number[] | undefined | null): string {
  if (!tiers || tiers.length === 0) return "Semua tier";
  return tiers.map((t) => `Tier ${t}`).join(", ");
}

function mapCatalogApiError(err: unknown, fallback: string): string {
  if (err instanceof ApiError) {
    const lower = (err.message || "").toLowerCase();
    if (
      err.status === 409 &&
      (lower.includes("already has a catalog") || lower.includes("package"))
    ) {
      return "Package ini sudah memiliki katalog. Pilih package lain atau edit katalog yang sudah ada.";
    }
    if (
      err.status === 409 &&
      (lower.includes("order") || lower.includes("cannot delete"))
    ) {
      return "Katalog tidak dapat dihapus karena sudah memiliki pesanan client. Silakan nonaktifkan katalog sebagai gantinya.";
    }
    if (lower.includes("exceeds 5mb") || lower.includes("too large")) {
      return "Ukuran file flyer maksimal 5 MB.";
    }
  }
  return mapAdminApiError(err, fallback);
}

export default function AdminCatalogsPage() {
  const [catalogs, setCatalogs] = useState<CatalogDTO[]>([]);
  const [loadingCatalogs, setLoadingCatalogs] = useState(true);
  const [catalogsError, setCatalogsError] = useState<string | null>(null);

  const [packages, setPackages] = useState<BackendPackageDTO[]>([]);
  const [loadingPackages, setLoadingPackages] = useState(true);
  const [packagesError, setPackagesError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"Semua status" | "Aktif" | "Nonaktif">(
    "Semua status"
  );

  // Create / Edit view state (separated from main list view)
  const [showFormView, setShowFormView] = useState(false);
  const [editingCatalog, setEditingCatalog] = useState<CatalogDTO | null>(null);
  const [formName, setFormName] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formFlyerFile, setFormFlyerFile] = useState<File | null>(null);
  const [formFlyerPreviewUrl, setFormFlyerPreviewUrl] = useState("");
  const [formFlyerName, setFormFlyerName] = useState("");
  const [formPackageId, setFormPackageId] = useState<string>("");
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [togglingId, setTogglingId] = useState<number | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const formSectionRef = useRef<HTMLDivElement>(null);
  const localObjectUrlRef = useRef<string | null>(null);

  // Preview Flyer modal
  const [previewCatalog, setPreviewCatalog] = useState<CatalogDTO | null>(null);

  // Delete confirmation modal
  const [deleteTarget, setDeleteTarget] = useState<CatalogDTO | null>(null);

  const revokeLocalPreviewUrl = useCallback(() => {
    if (localObjectUrlRef.current) {
      URL.revokeObjectURL(localObjectUrlRef.current);
      localObjectUrlRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => revokeLocalPreviewUrl();
  }, [revokeLocalPreviewUrl]);

  const loadCatalogs = useCallback(async () => {
    setLoadingCatalogs(true);
    setCatalogsError(null);
    try {
      const list = await listAdminCatalogsApi();
      setCatalogs(list);
    } catch (err) {
      setCatalogsError(mapCatalogApiError(err, "Gagal memuat daftar katalog dari server."));
    } finally {
      setLoadingCatalogs(false);
    }
  }, []);

  const loadPackages = useCallback(async () => {
    setLoadingPackages(true);
    setPackagesError(null);
    try {
      const list = await listPackagesApi();
      setPackages(list);
    } catch (err) {
      setPackagesError(mapAdminApiError(err, "Gagal memuat daftar package dari database."));
    } finally {
      setLoadingPackages(false);
    }
  }, []);

  useEffect(() => {
    void Promise.all([loadCatalogs(), loadPackages()]);
  }, [loadCatalogs, loadPackages]);

  const packagesById = useMemo(() => {
    const map = new Map<number, BackendPackageDTO>();
    packages.forEach((pkg) => map.set(pkg.id, pkg));
    return map;
  }, [packages]);

  const usedPackageIds = useMemo(() => {
    const set = new Set<number>();
    catalogs.forEach((c) => {
      if (!editingCatalog || c.id !== editingCatalog.id) {
        set.add(c.package_id);
      }
    });
    return set;
  }, [catalogs, editingCatalog]);

  const activeCatalogsCount = useMemo(
    () => catalogs.filter((c) => c.status === "active").length,
    [catalogs]
  );

  const linkedPackagesCount = useMemo(
    () => new Set(catalogs.map((c) => c.package_id)).size,
    [catalogs]
  );

  const filteredCatalogs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return catalogs.filter((c) => {
      const statusLabel = c.status === "active" ? "Aktif" : "Nonaktif";
      if (statusFilter !== "Semua status" && statusLabel !== statusFilter) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        (c.description || "").toLowerCase().includes(q) ||
        c.package_name.toLowerCase().includes(q)
      );
    });
  }, [catalogs, searchQuery, statusFilter]);

  const resetForm = useCallback(() => {
    revokeLocalPreviewUrl();
    setEditingCatalog(null);
    setFormName("");
    setFormDescription("");
    setFormFlyerFile(null);
    setFormFlyerPreviewUrl("");
    setFormFlyerName("");
    setFormPackageId("");
    setFormError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }, [revokeLocalPreviewUrl]);

  const openCreateView = () => {
    resetForm();
    setShowFormView(true);
  };

  const openEditForm = (item: CatalogDTO) => {
    revokeLocalPreviewUrl();
    setEditingCatalog(item);
    setFormName(item.name);
    setFormDescription(item.description || "");
    setFormFlyerFile(null);
    const existingFlyer = getCatalogFlyerSrc(item);
    setFormFlyerPreviewUrl(existingFlyer);
    setFormFlyerName(existingFlyer ? "Flyer tersimpan di server" : "");
    setFormPackageId(String(item.package_id));
    setFormError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    setShowFormView(true);
    formSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleFlyerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ["image/png", "image/jpeg", "image/jpg", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      setFormError("File flyer harus berupa gambar PNG, JPG/JPEG, atau WebP.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setFormError("Ukuran gambar flyer maksimal 5 MB.");
      return;
    }

    setFormError(null);
    revokeLocalPreviewUrl();
    const previewUrl = URL.createObjectURL(file);
    localObjectUrlRef.current = previewUrl;
    setFormFlyerFile(file);
    setFormFlyerPreviewUrl(previewUrl);
    setFormFlyerName(file.name);
  };

  const handleSaveCatalog = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const trimmedName = formName.trim();
    const trimmedDesc = formDescription.trim();
    const parsedPackageId = Number(formPackageId);

    if (!trimmedName) {
      setFormError("Nama catalog wajib diisi.");
      return;
    }
    if (!trimmedDesc) {
      setFormError("Deskripsi catalog wajib diisi.");
      return;
    }
    if (!Number.isInteger(parsedPackageId) || parsedPackageId <= 0) {
      setFormError("Pilih salah satu package yang tersedia.");
      return;
    }
    if (!editingCatalog && !formFlyerFile) {
      setFormError("Gambar flyer wajib diunggah.");
      return;
    }

    const selectedPkg = packagesById.get(parsedPackageId);

    setIsSaving(true);
    try {
      if (editingCatalog) {
        await updateAdminCatalogApi(editingCatalog.id, {
          name: trimmedName,
          description: trimmedDesc,
          package_id: parsedPackageId,
          ...(formFlyerFile ? { flyer: formFlyerFile } : {}),
        });
      } else {
        await createAdminCatalogApi({
          name: trimmedName,
          description: trimmedDesc,
          package_id: parsedPackageId,
          flyer: formFlyerFile,
          status: "active",
        });
      }

      await loadCatalogs();
      setShowFormView(false);
      resetForm();
      showAppToast({
        title: editingCatalog ? "Katalog berhasil diperbarui" : "Katalog berhasil dibuat",
        subtitle: `${trimmedName}${selectedPkg ? ` · ${selectedPkg.name}` : ""}`,
        variant: "success",
      });
    } catch (err) {
      setFormError(
        mapCatalogApiError(
          err,
          editingCatalog ? "Gagal memperbarui katalog." : "Gagal membuat katalog baru."
        )
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleStatus = async (item: CatalogDTO) => {
    const nextStatus = item.status === "active" ? "inactive" : "active";
    setTogglingId(item.id);
    try {
      const updated = await updateAdminCatalogApi(item.id, { status: nextStatus });
      setCatalogs((prev) => prev.map((c) => (c.id === item.id ? updated : c)));
      showAppToast({
        title:
          nextStatus === "active" ? "Katalog diaktifkan" : "Katalog dinonaktifkan",
        subtitle: item.name,
        variant: nextStatus === "active" ? "success" : "warning",
      });
    } catch (err) {
      showAppToast({
        title: "Gagal mengubah status katalog",
        subtitle: mapCatalogApiError(err, "Terjadi kesalahan saat mengubah status."),
        variant: "warning",
      });
    } finally {
      setTogglingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await deleteAdminCatalogApi(deleteTarget.id);
      setCatalogs((prev) => prev.filter((c) => c.id !== deleteTarget.id));
      showAppToast({
        title: "Katalog dihapus",
        subtitle: deleteTarget.name,
        variant: "warning",
      });
      setDeleteTarget(null);
    } catch (err) {
      showAppToast({
        title: "Gagal menghapus katalog",
        subtitle: mapCatalogApiError(err, "Katalog gagal dihapus."),
        variant: "warning",
      });
      setDeleteTarget(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const selectedFormPkg = useMemo(
    () => packages.find((p) => String(p.id) === formPackageId),
    [packages, formPackageId]
  );

  return (
    <div className="space-y-4 max-w-[1400px] mx-auto select-none pb-12 text-[#24140b]">
      {/* 1. TOP HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-0.5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#24140b] tracking-tight">
            Catalog Management
          </h1>
          <p className="text-xs text-[#8c827a] font-normal mt-1">
            Kelola katalog flyer, deskripsi produk, dan keterhubungan package untuk Partner.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {showFormView ? (
            <button
              type="button"
              onClick={() => {
                setShowFormView(false);
                resetForm();
              }}
              className="px-4 py-2 text-xs font-bold border border-[#e5e0db] bg-white hover:bg-[#faf8f5] text-[#24140b] rounded-none transition-colors cursor-pointer whitespace-nowrap"
            >
              ← Kembali ke Daftar Katalog
            </button>
          ) : (
            <button
              type="button"
              onClick={openCreateView}
              className="bg-[#f5a638] hover:bg-[#e59528] text-[#24140b] text-xs font-bold px-4 py-2 rounded-none transition-colors cursor-pointer whitespace-nowrap"
            >
              + Create Katalog
            </button>
          )}
        </div>
      </div>

      {showFormView ? (
        /* VIEW FORM: TAMBAH / EDIT KATALOG BARU */
        <div
          ref={formSectionRef}
          className="bg-white border border-[#e5e0db] rounded-none p-5 space-y-4"
        >
          <div className="border-b border-[#f0ece7] pb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-[#24140b]">
                {editingCatalog ? "Edit Katalog" : "Tambah Katalog Baru"}
              </h2>
              <p className="text-[11px] text-[#8c827a] mt-0.5">
                Lengkapi detail katalog, unggah flyer, dan pilih package yang terhubung (1 package = 1 katalog).
              </p>
            </div>
            {editingCatalog && (
              <span className="text-[11px] font-semibold bg-[#fef3c7] text-[#92400e] border border-[#fde68a] px-2.5 py-1">
                Mode Edit Katalog
              </span>
            )}
          </div>

          <form onSubmit={handleSaveCatalog} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* KOLOM KIRI: INPUT FORM */}
            <div className="lg:col-span-7 space-y-4">
              {formError && (
                <div className="bg-[#fef2f2] border border-[#fecaca] px-3 py-2 text-xs text-[#b91c1c]">
                  {formError}
                </div>
              )}

              {/* Nama Katalog */}
              <div>
                <label className="block text-xs font-bold text-[#24140b] mb-1.5">
                  Nama Katalog <span className="text-[#dc2626]">*</span>
                </label>
                <input
                  type="text"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="Contoh: Katalog Wedding Elegan"
                  className="w-full border border-[#e5e0db] rounded-none px-3 py-2 text-xs text-[#24140b] placeholder:text-[#8c827a] focus:outline-none focus:border-[#f5a638]"
                />
              </div>

              {/* Package */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold text-[#24140b]">
                    Package <span className="text-[#dc2626]">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => void loadPackages()}
                    className="text-[10px] text-[#8c827a] hover:text-[#24140b] underline cursor-pointer"
                  >
                    Muat ulang package
                  </button>
                </div>

                {loadingPackages ? (
                  <div className="border border-[#e5e0db] bg-[#faf8f5] px-3 py-2 text-xs text-[#8c827a]">
                    Mengambil daftar package dari database...
                  </div>
                ) : packagesError ? (
                  <div className="border border-[#fecaca] bg-[#fef2f2] px-3 py-2 text-xs text-[#b91c1c]">
                    {packagesError}
                  </div>
                ) : packages.length === 0 ? (
                  <div className="border border-[#e5e0db] bg-[#faf8f5] px-3 py-2 text-xs text-[#8c827a]">
                    Belum ada package tersedia. Buat package terlebih dahulu di Package Management.
                  </div>
                ) : (
                  <div className="relative">
                    <select
                      value={formPackageId}
                      onChange={(e) => setFormPackageId(e.target.value)}
                      className="w-full appearance-none border border-[#e5e0db] rounded-none bg-white px-3 py-2 pr-8 text-xs text-[#24140b] focus:outline-none focus:border-[#f5a638] cursor-pointer"
                    >
                      <option value="">Pilih package...</option>
                      {packages.map((pkg) => {
                        const isUsed = usedPackageIds.has(pkg.id);
                        const statusSuffix =
                          pkg.status === "inactive" ? " [Nonaktif]" : "";
                        const usedSuffix = isUsed ? " (Sudah punya katalog)" : "";
                        return (
                          <option
                            key={pkg.id}
                            value={String(pkg.id)}
                            disabled={isUsed}
                          >
                            {pkg.name} · {formatIDR(pkg.price)} · {pkg.invitation_quota} quota
                            {statusSuffix}
                            {usedSuffix}
                          </option>
                        );
                      })}
                    </select>
                    <svg
                      className="w-3.5 h-3.5 text-[#5e544d] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </div>
                )}
              </div>

              {/* Deskripsi */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold text-[#24140b]">
                    Deskripsi <span className="text-[#dc2626]">*</span>
                  </label>
                  <span className="text-[10px] text-[#8c827a]">
                    {formDescription.length}/300
                  </span>
                </div>
                <textarea
                  rows={3}
                  maxLength={300}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Ringkasan singkat isi katalog atau gaya tema yang ditawarkan"
                  className="w-full border border-[#e5e0db] rounded-none px-3 py-2 text-xs text-[#24140b] placeholder:text-[#8c827a] focus:outline-none focus:border-[#f5a638] resize-none"
                />
              </div>

              {/* Flyer Katalog */}
              <div>
                <label className="block text-xs font-bold text-[#24140b] mb-1.5">
                  Flyer Katalog{" "}
                  <span className="font-normal text-[#8c827a]">
                    (PNG, JPEG, WebP · maks. 5 MB)
                  </span>{" "}
                  {!editingCatalog && <span className="text-[#dc2626]">*</span>}
                </label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/jpg,image/webp"
                  onChange={handleFlyerChange}
                  className="hidden"
                />
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-2 px-3.5 py-2 border border-[#e5e0db] bg-white hover:bg-[#faf8f5] text-xs font-bold text-[#24140b] rounded-none cursor-pointer"
                  >
                    <svg
                      className="w-3.5 h-3.5 text-[#5e544d]"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
                      />
                    </svg>
                    {editingCatalog ? "Ganti File Flyer" : "Pilih File Flyer"}
                  </button>
                  <span className="text-[11px] text-[#8c827a] truncate max-w-[260px]">
                    {formFlyerName || "Belum ada file dipilih."}
                  </span>
                  {formFlyerFile && (
                    <button
                      type="button"
                      onClick={() => {
                        revokeLocalPreviewUrl();
                        setFormFlyerFile(null);
                        if (editingCatalog) {
                          const existing = getCatalogFlyerSrc(editingCatalog);
                          setFormFlyerPreviewUrl(existing);
                          setFormFlyerName(existing ? "Flyer tersimpan di server" : "");
                        } else {
                          setFormFlyerPreviewUrl("");
                          setFormFlyerName("");
                        }
                        if (fileInputRef.current) fileInputRef.current.value = "";
                      }}
                      className="text-[11px] font-semibold text-[#b91c1c] hover:underline cursor-pointer"
                    >
                      Batalkan file baru
                    </button>
                  )}
                </div>
              </div>

              {/* Submit & Reset */}
              <div className="pt-2 flex flex-wrap items-center gap-2.5">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-4 py-2 text-xs font-bold bg-[#24140b] hover:bg-[#3a2012] disabled:opacity-60 text-white rounded-none cursor-pointer"
                >
                  {isSaving
                    ? "Menyimpan..."
                    : editingCatalog
                    ? "Simpan Perubahan"
                    : "Simpan Katalog"}
                </button>
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={resetForm}
                  className="px-4 py-2 text-xs font-semibold border border-[#e5e0db] bg-white hover:bg-[#faf8f5] text-[#24140b] rounded-none cursor-pointer"
                >
                  Reset Form
                </button>
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => {
                    setShowFormView(false);
                    resetForm();
                  }}
                  className="px-4 py-2 text-xs font-semibold border border-[#e5e0db] bg-white hover:bg-[#faf8f5] text-[#5e544d] rounded-none cursor-pointer"
                >
                  Batal
                </button>
              </div>
            </div>

            {/* KOLOM KANAN: PRATINJAU FLYER & PACKAGE */}
            <div className="lg:col-span-5">
              <div className="border border-[#e5e0db] bg-[#faf8f5] p-4 space-y-3.5 h-full flex flex-col justify-between">
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-xs font-bold text-[#24140b]">
                        Pratinjau Flyer & Package
                      </h3>
                      <p className="text-[10px] text-[#8c827a]">
                        Menyesuaikan dengan flyer dan package yang dipilih.
                      </p>
                    </div>
                    <span className="text-[10px] font-semibold text-[#8c827a] shrink-0">
                      {selectedFormPkg ? selectedFormPkg.name : "Belum dipilih"}
                    </span>
                  </div>

                  <div>
                    <span className="block text-[11px] font-semibold text-[#24140b] mb-1.5">
                      Pratinjau Flyer
                    </span>
                    <div className="w-full h-56 bg-white border border-[#e5e0db] flex items-center justify-center overflow-hidden p-2">
                      {formFlyerPreviewUrl ? (
                        <img
                          src={formFlyerPreviewUrl}
                          alt="Pratinjau Flyer"
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <p className="text-[11px] text-[#8c827a] text-center px-4">
                          Unggah file flyer untuk melihat pratinjau di sini.
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div>
                  <span className="block text-[11px] font-semibold text-[#24140b] mb-1.5">
                    Informasi Package Terpilih
                  </span>
                  {selectedFormPkg ? (
                    <div className="border border-[#e5e0db] bg-white px-3 py-2.5 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <span className="text-xs font-bold text-[#24140b] block truncate">
                          {selectedFormPkg.name}
                        </span>
                        <span className="text-[10px] text-[#8c827a]">
                          {formatTierLabel(selectedFormPkg.allowed_template_tiers)} ·{" "}
                          {selectedFormPkg.invitation_quota} invitation
                        </span>
                      </div>
                      <span className="text-xs font-extrabold text-[#24140b] shrink-0">
                        {formatIDR(selectedFormPkg.price)}
                      </span>
                    </div>
                  ) : (
                    <div className="border border-dashed border-[#ded7ce] bg-white px-3 py-3 text-center">
                      <p className="text-[11px] font-bold text-[#24140b]">
                        Package belum dipilih
                      </p>
                      <p className="text-[10px] text-[#8c827a] mt-0.5">
                        Pilih package terlebih dahulu untuk menghubungkan katalog.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </form>
        </div>
      ) : (
        /* HALAMAN UTAMA: 3 SUMMARY CARDS + DAFTAR KATALOG */
        <>
          {/* 2. SUMMARY CARDS */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="bg-white border border-[#e5e0db] rounded-none p-4 flex flex-col justify-between">
              <span className="text-xs text-neutral-500 font-medium block">
                Total katalog
              </span>
              <div className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-1 tracking-tight">
                {loadingCatalogs ? "..." : catalogs.length}
              </div>
            </div>

            <div className="bg-white border border-[#e5e0db] rounded-none p-4 flex flex-col justify-between">
              <span className="text-xs text-neutral-500 font-medium block">
                Katalog aktif
              </span>
              <div className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-1 tracking-tight">
                {loadingCatalogs ? "..." : activeCatalogsCount}
              </div>
            </div>

            <div className="bg-white border border-[#e5e0db] rounded-none p-4 flex flex-col justify-between">
              <span className="text-xs text-neutral-500 font-medium block">
                Package terhubung
              </span>
              <div className="text-2xl sm:text-3xl font-extrabold text-[#24140b] mt-1 tracking-tight">
                {loadingCatalogs ? "..." : linkedPackagesCount}
              </div>
            </div>
          </div>

          {catalogsError && (
            <div className="bg-[#fef2f2] border border-[#fecaca] px-4 py-3 flex items-center justify-between gap-3 text-xs text-[#b91c1c]">
              <span>{catalogsError}</span>
              <button
                type="button"
                onClick={() => void loadCatalogs()}
                className="px-3 py-1 font-bold border border-[#fecaca] bg-white hover:bg-[#fef2f2] text-[#b91c1c] cursor-pointer shrink-0"
              >
                Coba Lagi
              </button>
            </div>
          )}

          {/* 3. DAFTAR KATALOG */}
          <div className="bg-white border border-[#e5e0db] rounded-none p-4 sm:p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-[#24140b]">Daftar Katalog</h2>
                <p className="text-[11px] text-[#8c827a] mt-0.5">
                  {loadingCatalogs
                    ? "Memuat katalog dari database..."
                    : `${filteredCatalogs.length} dari ${catalogs.length} katalog ditampilkan`}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative w-full sm:w-56">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari katalog atau package"
                    className="w-full bg-white border border-[#e5e0db] rounded-none pl-3 pr-8 py-1.5 text-xs text-[#24140b] placeholder:text-[#8c827a] focus:outline-none focus:border-[#f5a638]"
                  />
                  <svg
                    className="w-3.5 h-3.5 text-[#8c827a] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                </div>

                <div className="relative min-w-[140px]">
                  <select
                    value={statusFilter}
                    onChange={(e) =>
                      setStatusFilter(
                        e.target.value as "Semua status" | "Aktif" | "Nonaktif"
                      )
                    }
                    className="w-full appearance-none px-3 py-1.5 pr-8 border border-[#e5e0db] rounded-none bg-white text-xs text-[#24140b] focus:outline-none focus:border-[#f5a638] cursor-pointer"
                  >
                    <option value="Semua status">Semua status</option>
                    <option value="Aktif">Aktif</option>
                    <option value="Nonaktif">Nonaktif</option>
                  </select>
                  <svg
                    className="w-3.5 h-3.5 text-[#5e544d] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </div>
              </div>
            </div>

            {loadingCatalogs ? (
              <div className="py-12 text-center text-xs text-[#8c827a]">
                Memuat daftar katalog...
              </div>
            ) : filteredCatalogs.length === 0 ? (
              <div className="border border-dashed border-[#ded7ce] bg-[#faf8f5] py-10 px-4 text-center">
                <p className="text-xs font-semibold text-[#24140b]">
                  {catalogs.length === 0
                    ? "Belum ada katalog yang dibuat"
                    : "Tidak ada katalog yang cocok dengan pencarian"}
                </p>
                <p className="text-[11px] text-[#8c827a] mt-1">
                  {catalogs.length === 0
                    ? "Klik tombol + Create Katalog di atas untuk membuat katalog pertama."
                    : "Ubah kata kunci atau filter status untuk melihat katalog lain."}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto border border-[#e5e0db]">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#f5a638] text-[#24140b] text-xs font-bold">
                      <th className="py-2.5 px-4">Katalog</th>
                      <th className="py-2.5 px-4 whitespace-nowrap">Package</th>
                      <th className="py-2.5 px-4 whitespace-nowrap">Dibuat</th>
                      <th className="py-2.5 px-4 whitespace-nowrap">Status</th>
                      <th className="py-2.5 px-4 text-right whitespace-nowrap">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#f0ece7] text-xs">
                    {filteredCatalogs.map((item) => {
                      const isActive = item.status === "active";
                      const flyerSrc = getCatalogFlyerSrc(item);
                      const pkgInfo = packagesById.get(item.package_id);
                      const isBusy = togglingId === item.id;

                      return (
                        <tr key={item.id} className="hover:bg-[#faf8f5] transition-colors">
                          <td className="py-3 px-4">
                            <div className="flex items-start gap-3 min-w-[260px] max-w-[460px]">
                              <button
                                type="button"
                                onClick={() => setPreviewCatalog(item)}
                                className="w-12 h-14 bg-[#f5efe6] border border-[#e5e0db] shrink-0 overflow-hidden cursor-pointer flex items-center justify-center"
                                title="Klik untuk pratinjau flyer"
                              >
                                {flyerSrc ? (
                                  <img
                                    src={flyerSrc}
                                    alt={item.name}
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <span className="text-[9px] font-semibold text-[#8c827a] text-center px-1">
                                    No Flyer
                                  </span>
                                )}
                              </button>
                              <div className="min-w-0">
                                <p className="font-bold text-[#24140b] text-xs leading-snug">
                                  {item.name}
                                </p>
                                <p className="text-[11px] text-[#5e544d] mt-0.5 line-clamp-2 leading-relaxed">
                                  {item.description || "Tanpa deskripsi."}
                                </p>
                                {item.orders_count > 0 && (
                                  <span className="inline-block mt-1 text-[10px] font-semibold text-[#92400e] bg-[#fef3c7] border border-[#fde68a] px-1.5 py-0.5">
                                    {item.orders_count} pesanan masuk
                                  </span>
                                )}
                              </div>
                            </div>
                          </td>

                          <td className="py-3 px-4 whitespace-nowrap">
                            <span className="font-bold text-[#24140b] block">
                              {item.package_name}
                            </span>
                            <span className="text-[10px] text-[#8c827a] block">
                              {formatIDR(item.package_price)}
                              {pkgInfo ? ` · ${pkgInfo.invitation_quota} quota` : ""}
                            </span>
                            <span className="text-[10px] text-[#8c827a] block">
                              {formatTierLabel(item.allowed_template_tiers)}
                            </span>
                          </td>

                          <td className="py-3 px-4 whitespace-nowrap text-[#5e544d]">
                            {formatDateID(item.created_at)}
                          </td>

                          <td className="py-3 px-4 whitespace-nowrap">
                            <span className="inline-flex items-center gap-1.5 font-semibold text-xs text-[#24140b]">
                              <span
                                className={`w-2 h-2 rounded-full ${
                                  isActive ? "bg-[#15803d]" : "bg-[#dc2626]"
                                }`}
                              />
                              {isActive ? "Aktif" : "Nonaktif"}
                            </span>
                          </td>

                          <td className="py-3 px-4 whitespace-nowrap text-right">
                            <div className="inline-flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => setPreviewCatalog(item)}
                                className="px-2.5 py-1 text-[11px] font-semibold border border-[#e5e0db] bg-white hover:bg-[#faf8f5] text-[#24140b] rounded-none cursor-pointer"
                              >
                                Pratinjau
                              </button>
                              <button
                                type="button"
                                onClick={() => openEditForm(item)}
                                className="px-2.5 py-1 text-[11px] font-semibold border border-[#e5e0db] bg-white hover:bg-[#faf8f5] text-[#24140b] rounded-none cursor-pointer"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => void handleToggleStatus(item)}
                                className={`px-2.5 py-1 text-[11px] font-semibold rounded-none cursor-pointer disabled:opacity-60 ${
                                  isActive
                                    ? "bg-[#24140b] hover:bg-[#3a2012] text-white"
                                    : "bg-[#15803d] hover:bg-[#166534] text-white"
                                }`}
                              >
                                {isBusy
                                  ? "..."
                                  : isActive
                                  ? "Nonaktifkan"
                                  : "Aktifkan"}
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(item)}
                                className="px-2.5 py-1 text-[11px] font-semibold border border-[#fecaca] bg-[#fef2f2] hover:bg-[#fee2e2] text-[#b91c1c] rounded-none cursor-pointer"
                              >
                                Hapus
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {/* 5. FLYER PREVIEW MODAL */}
      {previewCatalog && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          onClick={() => setPreviewCatalog(null)}
        >
          <div
            className="bg-white border border-[#e5e0db] rounded-none w-full max-w-2xl overflow-hidden shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-[#e5e0db] flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-[#24140b]">
                  {previewCatalog.name}
                </h3>
                <p className="text-[11px] text-[#8c827a]">
                  {previewCatalog.package_name} · {formatIDR(previewCatalog.package_price)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewCatalog(null)}
                className="text-xs text-[#8c827a] hover:text-[#24140b] px-2 py-1 cursor-pointer"
              >
                ✕
              </button>
            </div>
            <div className="p-4 bg-[#faf8f5] flex items-center justify-center max-h-[75vh] overflow-auto">
              {getCatalogFlyerSrc(previewCatalog) ? (
                <img
                  src={getCatalogFlyerSrc(previewCatalog)}
                  alt={previewCatalog.name}
                  className="max-w-full max-h-[65vh] object-contain border border-[#e5e0db] bg-white"
                />
              ) : (
                <div className="py-12 px-6 text-center text-xs text-[#8c827a]">
                  Katalog ini belum memiliki gambar flyer. Klik Edit untuk mengunggah flyer.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 6. DELETE CONFIRMATION MODAL */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#e5e0db] rounded-none w-full max-w-sm p-5 space-y-4 shadow-xl">
            <div>
              <h3 className="text-sm font-bold text-[#24140b]">Hapus Katalog?</h3>
              <p className="text-xs text-[#5e544d] mt-1">
                Katalog <span className="font-bold text-[#24140b]">{deleteTarget.name}</span>{" "}
                akan dihapus dari database.
              </p>
              {deleteTarget.orders_count > 0 && (
                <p className="text-[11px] text-[#b91c1c] bg-[#fef2f2] border border-[#fecaca] px-2.5 py-2 mt-2">
                  Katalog ini memiliki {deleteTarget.orders_count} pesanan client. Backend akan menolak penghapusan untuk menjaga riwayat pesanan — gunakan tombol Nonaktifkan sebagai gantinya.
                </p>
              )}
            </div>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setDeleteTarget(null)}
                className="px-3.5 py-1.5 text-xs font-semibold border border-[#e5e0db] bg-white hover:bg-[#faf8f5] text-[#24140b] rounded-none cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => void handleConfirmDelete()}
                className="px-3.5 py-1.5 text-xs font-bold bg-[#dc2626] hover:bg-[#b91c1c] disabled:opacity-60 text-white rounded-none cursor-pointer"
              >
                {isDeleting ? "Menghapus..." : "Hapus"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
