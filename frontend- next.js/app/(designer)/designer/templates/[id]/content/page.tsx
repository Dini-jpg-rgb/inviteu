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
  ChevronDown,
  ChevronRight,
  Crosshair,
} from "lucide-react";
import {
  LocalDesignerTemplate,
  TemplateBackgroundMedia,
  useDesignerTemplates,
} from "@/app/(designer)/designer/DesignerTemplatesContext";
import { showAppToast } from "@/components/ui/GlobalToast";
import { ApiError } from "@/lib/api-client";
import {
  BackendAddon,
  fetchActiveAddons,
  findActiveAddonBySlug,
  isAddonEnabledForDesigner,
} from "@/lib/widgets-addons-api";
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
import {
  designerTierToBackendTier,
  resolveBackendAssetUrl,
  saveTemplateContentApi,
  updateTemplateApi,
  uploadTemplateAssetApi,
  uploadTemplateThumbnailApi,
} from "@/lib/templates-api";

function isValidPhotoUrl(url: string | undefined): boolean {
  if (!url || typeof url !== "string") return false;
  const trimmed = url.trim();
  if (!trimmed || trimmed === "undefined" || trimmed === "null") return false;
  if (trimmed.startsWith("data:image/")) return true;
  if (trimmed.startsWith("blob:")) return true;
  if (trimmed.startsWith("https://")) return true;
  if (trimmed.startsWith("http://localhost:8080/api/") || trimmed.startsWith("http://127.0.0.1:8080/api/")) {
    return true;
  }
  if (
    trimmed.startsWith("http://") &&
    !trimmed.includes("localhost") &&
    !trimmed.includes("127.0.0.1") &&
    !/^http:\/\/[a-z0-9-]+\.(?:local|test)\b/i.test(trimmed)
  ) {
    return true;
  }
  if (trimmed.startsWith("/api/v1/templates/")) return true;
  if (trimmed.startsWith("/") && /\.(jpg|jpeg|png|webp|svg)(\?.*)?$/i.test(trimmed)) {
    return true;
  }
  return false;
}

const BLOCK_METAS: Record<string, { label: string; icon: React.ReactNode }> = {
  cover: { label: "Sampul (Cover)", icon: <FileText size={13} className="text-[#361E10]" /> },
  couple: { label: "Mempelai", icon: <Heart size={13} className="text-[#361E10]" /> },
  event_details: { label: "Acara & Lokasi", icon: <Calendar size={13} className="text-[#361E10]" /> },
  event: { label: "Acara & Lokasi", icon: <Calendar size={13} className="text-[#361E10]" /> },
  gallery: { label: "Galeri Foto", icon: <ImageIcon size={13} className="text-[#361E10]" /> },
  closing: { label: "Penutup & Doa", icon: <CheckCircle2 size={13} className="text-[#361E10]" /> },
  penutup: { label: "Penutup & Doa", icon: <CheckCircle2 size={13} className="text-[#361E10]" /> },
};

const SECTION_ORDER = ["cover", "couple", "event", "gallery", "closing"];

function normalizeSectionKey(raw?: string): string {
  const key = (raw || "cover").toLowerCase().trim();
  if (key === "event_details" || key === "acara" || key === "lokasi") return "event";
  if (key === "penutup") return "closing";
  if (key === "sampul" || key === "hero") return "cover";
  if (key === "mempelai") return "couple";
  if (key === "galeri") return "gallery";
  return key || "cover";
}

function buildMetaFromTemplate(
  template: LocalDesignerTemplate
): TemplateMetadataFormState {
  const bg = template.backgroundMedia;
  return {
    title: template.name || "",
    category: template.category_name || "Wedding",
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

  const {
    templates,
    getTemplate,
    loadTemplateDetail,
    refreshTemplates,
    isInitialized,
  } = useDesignerTemplates();

  const numericId = Number(id);
  const [detailLoading, setDetailLoading] = useState(true);
  const [loadedDetail, setLoadedDetail] = useState<LocalDesignerTemplate | null>(null);

  const template = loadedDetail || getTemplate(id);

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
  const [backendAddons, setBackendAddons] = useState<BackendAddon[] | null>(null);
  const [addonSyncVersion, setAddonSyncVersion] = useState(0);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [saving, setSaving] = useState(false);

  const pendingPhotoFilesRef = useRef<Map<string, File>>(new Map());
  const pendingAudioFileRef = useRef<File | null>(null);
  const audioDeletedRef = useRef(false);

  const syncEditorStateFromTemplate = useCallback((tmpl: LocalDesignerTemplate) => {
    setMeta(buildMetaFromTemplate(tmpl));
    setSimulationData(tmpl.defaultSimulationData || {});
    setPhotoOverrides(tmpl.photoOverrides || {});
    setMapOverrides(tmpl.mapOverrides || {});
    setAudioUrl(tmpl.audioUrl || tmpl.backgroundMusic?.url || "");
    setAudioTitle(
      tmpl.backgroundMusic?.title || (tmpl.audioUrl ? "Musik Latar" : "")
    );
    setAudioSize(tmpl.backgroundMusic?.size || 0);
    pendingPhotoFilesRef.current.clear();
    pendingAudioFileRef.current = null;
    audioDeletedRef.current = false;
    setHasUnsavedChanges(false);
  }, []);

  useEffect(() => {
    let active = true;
    if (!Number.isFinite(numericId) || numericId <= 0) {
      setDetailLoading(false);
      return;
    }
    setDetailLoading(true);
    loadTemplateDetail(numericId)
      .then((detail) => {
        if (!active) return;
        if (detail) {
          setLoadedDetail(detail);
          syncEditorStateFromTemplate(detail);
        }
      })
      .finally(() => {
        if (active) setDetailLoading(false);
      });
    return () => {
      active = false;
    };
  }, [numericId, loadTemplateDetail, syncEditorStateFromTemplate]);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    const loadActiveAddons = () => {
      fetchActiveAddons(controller.signal)
        .then((list) => {
          if (!active) return;
          setBackendAddons(list);
        })
        .catch((err) => {
          if (!active || controller.signal.aborted) return;
          showAppToast({
            title: "Gagal memuat daftar add-on dari server",
            subtitle: err instanceof ApiError ? err.message : undefined,
            variant: "danger",
          });
        });
    };

    const handleLocalUpdate = () => {
      setAddonSyncVersion((v) => v + 1);
      loadActiveAddons();
    };

    loadActiveAddons();
    window.addEventListener("inviteu_admin_addons_updated", handleLocalUpdate);
    return () => {
      active = false;
      controller.abort();
      window.removeEventListener("inviteu_admin_addons_updated", handleLocalUpdate);
    };
  }, []);

  const videoGreetingAddon = useMemo(
    () =>
      backendAddons ? findActiveAddonBySlug(backendAddons, "video-greeting") : undefined,
    [backendAddons]
  );

  const isVideoGreetingAvailable = useMemo(
    () => {
      void addonSyncVersion;
      return isAddonEnabledForDesigner("video-greeting", backendAddons);
    },
    [backendAddons, addonSyncVersion]
  );

  useEffect(() => {
    if (!isVideoGreetingAvailable && videoGreetingMode !== "disabled") {
      setVideoGreetingMode("disabled");
    }
  }, [isVideoGreetingAvailable, videoGreetingMode]);

  const [activePhotoSlot, setActivePhotoSlot] = useState<string | null>(null);
  const [highlightedSlotKey, setHighlightedSlotKey] = useState<string | null>(null);
  const [activeSectionFilter, setActiveSectionFilter] = useState<string>("all");
  const [collapsedSections, setCollapsedSections] = useState<Record<string, boolean>>({});
  const [focusSlotRequest, setFocusSlotRequest] = useState<{
    slotKey: string;
    slotType: "text" | "photo" | "map";
    nonce: number;
  } | null>(null);

  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const audioInputRef = useRef<HTMLInputElement | null>(null);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);
  const highlightTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleMetaChange = useCallback(
    (patch: Partial<TemplateMetadataFormState>) => {
      setMeta((prev) => ({ ...prev, ...patch }));
      setHasUnsavedChanges(true);
    },
    []
  );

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

  const unifiedSections = useMemo(() => {
    const bucketMap = new Map<
      string,
      {
        key: string;
        label: string;
        icon: React.ReactNode;
        photos: TemplatePhotoSlot[];
        texts: TemplateTextSlot[];
        maps: TemplateMapSlot[];
      }
    >();

    const ensureBucket = (rawKey?: string) => {
      const key = normalizeSectionKey(rawKey);
      let bucket = bucketMap.get(key);
      if (!bucket) {
        const metaInfo = BLOCK_METAS[key] || {
          label: key.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
          icon: <Layers size={13} className="text-[#361E10]" />,
        };
        bucket = {
          key,
          label: metaInfo.label,
          icon: metaInfo.icon,
          photos: [],
          texts: [],
          maps: [],
        };
        bucketMap.set(key, bucket);
      }
      return bucket;
    };

    for (const slot of photoSlots) {
      ensureBucket(slot.sectionContext).photos.push(slot);
    }
    for (const slot of textSlots) {
      ensureBucket(slot.sectionContext).texts.push(slot);
    }
    for (const slot of mapSlots) {
      ensureBucket(slot.sectionContext || "event").maps.push(slot);
    }

    return Array.from(bucketMap.values())
      .map((sec) => ({
        ...sec,
        totalCount: sec.photos.length + sec.texts.length + sec.maps.length,
      }))
      .sort((a, b) => {
        const idxA = SECTION_ORDER.indexOf(a.key);
        const idxB = SECTION_ORDER.indexOf(b.key);
        if (idxA !== -1 && idxB !== -1) return idxA - idxB;
        if (idxA !== -1) return -1;
        if (idxB !== -1) return 1;
        return a.label.localeCompare(b.label);
      });
  }, [photoSlots, textSlots, mapSlots]);

  const slotToSectionMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const sec of unifiedSections) {
      sec.photos.forEach((p) => {
        map[p.slotKey] = sec.key;
      });
      sec.texts.forEach((t) => {
        map[t.slotKey] = sec.key;
      });
      sec.maps.forEach((m) => {
        map[m.slotKey] = sec.key;
      });
    }
    return map;
  }, [unifiedSections]);

  const handleSlotSelect = useCallback(
    (slotKey: string, slotType?: "text" | "photo" | "map") => {
      if (!slotKey) return;
      setActivePanel("content");

      const targetSection = slotToSectionMap[slotKey];
      if (targetSection) {
        setCollapsedSections((prev) =>
          prev[targetSection] ? { ...prev, [targetSection]: false } : prev
        );
        setActiveSectionFilter((prev) =>
          prev !== "all" && prev !== targetSection ? "all" : prev
        );
      }

      setHighlightedSlotKey(slotKey);
      if (highlightTimeoutRef.current) clearTimeout(highlightTimeoutRef.current);
      highlightTimeoutRef.current = setTimeout(() => {
        setHighlightedSlotKey(null);
      }, 2400);

      setTimeout(() => {
        const container = document.querySelector(`[data-sidebar-slot="${slotKey}"]`);
        if (container) {
          container.scrollIntoView({ behavior: "smooth", block: "center" });
          if (slotType !== "photo") {
            const inputEl = container.querySelector<HTMLInputElement | HTMLTextAreaElement>(
              "input, textarea"
            );
            if (inputEl) {
              inputEl.focus({ preventScroll: true });
            }
          }
        }
      }, 90);
    },
    [slotToSectionMap]
  );

  const handleFocusInPreview = useCallback(
    (slotKey: string, slotType: "text" | "photo" | "map") => {
      setFocusSlotRequest({ slotKey, slotType, nonce: Date.now() });
    },
    []
  );

  useEffect(() => {
    return () => {
      if (highlightTimeoutRef.current) clearTimeout(highlightTimeoutRef.current);
    };
  }, []);

  const handleFieldUpdate = useCallback((fieldKey: string, value: string) => {
    setSimulationData((prev) => ({ ...prev, [fieldKey]: value }));
    setHasUnsavedChanges(true);
  }, []);

  const handleMapUpdate = useCallback((slotKey: string, value: string) => {
    setMapOverrides((prev) => ({ ...prev, [slotKey]: value }));
    setHasUnsavedChanges(true);
  }, []);

  const handlePhotoPick = useCallback(
    (slotKey: string) => {
      handleFocusInPreview(slotKey, "photo");
      setActivePhotoSlot(slotKey);
      if (photoInputRef.current) {
        photoInputRef.current.value = "";
        photoInputRef.current.click();
      }
    },
    [handleFocusInPreview]
  );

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

    const targetSlot = activePhotoSlot;
    pendingPhotoFilesRef.current.set(targetSlot, file);

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      if (dataUrl) {
        setPhotoOverrides((prev) => ({ ...prev, [targetSlot]: dataUrl }));
        handleFocusInPreview(targetSlot, "photo");
        setHasUnsavedChanges(true);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemovePhotoOverride = useCallback((slotKey: string) => {
    pendingPhotoFilesRef.current.delete(slotKey);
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
    if (file.size > 10 * 1024 * 1024) {
      message.error("Ukuran audio maksimal 10 MB.");
      return;
    }

    pendingAudioFileRef.current = file;
    audioDeletedRef.current = false;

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
        .catch(() => { });
    }
  };

  const handleDeleteAudio = () => {
    if (audioPlayerRef.current) audioPlayerRef.current.pause();
    setIsPlayingAudio(false);
    pendingAudioFileRef.current = null;
    audioDeletedRef.current = true;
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
      // 1. Update metadata template di PostgreSQL
      const tierNum = designerTierToBackendTier(meta.tierKey) || 1;
      await updateTemplateApi(template.id, {
        name: meta.title.trim(),
        ...(meta.categoryId ? { category_id: meta.categoryId } : {}),
        description: meta.description.trim() || null,
        style: meta.themeName.trim() || null,
        tier: tierNum,
      });

      // 2. Upload thumbnail jika berubah (tersimpan ke storage_files + template_assets + templates.thumbnail_file_id)
      if (
        meta.thumbnailPreview &&
        meta.thumbnailPreview !== template.thumbnail
      ) {
        await uploadTemplateThumbnailApi(template.id, meta.thumbnailPreview);
      }

      // 3. Upload seluruh foto slot baru ke storage_files + template_assets -> ganti dataURL dengan URL permanen server
      const finalPhotoOverrides: Record<string, string> = { ...photoOverrides };
      for (const [slotKey, file] of pendingPhotoFilesRef.current.entries()) {
        const uploaded = await uploadTemplateAssetApi(template.id, file, {
          assetType: "photo",
          assetKey: slotKey,
        });
        const permanentUrl = resolveBackendAssetUrl(uploaded.url);
        if (permanentUrl) {
          finalPhotoOverrides[slotKey] = permanentUrl;
        }
      }

      // 4. Upload musik latar jika baru dipilih
      if (pendingAudioFileRef.current) {
        await uploadTemplateAssetApi(template.id, pendingAudioFileRef.current, {
          assetType: "audio",
          assetKey: "background_music",
        });
      }

      // 5. Upload background foto/video (Tier 2/3) jika baru dipilih
      const cap = TIER_CAPABILITIES[meta.tierKey];
      let clearBackground = false;
      if (meta.tierKey === "tier_1" || meta.bgMediaMode === "none") {
        clearBackground = true;
      } else if (meta.bgMediaMode === "video" && cap.allowVideoBackground && meta.bgVideoFile) {
        await uploadTemplateAssetApi(template.id, meta.bgVideoFile, {
          assetType: "background_video",
          assetKey: "bg_media",
        });
      } else if (meta.bgMediaMode === "image" && cap.allowImageBackground && meta.bgImageFile) {
        await uploadTemplateAssetApi(template.id, meta.bgImageFile, {
          assetType: "background_image",
          assetKey: "bg_media",
        });
      }

      // 6. Terapkan teks, foto URL permanen, dan peta ke HTML lalu simpan ke PostgreSQL
      let updatedHtml = template.combinedRawHtml || "";
      if (Object.keys(simulationData).length > 0) {
        updatedHtml = applySimulationDataToHtml(updatedHtml, simulationData);
      }
      if (Object.keys(finalPhotoOverrides).length > 0) {
        updatedHtml = applyPhotoOverridesToHtml(updatedHtml, finalPhotoOverrides);
      }
      if (Object.keys(mapOverrides).length > 0) {
        updatedHtml = applyMapOverridesToHtml(updatedHtml, mapOverrides);
      }

      await saveTemplateContentApi(template.id, {
        combined_raw_html: updatedHtml || undefined,
        simulation_data: simulationData,
        photo_overrides: finalPhotoOverrides,
        map_overrides: mapOverrides,
        clear_audio: audioDeletedRef.current && !pendingAudioFileRef.current,
        clear_background: clearBackground,
      });

      // 7. Muat ulang data terbaru dari PostgreSQL agar state sinkron 100%
      const fresh = await loadTemplateDetail(template.id);
      if (fresh) {
        setLoadedDetail(fresh);
        syncEditorStateFromTemplate(fresh);
      }
      await refreshTemplates();
      message.success("Perubahan berhasil disimpan ke database.");
    } catch (err) {
      message.error(
        err instanceof ApiError
          ? err.message
          : "Gagal menyimpan perubahan ke database."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleResetToJSON = () => {
    if (!template) return;
    Modal.confirm({
      title: "Reset Bawaan Template?",
      content: "Kembalikan seluruh teks, foto, dan musik ke bawaan awal hasil import JSON di database.",
      okText: "Reset",
      cancelText: "Batal",
      okButtonProps: { danger: true },
      onOk: async () => {
        try {
          await saveTemplateContentApi(template.id, {
            reset_to_initial: true,
          });
          const fresh = await loadTemplateDetail(template.id);
          if (fresh) {
            setLoadedDetail(fresh);
            syncEditorStateFromTemplate(fresh);
          }
          await refreshTemplates();
          message.info("Template dikembalikan ke kondisi bawaan di database.");
        } catch (err) {
          message.error(
            err instanceof ApiError
              ? err.message
              : "Gagal mereset template ke kondisi bawaan."
          );
        }
      },
    });
  };

  if (!template || (detailLoading && !template.backendDetailLoaded)) {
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
                className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${active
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
            <div className="space-y-3">
              {/* Petunjuk singkat interaksi langsung dengan preview */}
              <div className="rounded-md border border-[#E5CFAF] bg-[#FAF1E2]/70 px-3 py-2 text-[11px] text-[#5C3D18] leading-relaxed">
                <strong className="text-[#24140B]">Tips:</strong> Klik field teks, foto, atau lokasi di bawah untuk langsung menggulir preview ke posisi tersebut — atau klik konten di preview untuk menuju field editnya.
              </div>

              {/* Filter cepat per section */}
              {unifiedSections.length > 1 && (
                <div className="flex flex-wrap items-center gap-1.5 pb-1 border-b border-[#EFEAE2]">
                  <button
                    type="button"
                    onClick={() => setActiveSectionFilter("all")}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${activeSectionFilter === "all"
                      ? "bg-[#361E10] text-white"
                      : "bg-[#F5EFE6] text-[#5A4B40] hover:bg-[#EAE0D2]"
                      }`}
                  >
                    Semua ({photoSlots.length + textSlots.length + mapSlots.length})
                  </button>
                  {unifiedSections.map((sec) => {
                    const active = activeSectionFilter === sec.key;
                    return (
                      <button
                        key={sec.key}
                        type="button"
                        onClick={() => {
                          setActiveSectionFilter(sec.key);
                          setCollapsedSections((prev) => ({ ...prev, [sec.key]: false }));
                        }}
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${active
                          ? "bg-[#361E10] text-white"
                          : "bg-[#F5EFE6] text-[#5A4B40] hover:bg-[#EAE0D2]"
                          }`}
                      >
                        <span>{sec.label}</span>
                        <span className={active ? "text-[#F5A638]" : "text-[#8A7B70]"}>
                          {sec.totalCount}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {unifiedSections.length === 0 ? (
                <div className="p-4 text-center border border-[#E4DDD4] rounded bg-[#FAF6F0] text-xs text-[#7A6C61]">
                  Tidak ada slot foto, teks, atau peta yang terdeteksi pada template ini.
                </div>
              ) : (
                <div className="space-y-3">
                  {unifiedSections
                    .filter(
                      (sec) =>
                        activeSectionFilter === "all" || activeSectionFilter === sec.key
                    )
                    .map((sec) => {
                      const isCollapsed = Boolean(collapsedSections[sec.key]);
                      return (
                        <div
                          key={sec.key}
                          className="rounded-md border border-[#E4DDD4] bg-white overflow-hidden"
                        >
                          {/* Header Section */}
                          <button
                            type="button"
                            onClick={() =>
                              setCollapsedSections((prev) => ({
                                ...prev,
                                [sec.key]: !prev[sec.key],
                              }))
                            }
                            className="w-full flex items-center justify-between gap-2 px-3 py-2.5 bg-[#FAF6F0] hover:bg-[#F4ECE0] transition-colors text-left cursor-pointer border-b border-[#EFEAE2]"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              {isCollapsed ? (
                                <ChevronRight size={14} className="text-[#7A6C61] shrink-0" />
                              ) : (
                                <ChevronDown size={14} className="text-[#7A6C61] shrink-0" />
                              )}
                              {sec.icon}
                              <span className="font-bold text-xs text-[#24140B] truncate">
                                {sec.label}
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0 text-[10px] font-medium text-[#7A6C61]">
                              {sec.photos.length > 0 && (
                                <span className="rounded bg-white border border-[#E4DDD4] px-1.5 py-0.5">
                                  {sec.photos.length} foto
                                </span>
                              )}
                              {sec.texts.length > 0 && (
                                <span className="rounded bg-white border border-[#E4DDD4] px-1.5 py-0.5">
                                  {sec.texts.length} teks
                                </span>
                              )}
                              {sec.maps.length > 0 && (
                                <span className="rounded bg-white border border-[#E4DDD4] px-1.5 py-0.5">
                                  {sec.maps.length} peta
                                </span>
                              )}
                            </div>
                          </button>

                          {!isCollapsed && (
                            <div className="p-3 space-y-3">
                              {/* Foto pada section ini */}
                              {sec.photos.length > 0 && (
                                <div className="space-y-2">
                                  <div className="text-[11px] font-bold text-[#6E5D50] uppercase tracking-wider flex items-center gap-1.5">
                                    <ImageIcon size={12} /> Gambar / Foto
                                  </div>
                                  <div className="space-y-2">
                                    {sec.photos.map((slot) => {
                                      const currentVal =
                                        photoOverrides[slot.slotKey] ||
                                        slot.currentSrc ||
                                        "";
                                      const isOverridden = Boolean(
                                        photoOverrides[slot.slotKey]
                                      );
                                      const hasValidPhoto = isValidPhotoUrl(currentVal);
                                      const isHighlighted =
                                        highlightedSlotKey === slot.slotKey;

                                      return (
                                        <div
                                          key={slot.slotKey}
                                          data-sidebar-slot={slot.slotKey}
                                          onClick={() =>
                                            handleFocusInPreview(slot.slotKey, "photo")
                                          }
                                          className={`p-2.5 rounded-md border transition-all space-y-2 cursor-pointer ${
                                            isHighlighted
                                              ? "border-[#F5A638] ring-2 ring-[#F5A638]/35 bg-[#FFF8EC]"
                                              : "border-[#E4DDD4] bg-[#FAF6F0] hover:border-[#CDB9A2]"
                                          }`}
                                        >
                                          <div className="flex items-center justify-between gap-2">
                                            <span className="font-semibold text-xs text-[#24140B] truncate">
                                              {slot.label}
                                            </span>
                                            <code className="text-[10px] text-[#7A6C61] font-mono shrink-0">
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
                                                <ImageIcon
                                                  size={15}
                                                  className="text-[#93857A]"
                                                />
                                              )}
                                            </div>
                                            <div className="flex items-center gap-1.5 flex-wrap">
                                              <Button
                                                size="small"
                                                icon={<Upload size={11} />}
                                                onClick={(e) => {
                                                  e.stopPropagation();
                                                  handlePhotoPick(slot.slotKey);
                                                }}
                                              >
                                                {hasValidPhoto ? "Ganti" : "Unggah"}
                                              </Button>
                                              {isOverridden && (
                                                <Button
                                                  size="small"
                                                  onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleRemovePhotoOverride(
                                                      slot.slotKey
                                                    );
                                                  }}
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
                                </div>
                              )}

                              {/* Teks pada section ini */}
                              {sec.texts.length > 0 && (
                                <div className="space-y-2">
                                  <div className="text-[11px] font-bold text-[#6E5D50] uppercase tracking-wider flex items-center gap-1.5">
                                    <FileText size={12} /> Teks
                                  </div>
                                  <div className="space-y-2">
                                    {sec.texts.map((slot) => {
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
                                          onClick={() =>
                                            handleFocusInPreview(slot.slotKey, "text")
                                          }
                                          className={`p-2 rounded-md border transition-all space-y-1 ${
                                            isHighlighted
                                              ? "border-[#F5A638] ring-2 ring-[#F5A638]/35 bg-[#FFF8EC]"
                                              : "border-[#E4DDD4] bg-[#FAF6F0] hover:border-[#CDB9A2]"
                                          }`}
                                        >
                                          <div className="flex items-center justify-between gap-2">
                                            <label className="text-[11px] font-semibold text-[#24140B] block truncate cursor-pointer">
                                              {slot.label}
                                            </label>
                                            <button
                                              type="button"
                                              onClick={(e) => {
                                                e.stopPropagation();
                                                handleFocusInPreview(
                                                  slot.slotKey,
                                                  "text"
                                                );
                                              }}
                                              title="Sorot teks ini di preview"
                                              className="text-[#8A7B70] hover:text-[#361E10] p-0.5 rounded transition-colors cursor-pointer shrink-0"
                                            >
                                              <Crosshair size={12} />
                                            </button>
                                          </div>
                                          {slot.defaultValue &&
                                            slot.defaultValue.length > 60 ? (
                                            <Input.TextArea
                                              rows={2}
                                              value={currentValue}
                                              onFocus={() =>
                                                handleFocusInPreview(slot.slotKey, "text")
                                              }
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
                                              onFocus={() =>
                                                handleFocusInPreview(slot.slotKey, "text")
                                              }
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
                              )}

                              {/* Tautan Lokasi (Google Maps) pada section ini */}
                              {sec.maps.length > 0 && (
                                <div className="space-y-2">
                                  <div className="text-[11px] font-bold text-[#6E5D50] uppercase tracking-wider flex items-center gap-1.5">
                                    <MapPin size={12} /> Tautan Lokasi (Google Maps)
                                  </div>
                                  <div className="space-y-2">
                                    {sec.maps.map((slot) => {
                                      const currentUrl =
                                        mapOverrides[slot.slotKey] !== undefined
                                          ? mapOverrides[slot.slotKey]
                                          : slot.defaultUrl;
                                      const isOverridden = Boolean(
                                        mapOverrides[slot.slotKey]
                                      );
                                      const hasValidLink = Boolean(
                                        currentUrl && /^https?:\/\//i.test(currentUrl)
                                      );
                                      const isHighlighted =
                                        highlightedSlotKey === slot.slotKey;

                                      return (
                                        <div
                                          key={slot.slotKey}
                                          data-sidebar-slot={slot.slotKey}
                                          className={`p-2.5 rounded-md border transition-all space-y-1.5 ${isHighlighted
                                            ? "border-[#F5A638] ring-2 ring-[#F5A638]/35 bg-[#FFF8EC]"
                                            : "border-[#E4DDD4] bg-[#FAF6F0]"
                                            }`}
                                        >
                                          <div className="flex items-center justify-between gap-2">
                                            <span className="text-xs font-semibold text-[#24140B] truncate">
                                              {slot.label}
                                            </span>
                                            <button
                                              type="button"
                                              onClick={() =>
                                                handleFocusInPreview(
                                                  slot.slotKey,
                                                  "map"
                                                )
                                              }
                                              title="Sorot tombol peta di preview"
                                              className="text-[#8A7B70] hover:text-[#361E10] p-0.5 rounded transition-colors cursor-pointer shrink-0"
                                            >
                                              <Crosshair size={12} />
                                            </button>
                                          </div>
                                          <div className="flex items-center gap-1.5">
                                            <Input
                                              size="small"
                                              value={currentUrl}
                                              onFocus={() =>
                                                handleFocusInPreview(slot.slotKey, "map")
                                              }
                                              onChange={(e) =>
                                                handleMapUpdate(
                                                  slot.slotKey,
                                                  e.target.value
                                                )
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
                            </div>
                          )}
                        </div>
                      );
                    })}
                </div>
              )}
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
                  <Video size={14} />{" "}
                  {videoGreetingAddon?.name
                    ? `Add-on ${videoGreetingAddon.name}`
                    : "Add-on Video Greeting"}
                </span>
                <Tag
                  color={
                    !isVideoGreetingAvailable
                      ? "default"
                      : videoGreetingMode === "active"
                        ? "success"
                        : videoGreetingMode === "watermark"
                          ? "warning"
                          : "default"
                  }
                  className="!m-0 text-[10px]"
                >
                  {!isVideoGreetingAvailable
                    ? "Nonaktif"
                    : videoGreetingMode === "active"
                      ? "Aktif"
                      : videoGreetingMode === "watermark"
                        ? "Watermark"
                        : "Nonaktif"}
                </Tag>
              </div>

              <Segmented
                block
                size="small"
                disabled={!isVideoGreetingAvailable}
                value={isVideoGreetingAvailable ? videoGreetingMode : "disabled"}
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
                  autoPlayAudio
                  interactiveContentEditing
                  focusSlotRequest={focusSlotRequest}
                  externalAudioMuted={isPlayingAudio}
                  onAudioToggle={(playing) => {
                    if (playing && audioPlayerRef.current) {
                      audioPlayerRef.current.pause();
                      setIsPlayingAudio(false);
                    }
                  }}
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
                  autoPlayAudio
                  interactiveContentEditing
                  focusSlotRequest={focusSlotRequest}
                  externalAudioMuted={isPlayingAudio}
                  onAudioToggle={(playing) => {
                    if (playing && audioPlayerRef.current) {
                      audioPlayerRef.current.pause();
                      setIsPlayingAudio(false);
                    }
                  }}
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
                autoPlayAudio
                interactiveContentEditing
                focusSlotRequest={focusSlotRequest}
                externalAudioMuted={isPlayingAudio}
                onAudioToggle={(playing) => {
                  if (playing && audioPlayerRef.current) {
                    audioPlayerRef.current.pause();
                    setIsPlayingAudio(false);
                  }
                }}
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
