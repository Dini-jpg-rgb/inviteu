"use client";

import React, {
  useState,
  useRef,
  useMemo,
  useEffect,
  useCallback,
} from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  App as AntdApp,
  Button,
  Input,
  Segmented,
  Tag,
  Modal,
  Empty,
} from "antd";
import {
  ArrowLeft,
  Save,
  RotateCcw,
  Music,
  Upload,
  Trash2,
  Play,
  Pause,
  Smartphone,
  Tablet,
  Monitor,
  Image as ImageIcon,
  FileText,
  Sliders,
  CheckCircle2,
  Video,
  Layers,
  Heart,
  Calendar,
  MapPin,
  ExternalLink,
} from "lucide-react";
import {
  LocalDesignerTemplate,
  TemplateBackgroundMedia,
  useDesignerTemplates,
} from "@/app/(designer)/designer/DesignerTemplatesContext";
import {
  getTierLabel,
  normalizeTierKey,
  TIER_CAPABILITIES,
} from "@/app/(designer)/designer/utils/tierUtils";
import {
  TemplateMetadataFormFields,
  TemplateMetadataFormState,
} from "../../components/TemplateMetadataFormFields";
import { UnifiedTemplatePreview } from "@/components/designer/preview/UnifiedTemplatePreview";
import {
  applySimulationDataToHtml,
  applyPhotoOverridesToHtml,
  applyMapOverridesToHtml,
  getTemplatePhotoSlots,
  TemplatePhotoSlot,
  getTemplateTextSlots,
  TemplateTextSlot,
  getTemplateMapSlots,
  TemplateMapSlot,
} from "@/components/designer/preview/preview-utils";
import { formatByteSize } from "@/lib/asset-safety";
import { saveMediaBlobToIndexedDB } from "@/lib/designer-storage";

function isValidPhotoUrl(url: string | undefined): boolean {
  if (!url || typeof url !== "string") return false;
  const trimmed = url.trim();
  if (!trimmed || trimmed === "undefined" || trimmed === "null") return false;
  if (trimmed.startsWith("data:image/")) return true;
  if (trimmed.startsWith("blob:")) return true;
  if (trimmed.startsWith("https://")) return true;
  if (
    trimmed.startsWith("http://") &&
    !trimmed.includes("localhost") &&
    !trimmed.includes("127.0.0.1")
  ) {
    return true;
  }
  if (trimmed.startsWith("/") && /\.(jpg|jpeg|png|webp|svg)(\?.*)?$/i.test(trimmed)) {
    return true;
  }
  return false;
}

const BLOCK_METAS: Record<string, { label: string; icon: React.ReactNode }> = {
  cover: { label: "Sampul", icon: <FileText size={13} className="text-[#361E10]" /> },
  couple: { label: "Mempelai", icon: <Heart size={13} className="text-[#361E10]" /> },
  event_details: { label: "Acara", icon: <Calendar size={13} className="text-[#361E10]" /> },
  event: { label: "Acara", icon: <Calendar size={13} className="text-[#361E10]" /> },
  gallery: { label: "Galeri", icon: <ImageIcon size={13} className="text-[#361E10]" /> },
  closing: { label: "Penutup", icon: <CheckCircle2 size={13} className="text-[#361E10]" /> },
  penutup: { label: "Penutup", icon: <CheckCircle2 size={13} className="text-[#361E10]" /> },
};

function buildMetaFromTemplate(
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

type EditorPanelKey = "metadata" | "content" | "audio" | "addons";

export default function TemplateContentEditorPage() {
  const params = useParams();
  const router = useRouter();
  const { message } = AntdApp.useApp();
  const id = typeof params?.id === "string" ? params.id : "";

  const { templates, getTemplate, fetchTemplateDetail, saveTemplate, isInitialized } =
    useDesignerTemplates();

  const template = getTemplate(id);
  const [loadedDetailId, setLoadedDetailId] = useState<string | null>(null);
  const hydratedTemplateIdRef = useRef<number | null>(null);
  const detailLoading =
    Boolean(id) && !template?.backendSectionsLoaded && loadedDetailId !== id;

  // Top Switcher: Metadata (left default) + Edit Isi/Konten + Musik + Add-on
  const [activePanel, setActivePanel] = useState<EditorPanelKey>("metadata");
  const [previewDevice, setPreviewDevice] = useState<"phone" | "tablet" | "desktop">(
    "phone"
  );

  // Metadata state
  const [meta, setMeta] = useState<TemplateMetadataFormState>(() =>
    template
      ? buildMetaFromTemplate(template)
      : {
          title: "",
          category: "Wedding",
          themeName: "",
          tierKey: "tier_1",
          description: "",
          thumbnailPreview: null,
          bgMediaMode: "none",
          bgImageFile: null,
          bgImagePreviewUrl: null,
          bgImageFileName: "",
          bgVideoFile: null,
          bgVideoPreviewUrl: null,
          bgVideoFileName: "",
        }
  );
  const [metaValidated, setMetaValidated] = useState(false);

  // Content & Media state
  const [simulationData, setSimulationData] = useState<Record<string, string>>(
    () => template?.defaultSimulationData || {}
  );
  const [photoOverrides, setPhotoOverrides] = useState<Record<string, string>>(
    () => template?.photoOverrides || {}
  );
  const [mapOverrides, setMapOverrides] = useState<Record<string, string>>(
    () => template?.mapOverrides || {}
  );
  const [audioUrl, setAudioUrl] = useState<string>(
    () => template?.audioUrl || template?.backgroundMusic?.url || ""
  );
  const [audioTitle, setAudioTitle] = useState<string>(
    () => template?.backgroundMusic?.title || (template?.audioUrl ? "Musik Latar" : "")
  );
  const [audioSize, setAudioSize] = useState<number>(
    () => template?.backgroundMusic?.size || 0
  );
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [videoGreetingMode, setVideoGreetingMode] = useState<
    "disabled" | "watermark" | "active"
  >("disabled");
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [saving, setSaving] = useState(false);

  const [activePhotoSlot, setActivePhotoSlot] = useState<string | null>(null);
  const [highlightedSlotKey, setHighlightedSlotKey] = useState<string | null>(null);

  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const audioInputRef = useRef<HTMLInputElement | null>(null);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);
  const highlightTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!id) return;
    let active = true;
    void fetchTemplateDetail(id)
      .then((hydrated) => {
        if (!active || !hydrated) return;
        if (hydratedTemplateIdRef.current !== hydrated.id) {
          hydratedTemplateIdRef.current = hydrated.id;
          setMeta(buildMetaFromTemplate(hydrated));
          setSimulationData(hydrated.defaultSimulationData || {});
          setPhotoOverrides(hydrated.photoOverrides || {});
          setMapOverrides(hydrated.mapOverrides || {});
          setAudioUrl(hydrated.audioUrl || hydrated.backgroundMusic?.url || "");
          setAudioTitle(
            hydrated.backgroundMusic?.title ||
              (hydrated.audioUrl ? "Musik Latar" : "")
          );
          setAudioSize(hydrated.backgroundMusic?.size || 0);
        }
      })
      .finally(() => {
        if (active) setLoadedDetailId(id);
      });
    return () => {
      active = false;
    };
  }, [id, fetchTemplateDetail]);

  const handleMetaChange = useCallback(
    (patch: Partial<TemplateMetadataFormState>) => {
      setMeta((prev) => ({ ...prev, ...patch }));
      setHasUnsavedChanges(true);
    },
    []
  );

  const handleSlotSelect = useCallback((slotKey: string) => {
    if (!slotKey) return;
    setActivePanel("content");
    setHighlightedSlotKey(slotKey);

    if (highlightTimeoutRef.current) clearTimeout(highlightTimeoutRef.current);
    highlightTimeoutRef.current = setTimeout(() => {
      setHighlightedSlotKey(null);
    }, 1500);

    setTimeout(() => {
      const el = document.querySelector(`[data-sidebar-slot="${slotKey}"]`);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 60);
  }, []);

  useEffect(() => {
    return () => {
      if (highlightTimeoutRef.current) clearTimeout(highlightTimeoutRef.current);
    };
  }, []);

  useEffect(() => {
    const onWindowMessage = (e: MessageEvent) => {
      if (e.data && e.data.type === "INVITEU_SELECT_SLOT" && e.data.slotKey) {
        handleSlotSelect(e.data.slotKey);
      }
    };
    window.addEventListener("message", onWindowMessage);
    return () => window.removeEventListener("message", onWindowMessage);
  }, [handleSlotSelect]);

  const photoSlots: TemplatePhotoSlot[] = useMemo(
    () => (template ? getTemplatePhotoSlots(template) : []),
    [template]
  );
  const textSlots: TemplateTextSlot[] = useMemo(
    () => (template ? getTemplateTextSlots(template) : []),
    [template]
  );
  const mapSlots: TemplateMapSlot[] = useMemo(
    () => (template ? getTemplateMapSlots(template) : []),
    [template]
  );

  const groupedTextSlots = useMemo(() => {
    const groups: Record<string, TemplateTextSlot[]> = {};
    for (const slot of textSlots) {
      const key = slot.sectionContext || "cover";
      if (!groups[key]) groups[key] = [];
      groups[key].push(slot);
    }
    return groups;
  }, [textSlots]);

  const handleFieldUpdate = useCallback((fieldKey: string, value: string) => {
    setSimulationData((prev) => ({ ...prev, [fieldKey]: value }));
    setHasUnsavedChanges(true);
  }, []);

  const handleMapUpdate = useCallback((slotKey: string, value: string) => {
    setMapOverrides((prev) => ({ ...prev, [slotKey]: value }));
    setHasUnsavedChanges(true);
  }, []);

  const handlePhotoPick = useCallback((slotKey: string) => {
    setActivePhotoSlot(slotKey);
    if (photoInputRef.current) {
      photoInputRef.current.value = "";
      photoInputRef.current.click();
    }
  }, []);

  const handlePhotoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activePhotoSlot) return;

    const allowedExts = [".jpg", ".jpeg", ".png", ".webp"];
    const ext = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
    if (!allowedExts.includes(ext)) {
      message.error("Format gambar harus JPG, PNG, atau WebP.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      message.error("Ukuran gambar maksimal 5 MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      if (dataUrl) {
        setPhotoOverrides((prev) => ({ ...prev, [activePhotoSlot]: dataUrl }));
        setHasUnsavedChanges(true);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemovePhotoOverride = useCallback((slotKey: string) => {
    setPhotoOverrides((prev) => {
      const next = { ...prev };
      delete next[slotKey];
      return next;
    });
    setHasUnsavedChanges(true);
  }, []);

  const handleAudioFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedExts = [".mp3", ".wav", ".ogg"];
    const ext = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
    if (!allowedExts.includes(ext)) {
      message.error("Format audio harus MP3, WAV, atau OGG.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      message.error("Ukuran audio maksimal 5 MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      if (dataUrl) {
        setAudioUrl(dataUrl);
        setAudioTitle(file.name);
        setAudioSize(file.size);
        setHasUnsavedChanges(true);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleToggleMiniAudio = () => {
    if (!audioPlayerRef.current) return;
    if (isPlayingAudio) {
      audioPlayerRef.current.pause();
      setIsPlayingAudio(false);
    } else {
      audioPlayerRef.current
        .play()
        .then(() => setIsPlayingAudio(true))
        .catch(() => {});
    }
  };

  const handleDeleteAudio = () => {
    if (audioPlayerRef.current) audioPlayerRef.current.pause();
    setIsPlayingAudio(false);
    setAudioUrl("");
    setAudioTitle("");
    setAudioSize(0);
    setHasUnsavedChanges(true);
  };

  const liveBackgroundMedia = useMemo<TemplateBackgroundMedia | undefined>(() => {
    const cap = TIER_CAPABILITIES[meta.tierKey];
    if (cap.allowVideoBackground && meta.bgMediaMode === "video" && meta.bgVideoPreviewUrl) {
      return {
        type: "video",
        url: meta.bgVideoPreviewUrl,
        fileName: meta.bgVideoFileName || meta.bgVideoFile?.name,
        fileSize: meta.bgVideoFile?.size,
        mimeType: meta.bgVideoFile?.type || "video/mp4",
      };
    }
    if (cap.allowImageBackground && meta.bgMediaMode === "image" && meta.bgImagePreviewUrl) {
      return {
        type: "image",
        url: meta.bgImagePreviewUrl,
        fileName: meta.bgImageFileName || meta.bgImageFile?.name,
        fileSize: meta.bgImageFile?.size,
        mimeType: meta.bgImageFile?.type || "image/jpeg",
      };
    }
    return undefined;
  }, [meta]);

  const livePreviewTemplate = useMemo(() => {
    if (!template) return null;
    return {
      ...template,
      name: meta.title.trim() || template.name,
      description: meta.description.trim(),
      category_name: meta.category,
      style: meta.themeName.trim() || template.style,
      packageTier: TIER_CAPABILITIES[meta.tierKey].label,
      backgroundMedia: liveBackgroundMedia,
    };
  }, [template, meta, liveBackgroundMedia]);

  const handleSaveAll = async () => {
    if (!template) return;
    setMetaValidated(true);

    if (!meta.title.trim()) {
      setActivePanel("metadata");
      message.error("Nama template wajib diisi.");
      return;
    }
    if (!meta.themeName.trim()) {
      setActivePanel("metadata");
      message.error("Tema wajib diisi.");
      return;
    }

    setSaving(true);
    try {
      let updatedHtml = template.combinedRawHtml || "";
      if (Object.keys(simulationData).length > 0) {
        updatedHtml = applySimulationDataToHtml(updatedHtml, simulationData);
      }
      if (Object.keys(photoOverrides).length > 0) {
        updatedHtml = applyPhotoOverridesToHtml(updatedHtml, photoOverrides);
      }
      if (Object.keys(mapOverrides).length > 0) {
        updatedHtml = applyMapOverridesToHtml(updatedHtml, mapOverrides);
      }

      const cap = TIER_CAPABILITIES[meta.tierKey];
      let persistedBg: TemplateBackgroundMedia | undefined;
      if (meta.tierKey === "tier_1" || meta.bgMediaMode === "none") {
        persistedBg = undefined;
      } else if (meta.bgMediaMode === "video" && cap.allowVideoBackground) {
        if (meta.bgVideoFile) {
          const saved = await saveMediaBlobToIndexedDB(meta.bgVideoFile, "video");
          persistedBg = {
            type: "video",
            assetId: saved.assetId,
            url: saved.previewUrl,
            fileName: meta.bgVideoFile.name,
            fileSize: meta.bgVideoFile.size,
            mimeType: meta.bgVideoFile.type || "video/mp4",
          };
        } else if (meta.bgVideoPreviewUrl) {
          persistedBg = {
            ...(template.backgroundMedia || {}),
            type: "video",
            url: meta.bgVideoPreviewUrl,
            fileName: meta.bgVideoFileName,
          };
        }
      } else if (meta.bgMediaMode === "image" && cap.allowImageBackground) {
        if (meta.bgImageFile) {
          const saved = await saveMediaBlobToIndexedDB(meta.bgImageFile, "images");
          persistedBg = {
            type: "image",
            assetId: saved.assetId,
            url: saved.previewUrl,
            fileName: meta.bgImageFile.name,
            fileSize: meta.bgImageFile.size,
            mimeType: meta.bgImageFile.type || "image/jpeg",
          };
        } else if (meta.bgImagePreviewUrl) {
          persistedBg = {
            ...(template.backgroundMedia || {}),
            type: "image",
            url: meta.bgImagePreviewUrl,
            fileName: meta.bgImageFileName,
          };
        }
      }

      const hasContentMutation =
        Object.keys(simulationData).length > 0 ||
        Object.keys(photoOverrides).length > 0 ||
        Object.keys(mapOverrides).length > 0;

      await saveTemplate(
        {
          id: String(template.id),
          category_id: meta.categoryId ?? template.category_id,
          name: meta.title.trim(),
          slug: template.slug,
          description: meta.description.trim(),
          category_name: meta.category,
          style: meta.themeName.trim(),
          themeCategory: meta.themeName.trim(),
          packageTier: cap.label,
          thumbnail: meta.thumbnailPreview || template.thumbnail,
          primaryColor: template.primaryColor,
          secondaryColor: template.secondaryColor,
          backgroundMedia: persistedBg,
          combinedRawHtml: updatedHtml,
          initialCombinedRawHtml:
            template.initialCombinedRawHtml || template.combinedRawHtml,
          defaultSimulationData: simulationData,
          photoOverrides,
          mapOverrides,
          audioUrl: audioUrl || undefined,
          backgroundMusic: audioUrl
            ? {
                title: audioTitle || "Musik Latar",
                url: audioUrl,
                size: audioSize || 0,
              }
            : undefined,
        },
        {
          syncContentToBackend: hasContentMutation && Boolean(updatedHtml.trim()),
          rawHtmlOverride: updatedHtml || undefined,
        }
      );

      setHasUnsavedChanges(false);
      message.success("Perubahan berhasil disimpan ke server.");
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Gagal menyimpan perubahan ke server.";
      message.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleResetToJSON = () => {
    if (!template) return;
    Modal.confirm({
      title: "Reset Bawaan Template?",
      content: "Kembalikan seluruh teks, foto, dan musik ke bawaan awal template.",
      okText: "Reset",
      cancelText: "Batal",
      okButtonProps: { danger: true },
      onOk: async () => {
        const initialHtml =
          template.initialCombinedRawHtml || template.combinedRawHtml;
        setSimulationData({});
        setPhotoOverrides({});
        setMapOverrides({});
        setMeta(buildMetaFromTemplate(template));
        setAudioUrl(template.audioUrl || "");
        setAudioTitle(template.backgroundMusic?.title || "");
        setAudioSize(template.backgroundMusic?.size || 0);

        try {
          await saveTemplate(
            {
              id: String(template.id),
              category_id: template.category_id,
              name: template.name,
              slug: template.slug,
              themeCategory: template.themeCategory || template.style,
              primaryColor: template.primaryColor,
              secondaryColor: template.secondaryColor,
              combinedRawHtml: initialHtml,
              defaultSimulationData: {},
              photoOverrides: {},
              mapOverrides: {},
            },
            {
              syncContentToBackend: Boolean(initialHtml?.trim()),
              rawHtmlOverride: initialHtml || undefined,
            }
          );
          setHasUnsavedChanges(false);
          message.info("Template dikembalikan ke kondisi bawaan.");
        } catch (err: unknown) {
          const msg =
            err instanceof Error
              ? err.message
              : "Gagal menyinkronkan reset ke server.";
          message.error(msg);
        }
      },
    });
  };

  if (!template) {
    if (!isInitialized || detailLoading) {
      return (
        <div className="space-y-4 animate-pulse">
          <div className="h-12 rounded-md bg-white border border-[#E4DDD4]" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-5 h-[620px] rounded-md bg-white border border-[#E4DDD4]" />
            <div className="lg:col-span-7 h-[620px] rounded-md bg-white border border-[#E4DDD4]" />
          </div>
        </div>
      );
    }

    return (
      <div className="rounded-md border border-[#E4DDD4] bg-white py-12 text-center">
        <Empty description="Template tidak ditemukan.">
          <Link href="/designer/templates">
            <Button
              type="primary"
              className="!bg-[#F5A638] !text-[#24140B] !font-semibold !border-[#F5A638]"
            >
              Ke Template Management
            </Button>
          </Link>
        </Empty>
      </div>
    );
  }

  return (
    <div className="space-y-4 min-w-0">
      {/* Hidden File Inputs */}
      <input
        type="file"
        ref={photoInputRef}
        onChange={handlePhotoFileChange}
        accept=".jpg,.jpeg,.png,.webp"
        className="hidden"
      />
      <input
        type="file"
        ref={audioInputRef}
        onChange={handleAudioFileChange}
        accept=".mp3,.wav,.ogg"
        className="hidden"
      />
      {audioUrl && (
        <audio
          ref={audioPlayerRef}
          src={audioUrl}
          onEnded={() => setIsPlayingAudio(false)}
          className="hidden"
        />
      )}

      {/* 1. Compact Header (Icon-only Back, Single Reset Bawaan, No Offside Overflow) */}
      <div className="rounded-md border border-[#E4DDD4] bg-white px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <button
            type="button"
            onClick={() => router.push(`/designer/templates/${template.id}`)}
            aria-label="Kembali"
            title="Kembali"
            className="h-8 w-8 rounded-md border border-[#DFD7CD] bg-white hover:border-[#D98218] hover:bg-[#FAF6F0] text-[#24140B] inline-flex items-center justify-center shrink-0 transition-colors cursor-pointer"
          >
            <ArrowLeft size={15} />
          </button>

          <div className="flex items-center gap-2 min-w-0 flex-wrap">
            <h1 className="text-[15px] font-bold text-[#24140B] m-0 truncate max-w-[240px] sm:max-w-[340px]">
              {meta.title || template.name}
            </h1>
            <span className="rounded bg-[#FAF1E2] border border-[#E5CFAF] px-2 py-0.5 text-[10px] font-bold text-[#6E4411] shrink-0">
              {getTierLabel(TIER_CAPABILITIES[meta.tierKey].label)}
            </span>
            {hasUnsavedChanges && (
              <span className="rounded bg-[#FFF4E2] border border-[#F2D29B] px-2 py-0.5 text-[10px] font-semibold text-[#9A5B06] shrink-0">
                Belum disimpan
              </span>
            )}
          </div>
        </div>

        {/* Single Header Action Set (No duplicate footer buttons) */}
        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <Button
            size="small"
            icon={<RotateCcw size={13} />}
            onClick={handleResetToJSON}
            className="!h-8 !px-3 !text-xs"
          >
            Reset Bawaan
          </Button>
          <Button
            size="small"
            type="primary"
            loading={saving}
            icon={<Save size={13} />}
            onClick={handleSaveAll}
            className="!h-8 !px-3.5 !bg-[#361E10] !text-white !border-[#361E10] hover:!bg-[#4A2B18] !font-semibold !text-xs"
          >
            Simpan Perubahan
          </Button>
        </div>
      </div>

      {/* 2. Top Mode Bar: Pilihan Edit Metadata / Isi Konten (Kiri) + Viewport Switcher (Kanan) */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="inline-flex items-center rounded-md border border-[#DFD7CD] bg-white p-0.5 flex-wrap">
          {(
            [
              { key: "metadata", label: "Edit Metadata", icon: FileText },
              { key: "content", label: "Edit Konten", icon: Sliders },
              { key: "audio", label: "Musik", icon: Music },
              { key: "addons", label: "Add-on", icon: Video },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = activePanel === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setActivePanel(item.key)}
                className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? "bg-[#361E10] text-white"
                    : "text-[#5A4B40] hover:text-[#24140B]"
                }`}
              >
                <Icon size={13} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <Segmented
          size="small"
          value={previewDevice}
          onChange={(val) =>
            setPreviewDevice(val as "phone" | "tablet" | "desktop")
          }
          options={[
            { value: "phone", icon: <Smartphone size={13} />, label: "Mobile" },
            { value: "tablet", icon: <Tablet size={13} />, label: "Tablet" },
            { value: "desktop", icon: <Monitor size={13} />, label: "Desktop" },
          ]}
        />
      </div>

      {/* 3. Main 2-Section Side-by-Side Workspace: Left = Metadata/Konten Editor, Right = Live Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* LEFT SECTION: Edit Metadata / Edit Isi Konten */}
        <section className="lg:col-span-5 rounded-md border border-[#E4DDD4] bg-white p-4 h-[740px] overflow-y-auto">
          {activePanel === "metadata" && (
            <TemplateMetadataFormFields
              value={meta}
              onChange={handleMetaChange}
              existingTemplates={templates}
              validated={metaValidated}
            />
          )}

          {activePanel === "content" && (
            <div className="space-y-4">
              {/* Slot Foto */}
              <div className="space-y-2.5 border-b border-[#EFEAE2] pb-4">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-[#24140B] flex items-center gap-1.5">
                    <ImageIcon size={13} /> Slot Foto
                  </span>
                  <span className="text-[11px] font-mono text-[#7A6C61]">
                    {photoSlots.length} slot
                  </span>
                </div>

                {photoSlots.length === 0 ? (
                  <div className="p-3 text-center border border-[#E4DDD4] rounded bg-[#FAF6F0] text-[11px] text-[#7A6C61]">
                    Tidak ada slot foto pada template ini.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {photoSlots.map((slot) => {
                      const currentVal =
                        photoOverrides[slot.slotKey] || slot.currentSrc || "";
                      const isOverridden = Boolean(photoOverrides[slot.slotKey]);
                      const hasValidPhoto = isValidPhotoUrl(currentVal);
                      const isHighlighted = highlightedSlotKey === slot.slotKey;

                      return (
                        <div
                          key={slot.slotKey}
                          data-sidebar-slot={slot.slotKey}
                          className={`p-2.5 rounded border transition-colors space-y-2 ${
                            isHighlighted
                              ? "border-[#361E10] bg-[#FAF1E2]"
                              : "border-[#E4DDD4] bg-[#FAF6F0]"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-xs text-[#24140B] truncate">
                              {slot.label}
                            </span>
                            <code className="text-[10px] text-[#7A6C61] font-mono">
                              {slot.slotKey}
                            </code>
                          </div>

                          <div className="flex items-center gap-2.5">
                            <div className="w-12 h-12 rounded border border-[#E4DDD4] bg-white overflow-hidden shrink-0 flex items-center justify-center">
                              {hasValidPhoto ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={currentVal}
                                  alt={slot.label}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <ImageIcon size={15} className="text-[#93857A]" />
                              )}
                            </div>
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <Button
                                size="small"
                                icon={<Upload size={11} />}
                                onClick={() => handlePhotoPick(slot.slotKey)}
                              >
                                {hasValidPhoto ? "Ganti" : "Unggah"}
                              </Button>
                              {isOverridden && (
                                <Button
                                  size="small"
                                  onClick={() =>
                                    handleRemovePhotoOverride(slot.slotKey)
                                  }
                                >
                                  Reset
                                </Button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Tautan Google Maps */}
              {mapSlots.length > 0 && (
                <div className="space-y-2.5 border-b border-[#EFEAE2] pb-4">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-[#24140B] flex items-center gap-1.5">
                      <MapPin size={13} /> Tautan Lokasi
                    </span>
                    <span className="text-[11px] font-mono text-[#7A6C61]">
                      {mapSlots.length} lokasi
                    </span>
                  </div>

                  <div className="space-y-2">
                    {mapSlots.map((slot) => {
                      const currentUrl =
                        mapOverrides[slot.slotKey] !== undefined
                          ? mapOverrides[slot.slotKey]
                          : slot.defaultUrl;
                      const isOverridden = Boolean(mapOverrides[slot.slotKey]);
                      const hasValidLink = Boolean(
                        currentUrl && /^https?:\/\//i.test(currentUrl)
                      );

                      return (
                        <div
                          key={slot.slotKey}
                          data-sidebar-slot={slot.slotKey}
                          className="p-2.5 rounded border border-[#E4DDD4] bg-[#FAF6F0] space-y-1.5"
                        >
                          <div className="text-xs font-semibold text-[#24140B]">
                            {slot.label}
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Input
                              size="small"
                              value={currentUrl}
                              onChange={(e) =>
                                handleMapUpdate(slot.slotKey, e.target.value)
                              }
                              placeholder="https://maps.google.com/..."
                              className="flex-1"
                            />
                            {hasValidLink && (
                              <Button
                                size="small"
                                icon={<ExternalLink size={12} />}
                                href={currentUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                              />
                            )}
                            {isOverridden && (
                              <Button
                                size="small"
                                onClick={() => {
                                  setMapOverrides((prev) => {
                                    const next = { ...prev };
                                    delete next[slot.slotKey];
                                    return next;
                                  });
                                  setHasUnsavedChanges(true);
                                }}
                              >
                                Reset
                              </Button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Teks Template */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-[#24140B] flex items-center gap-1.5">
                    <FileText size={13} /> Teks Template
                  </span>
                  <span className="text-[11px] font-mono text-[#7A6C61]">
                    {textSlots.length} kolom
                  </span>
                </div>

                {textSlots.length === 0 ? (
                  <div className="p-3 text-center border border-[#E4DDD4] rounded bg-[#FAF6F0] text-[11px] text-[#7A6C61]">
                    Tidak ada kolom teks yang terdeteksi.
                  </div>
                ) : (
                  Object.entries(groupedTextSlots).map(([sectionKey, slots]) => {
                    const blockMeta = BLOCK_METAS[sectionKey] || {
                      label: sectionKey
                        .replace(/_/g, " ")
                        .replace(/\b\w/g, (c) => c.toUpperCase()),
                      icon: <Layers size={13} className="text-[#361E10]" />,
                    };

                    return (
                      <div
                        key={sectionKey}
                        className="space-y-2 pb-3 border-b border-[#EFEAE2] last:border-b-0"
                      >
                        <div className="font-semibold text-xs text-[#24140B] flex items-center gap-1.5">
                          {blockMeta.icon} {blockMeta.label}
                        </div>
                        <div className="space-y-2">
                          {slots.map((slot) => {
                            const currentValue =
                              simulationData[slot.slotKey] !== undefined
                                ? simulationData[slot.slotKey]
                                : slot.defaultValue;
                            const isHighlighted =
                              highlightedSlotKey === slot.slotKey;

                            return (
                              <div
                                key={slot.slotKey}
                                data-sidebar-slot={slot.slotKey}
                                className={`p-2 rounded border space-y-1 ${
                                  isHighlighted
                                    ? "border-[#361E10] bg-[#FAF1E2]"
                                    : "border-[#E4DDD4] bg-[#FAF6F0]"
                                }`}
                              >
                                <label className="text-[11px] font-semibold text-[#24140B] block">
                                  {slot.label}
                                </label>
                                {slot.defaultValue &&
                                slot.defaultValue.length > 60 ? (
                                  <Input.TextArea
                                    rows={2}
                                    value={currentValue}
                                    onChange={(e) =>
                                      handleFieldUpdate(
                                        slot.slotKey,
                                        e.target.value
                                      )
                                    }
                                  />
                                ) : (
                                  <Input
                                    size="small"
                                    value={currentValue}
                                    onChange={(e) =>
                                      handleFieldUpdate(
                                        slot.slotKey,
                                        e.target.value
                                      )
                                    }
                                  />
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {activePanel === "audio" && (
            <div className="space-y-3">
              <div className="text-xs font-bold text-[#24140B]">Musik Latar</div>
              {audioUrl ? (
                <div className="p-3 rounded-md border border-[#E4DDD4] bg-[#FAF6F0] space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <Music size={15} className="text-[#361E10] shrink-0" />
                      <div className="min-w-0">
                        <div className="font-semibold text-xs text-[#24140B] truncate">
                          {audioTitle || "Musik Latar"}
                        </div>
                        {audioSize > 0 && (
                          <div className="text-[10px] text-[#7A6C61]">
                            {formatByteSize(audioSize)}
                          </div>
                        )}
                      </div>
                    </div>
                    <Tag color="success" className="!m-0 text-[10px]">
                      Aktif
                    </Tag>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-[#E4DDD4]">
                    <Button
                      size="small"
                      icon={isPlayingAudio ? <Pause size={12} /> : <Play size={12} />}
                      onClick={handleToggleMiniAudio}
                      className="!bg-[#361E10] !text-white !border-[#361E10]"
                    >
                      {isPlayingAudio ? "Jeda" : "Putar"}
                    </Button>
                    <Button
                      size="small"
                      icon={<Upload size={12} />}
                      onClick={() => audioInputRef.current?.click()}
                    >
                      Ganti
                    </Button>
                    <Button
                      size="small"
                      danger
                      icon={<Trash2 size={12} />}
                      onClick={handleDeleteAudio}
                    >
                      Hapus
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="p-5 text-center border border-dashed border-[#CDB9A2] rounded-md bg-[#FAF6F0] space-y-2">
                  <Music size={20} className="text-[#93857A] mx-auto" />
                  <div className="text-xs font-semibold text-[#24140B]">
                    Belum Ada Musik Latar
                  </div>
                  <div className="text-[11px] text-[#7A6C61]">
                    MP3, WAV, atau OGG · Maks. 5 MB
                  </div>
                  <Button
                    size="small"
                    type="primary"
                    icon={<Upload size={12} />}
                    onClick={() => audioInputRef.current?.click()}
                    className="!bg-[#361E10] !text-white !border-[#361E10]"
                  >
                    Unggah Audio
                  </Button>
                </div>
              )}
            </div>
          )}

          {activePanel === "addons" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#24140B] flex items-center gap-1.5">
                  <Video size={14} /> Add-on Video Greeting
                </span>
                <Tag
                  color={
                    videoGreetingMode === "active"
                      ? "success"
                      : videoGreetingMode === "watermark"
                      ? "warning"
                      : "default"
                  }
                  className="!m-0 text-[10px]"
                >
                  {videoGreetingMode === "active"
                    ? "Aktif"
                    : videoGreetingMode === "watermark"
                    ? "Watermark"
                    : "Nonaktif"}
                </Tag>
              </div>

              <Segmented
                block
                size="small"
                value={videoGreetingMode}
                onChange={(val) =>
                  setVideoGreetingMode(val as "disabled" | "watermark" | "active")
                }
                options={[
                  { value: "disabled", label: "Nonaktif" },
                  { value: "watermark", label: "Watermark" },
                  { value: "active", label: "Aktif" },
                ]}
              />
            </div>
          )}
        </section>

        {/* RIGHT SECTION: Live Preview */}
        <section className="lg:col-span-7 flex justify-center p-4 bg-[#EFEAE2] rounded-md border border-[#E4DDD4] overflow-x-auto h-[740px]">
          {previewDevice === "phone" ? (
            <div
              className="w-[390px] box-content max-w-full h-[690px] rounded-[16px] border-[6px] border-[#24140B] shadow-md overflow-hidden bg-white flex flex-col my-auto shrink-0"
              style={{ boxSizing: "content-box" }}
            >
              <div className="flex-1 w-[390px] min-h-0 overflow-hidden bg-white">
                <UnifiedTemplatePreview
                  template={livePreviewTemplate}
                  device="phone"
                  simulationData={simulationData}
                  photoOverrides={photoOverrides}
                  mapOverrides={mapOverrides}
                  videoGreetingMode={videoGreetingMode}
                  audioUrl={audioUrl}
                  onFieldUpdate={handleFieldUpdate}
                  onPhotoPick={handlePhotoPick}
                  onSelectSlot={handleSlotSelect}
                  className="w-full h-full p-0"
                  emptyState={
                    <div className="p-8 text-center bg-white">
                      <Empty description="Template belum memiliki section" />
                    </div>
                  }
                />
              </div>
            </div>
          ) : previewDevice === "tablet" ? (
            <div
              className="w-[768px] box-content max-w-full h-[690px] rounded-[12px] border-[5px] border-[#24140B] shadow-md overflow-hidden bg-white flex flex-col my-auto shrink-0"
              style={{ boxSizing: "content-box" }}
            >
              <div className="flex-1 w-full min-h-0 overflow-hidden bg-white">
                <UnifiedTemplatePreview
                  template={livePreviewTemplate}
                  device="tablet"
                  simulationData={simulationData}
                  photoOverrides={photoOverrides}
                  mapOverrides={mapOverrides}
                  videoGreetingMode={videoGreetingMode}
                  audioUrl={audioUrl}
                  onFieldUpdate={handleFieldUpdate}
                  onPhotoPick={handlePhotoPick}
                  onSelectSlot={handleSlotSelect}
                  className="w-full h-full p-0"
                />
              </div>
            </div>
          ) : (
            <div className="w-full h-[690px] border border-[#E4DDD4] rounded-md bg-white overflow-hidden my-auto">
              <UnifiedTemplatePreview
                template={livePreviewTemplate}
                device="desktop"
                simulationData={simulationData}
                photoOverrides={photoOverrides}
                mapOverrides={mapOverrides}
                videoGreetingMode={videoGreetingMode}
                audioUrl={audioUrl}
                onFieldUpdate={handleFieldUpdate}
                onPhotoPick={handlePhotoPick}
                onSelectSlot={handleSlotSelect}
                className="w-full h-full"
              />
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
