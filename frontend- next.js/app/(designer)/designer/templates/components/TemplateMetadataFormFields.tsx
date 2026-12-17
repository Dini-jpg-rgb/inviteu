"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Film, Image as ImageIcon, Trash2 } from "lucide-react";
import { App as AntdApp, Button, Input, Segmented, Select } from "antd";
import {
  BackendTemplateCategory,
  fetchTemplateCategories,
  fetchTemplateStyles,
} from "@/lib/templates-api";
import { LocalDesignerTemplate } from "../../DesignerTemplatesContext";
import {
  DesignerTierKey,
  TIER_OPTIONS,
} from "../../utils/tierUtils";

const { TextArea } = Input;

export interface TemplateMetadataFormState {
  title: string;
  category: string;
  categoryId?: number;
  themeName: string;
  tierKey: DesignerTierKey;
  description: string;
  thumbnailPreview: string | null;
  bgMediaMode: "none" | "image" | "video";
  bgImageFile: File | null;
  bgImagePreviewUrl: string | null;
  bgImageFileName: string;
  bgVideoFile: File | null;
  bgVideoPreviewUrl: string | null;
  bgVideoFileName: string;
}

interface TemplateMetadataFormFieldsProps {
  value: TemplateMetadataFormState;
  onChange: (patch: Partial<TemplateMetadataFormState>) => void;
  existingTemplates: LocalDesignerTemplate[];
  validated?: boolean;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function TemplateMetadataFormFields({
  value,
  onChange,
  existingTemplates,
  validated = false,
}: TemplateMetadataFormFieldsProps) {
  const { message } = AntdApp.useApp();
  const [themeSearchText, setThemeSearchText] = useState("");
  const [customThemes, setCustomThemes] = useState<string[]>([]);
  const [dbCategories, setDbCategories] = useState<BackendTemplateCategory[]>([]);
  const [dbStyles, setDbStyles] = useState<string[]>([]);

  const thumbnailInputRef = useRef<HTMLInputElement | null>(null);
  const bgImageInputRef = useRef<HTMLInputElement | null>(null);
  const bgVideoInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      fetchTemplateCategories(controller.signal).catch(() => []),
      fetchTemplateStyles(undefined, controller.signal).catch(() => []),
    ]).then(([cats, styles]) => {
      if (controller.signal.aborted) return;
      setDbCategories(cats);
      setDbStyles(styles);
      if (cats.length > 0 && !value.categoryId) {
        const matched =
          cats.find(
            (c) =>
              c.name.toLowerCase() === (value.category || "").toLowerCase() ||
              c.slug.toLowerCase() === (value.category || "").toLowerCase()
          ) || cats[0];
        onChange({ category: matched.name, categoryId: matched.id });
      }
    });
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const categoryOptions = useMemo(() => {
    if (dbCategories.length > 0) {
      return dbCategories.map((c) => ({
        value: c.name,
        label: c.slug === "wedding" ? "Undangan Pernikahan (Wedding)" : c.name,
      }));
    }
    return [{ value: value.category || "Wedding", label: "Undangan Pernikahan (Wedding)" }];
  }, [dbCategories, value.category]);

  const themeOptions = useMemo(() => {
    const existing = (existingTemplates || [])
      .map((t) => t.style || t.themeCategory)
      .filter((cat): cat is string => Boolean(cat && cat.trim()));

    const allNames = [...dbStyles, ...existing, ...customThemes];
    if (value.themeName?.trim()) allNames.push(value.themeName.trim());

    const unique: Array<{ value: string; label: string }> = [];
    allNames.forEach((raw) => {
      const name = raw.trim();
      if (
        name &&
        !unique.some((u) => u.value.toLowerCase() === name.toLowerCase())
      ) {
        unique.push({ value: name, label: name });
      }
    });
    return unique;
  }, [dbStyles, existingTemplates, customThemes, value.themeName]);

  const displayedThemeOptions = useMemo(() => {
    const trimmed = themeSearchText.trim();
    if (!trimmed) return themeOptions;
    const exists = themeOptions.some(
      (opt) => opt.value.toLowerCase() === trimmed.toLowerCase()
    );
    if (!exists) {
      return [
        ...themeOptions,
        { value: trimmed, label: `+ Buat Tema: "${trimmed}"` },
      ];
    }
    return themeOptions;
  }, [themeOptions, themeSearchText]);

  const handleSelectTheme = (selectedVal: string) => {
    const trimmed = selectedVal.trim();
    const existing = themeOptions.find(
      (opt) => opt.value.toLowerCase() === trimmed.toLowerCase()
    );
    if (existing) {
      onChange({ themeName: existing.value });
    } else {
      setCustomThemes((prev) => [...prev, trimmed]);
      onChange({ themeName: trimmed });
    }
    setThemeSearchText("");
  };

  const handleSelectTier = (nextTier: DesignerTierKey) => {
    const patch: Partial<TemplateMetadataFormState> = { tierKey: nextTier };
    if (nextTier === "tier_1") {
      patch.bgMediaMode = "none";
    } else if (nextTier === "tier_2" && value.bgMediaMode === "video") {
      patch.bgMediaMode = value.bgImagePreviewUrl ? "image" : "none";
    }
    onChange(patch);
  };

  const handleThumbnailSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const validExts = [".jpg", ".jpeg", ".png", ".webp"];
    const ext = "." + (file.name.split(".").pop()?.toLowerCase() || "");
    if (!validExts.includes(ext)) {
      message.error("Format thumbnail harus JPG, PNG, atau WebP.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      message.error("Ukuran thumbnail maksimal 2 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      onChange({ thumbnailPreview: event.target?.result as string });
    };
    reader.readAsDataURL(file);
  };

  const handleBgImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const validExts = [".jpg", ".jpeg", ".png", ".webp"];
    const ext = "." + (file.name.split(".").pop()?.toLowerCase() || "");
    if (!validExts.includes(ext)) {
      message.error("Format background foto harus JPG, PNG, atau WebP.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      message.error("Ukuran background foto maksimal 5 MB.");
      return;
    }
    if (value.bgImagePreviewUrl && value.bgImagePreviewUrl.startsWith("blob:")) {
      URL.revokeObjectURL(value.bgImagePreviewUrl);
    }
    const objectUrl = URL.createObjectURL(file);
    onChange({
      bgImageFile: file,
      bgImagePreviewUrl: objectUrl,
      bgImageFileName: file.name,
      bgMediaMode: "image",
    });
    message.success("Background foto siap digunakan.");
  };

  const handleBgVideoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const validExts = [".mp4", ".webm", ".mov"];
    const ext = "." + (file.name.split(".").pop()?.toLowerCase() || "");
    if (!validExts.includes(ext) && !file.type.startsWith("video/")) {
      message.error("Format background video harus MP4, WebM, atau MOV.");
      return;
    }
    if (file.size > 50 * 1024 * 1024) {
      message.error("Ukuran file video maksimal 50 MB.");
      return;
    }
    if (value.bgVideoPreviewUrl && value.bgVideoPreviewUrl.startsWith("blob:")) {
      URL.revokeObjectURL(value.bgVideoPreviewUrl);
    }
    const objectUrl = URL.createObjectURL(file);
    onChange({
      bgVideoFile: file,
      bgVideoPreviewUrl: objectUrl,
      bgVideoFileName: file.name,
      bgMediaMode: "video",
    });
    message.success(`Video "${file.name}" siap digunakan sebagai background.`);
  };

  const clearBgImage = () => {
    if (value.bgImagePreviewUrl && value.bgImagePreviewUrl.startsWith("blob:")) {
      URL.revokeObjectURL(value.bgImagePreviewUrl);
    }
    onChange({
      bgImageFile: null,
      bgImagePreviewUrl: null,
      bgImageFileName: "",
      bgMediaMode: "none",
    });
  };

  const clearBgVideo = () => {
    if (value.bgVideoPreviewUrl && value.bgVideoPreviewUrl.startsWith("blob:")) {
      URL.revokeObjectURL(value.bgVideoPreviewUrl);
    }
    onChange({
      bgVideoFile: null,
      bgVideoPreviewUrl: null,
      bgVideoFileName: "",
      bgMediaMode: "none",
    });
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* Nama Template */}
      <div className="space-y-1.5 md:col-span-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-[#24140B]">
            Nama Template <span className="text-[#B42318]">*</span>
          </label>
          <span className="text-[11px] text-[#7A6C61]">
            {value.title.length}/80
          </span>
        </div>
        <Input
          placeholder="Contoh: Floral Elegance"
          maxLength={80}
          value={value.title}
          onChange={(e) => onChange({ title: e.target.value })}
          status={validated && !value.title.trim() ? "error" : ""}
        />
      </div>

      {/* Jenis Undangan / Kategori (dari DB) */}
      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-[#24140B] block">
          Jenis Undangan <span className="text-[#B42318]">*</span>
        </label>
        <Select
          value={value.category}
          onChange={(category) => {
            const matched = dbCategories.find((c) => c.name === category);
            onChange({ category, categoryId: matched?.id });
          }}
          options={categoryOptions}
          className="w-full"
        />
      </div>

      {/* Tema */}
      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-[#24140B] block">
          Tema <span className="text-[#B42318]">*</span>
        </label>
        <Select
          showSearch
          placeholder="Pilih atau ketik tema baru"
          value={value.themeName || undefined}
          searchValue={themeSearchText}
          onSearch={setThemeSearchText}
          onChange={handleSelectTheme}
          options={displayedThemeOptions}
          status={validated && !value.themeName.trim() ? "error" : ""}
          className="w-full"
          filterOption={(input, option) =>
            (option?.value ?? "").toLowerCase().includes(input.toLowerCase())
          }
        />
      </div>

      {/* Tier Selector (Tier 1, Tier 2, Tier 3 saja — tanpa subteks panjang) */}
      <div className="space-y-2.5 md:col-span-2">
        <label className="text-xs font-semibold text-[#24140B] block">
          Tier <span className="text-[#B42318]">*</span>
        </label>
        <div className="grid grid-cols-3 gap-2">
          {TIER_OPTIONS.map((opt) => {
            const active = value.tierKey === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => handleSelectTier(opt.value)}
                className={`h-9 rounded-md border px-3 text-xs font-semibold transition-colors cursor-pointer flex items-center justify-center ${
                  active
                    ? "border-[#361E10] bg-[#361E10] text-white"
                    : "border-[#DFD7CD] bg-white text-[#24140B] hover:border-[#D98218]"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <input
          ref={bgImageInputRef}
          type="file"
          accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
          onChange={handleBgImageSelect}
          className="hidden"
        />
        <input
          ref={bgVideoInputRef}
          type="file"
          accept=".mp4,.webm,.mov,video/mp4,video/webm,video/quicktime"
          onChange={handleBgVideoSelect}
          className="hidden"
        />

        {/* Media Background Panel (hanya tampil untuk Tier 2 & Tier 3) */}
        {value.tierKey === "tier_2" && (
          <div className="rounded-md border border-[#E4DDD4] bg-[#FAF6F0] p-3 space-y-2">
            <span className="text-xs font-semibold text-[#24140B] block">
              Background Foto / Gambar
            </span>
            {value.bgImagePreviewUrl ? (
              <div className="flex items-center gap-3 rounded border border-[#E4DDD4] bg-white p-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={value.bgImagePreviewUrl}
                  alt="Background Foto"
                  className="w-14 h-10 rounded-xs object-cover border border-[#E4DDD4] shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-semibold text-[#24140B] truncate">
                    {value.bgImageFileName || value.bgImageFile?.name || "Background Foto"}
                  </div>
                  {value.bgImageFile && (
                    <div className="text-[11px] text-[#7A6C61]">
                      {formatFileSize(value.bgImageFile.size)}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <Button size="small" onClick={() => bgImageInputRef.current?.click()}>
                    Ganti
                  </Button>
                  <Button
                    size="small"
                    danger
                    icon={<Trash2 size={12} />}
                    onClick={clearBgImage}
                  />
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => bgImageInputRef.current?.click()}
                className="w-full rounded border border-dashed border-[#CDB9A2] bg-white hover:bg-[#FFF9F0] px-3 py-2 text-xs font-semibold text-[#24140B] flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <ImageIcon size={14} className="text-[#D98218]" />
                <span>Unggah Background Foto (JPG, PNG, WebP)</span>
              </button>
            )}
          </div>
        )}

        {value.tierKey === "tier_3" && (
          <div className="rounded-md border border-[#E4DDD4] bg-[#FAF6F0] p-3 space-y-2.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-xs font-semibold text-[#24140B]">
                Media Background
              </span>
              <Segmented
                size="small"
                value={value.bgMediaMode}
                onChange={(val) =>
                  onChange({ bgMediaMode: val as "none" | "image" | "video" })
                }
                options={[
                  { value: "none", label: "Bawaan" },
                  {
                    value: "image",
                    icon: <ImageIcon size={12} />,
                    label: "Foto",
                  },
                  {
                    value: "video",
                    icon: <Film size={12} />,
                    label: "Video",
                  },
                ]}
              />
            </div>

            {value.bgMediaMode === "image" &&
              (value.bgImagePreviewUrl ? (
                <div className="flex items-center gap-3 rounded border border-[#E4DDD4] bg-white p-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={value.bgImagePreviewUrl}
                    alt="Background Foto"
                    className="w-14 h-10 rounded-xs object-cover border border-[#E4DDD4] shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-semibold text-[#24140B] truncate">
                      {value.bgImageFileName || value.bgImageFile?.name || "Background Foto"}
                    </div>
                    {value.bgImageFile && (
                      <div className="text-[11px] text-[#7A6C61]">
                        {formatFileSize(value.bgImageFile.size)}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <Button size="small" onClick={() => bgImageInputRef.current?.click()}>
                      Ganti
                    </Button>
                    <Button
                      size="small"
                      danger
                      icon={<Trash2 size={12} />}
                      onClick={clearBgImage}
                    />
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => bgImageInputRef.current?.click()}
                  className="w-full rounded border border-dashed border-[#CDB9A2] bg-white hover:bg-[#FFF9F0] px-3 py-2 text-xs font-semibold text-[#24140B] flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <ImageIcon size={14} className="text-[#D98218]" />
                  <span>Unggah Background Foto (JPG, PNG, WebP)</span>
                </button>
              ))}

            {value.bgMediaMode === "video" &&
              (value.bgVideoPreviewUrl ? (
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 rounded border border-[#E4DDD4] bg-white p-2">
                  <video
                    src={value.bgVideoPreviewUrl}
                    muted
                    loop
                    autoPlay
                    playsInline
                    className="w-24 h-14 rounded-xs object-cover border border-[#E4DDD4] bg-black shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-semibold text-[#24140B] truncate">
                      {value.bgVideoFileName || value.bgVideoFile?.name || "Background Video"}
                    </div>
                    {value.bgVideoFile && (
                      <div className="text-[11px] text-[#7A6C61]">
                        {formatFileSize(value.bgVideoFile.size)}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <Button size="small" onClick={() => bgVideoInputRef.current?.click()}>
                      Ganti
                    </Button>
                    <Button
                      size="small"
                      danger
                      icon={<Trash2 size={12} />}
                      onClick={clearBgVideo}
                    />
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => bgVideoInputRef.current?.click()}
                  className="w-full rounded border border-dashed border-[#D98218] bg-white hover:bg-[#FFF9F0] px-3 py-2.5 text-xs font-semibold text-[#24140B] flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Film size={14} className="text-[#D98218]" />
                  <span>Upload File Video Background (.mp4, .webm, .mov)</span>
                </button>
              ))}
          </div>
        )}
      </div>

      {/* Deskripsi */}
      <div className="space-y-1.5 md:col-span-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-[#24140B]">
            Deskripsi <span className="text-[#B42318]">*</span>
          </label>
          <span className="text-[11px] text-[#7A6C61]">
            {value.description.length}/300
          </span>
        </div>
        <TextArea
          rows={2}
          placeholder="Ringkasan konsep visual template..."
          maxLength={300}
          value={value.description}
          onChange={(e) => onChange({ description: e.target.value })}
          status={validated && !value.description.trim() ? "error" : ""}
        />
      </div>

      {/* Thumbnail */}
      <div className="space-y-1.5 md:col-span-2">
        <label className="text-xs font-semibold text-[#24140B] block">
          Thumbnail (Opsional)
        </label>
        <div className="flex items-center gap-3.5">
          <div
            onClick={() => thumbnailInputRef.current?.click()}
            className="w-24 h-20 border border-dashed border-[#CDB9A2] hover:border-[#F5A638] rounded-md bg-[#FAF6F0] flex flex-col items-center justify-center cursor-pointer transition-colors relative overflow-hidden shrink-0"
          >
            <input
              ref={thumbnailInputRef}
              type="file"
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              onChange={handleThumbnailSelect}
              className="hidden"
            />
            {value.thumbnailPreview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={value.thumbnailPreview}
                alt="Thumbnail"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="text-center p-1">
                <ImageIcon size={16} className="mx-auto text-[#D98218]" />
                <span className="text-[10px] text-[#7A6C61] block mt-0.5">
                  Pilih Foto
                </span>
              </div>
            )}
          </div>

          <div className="text-[11px] text-[#7A6C61] space-y-1">
            <div>Format JPG, PNG, atau WebP · Maks. 2 MB.</div>
            {value.thumbnailPreview && (
              <Button
                size="small"
                danger
                icon={<Trash2 size={12} />}
                onClick={() => onChange({ thumbnailPreview: null })}
              >
                Hapus Thumbnail
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
