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
  Card,
  Input,
  Segmented,
  Space,
  Tag,
  Typography,
  Tabs,
  Modal,
  Empty,
  Skeleton,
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
  Info,
  Video,
  Layers,
  Heart,
  Calendar,
  MapPin,
  ExternalLink,
} from "lucide-react";
import { useDesignerTemplates } from "@/app/(designer)/designer/DesignerTemplatesContext";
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

const { Title } = Typography;

function isValidPhotoUrl(url: string | undefined): boolean {
  if (!url || typeof url !== "string") return false;
  const trimmed = url.trim();
  if (!trimmed || trimmed === "undefined" || trimmed === "null") return false;
  if (trimmed.startsWith("data:image/")) return true;
  if (trimmed.startsWith("blob:")) return true;
  if (trimmed.startsWith("https://")) return true;
  if (trimmed.startsWith("http://") && !trimmed.includes("localhost") && !trimmed.includes("127.0.0.1")) return true;
  if (trimmed.startsWith("/") && /\.(jpg|jpeg|png|webp|svg)(\?.*)?$/i.test(trimmed)) return true;
  return false;
}

const BLOCK_METAS: Record<string, { label: string; icon: React.ReactNode }> = {
  cover: { label: "Sampul (Cover)", icon: <FileText size={13} className="text-[#3D2516]" /> },
  couple: { label: "Mempelai Pasangan", icon: <Heart size={13} className="text-[#3D2516]" /> },
  event_details: { label: "Acara & Waktu", icon: <Calendar size={13} className="text-[#3D2516]" /> },
  event: { label: "Acara & Waktu", icon: <Calendar size={13} className="text-[#3D2516]" /> },
  gallery: { label: "Galeri Foto", icon: <ImageIcon size={13} className="text-[#3D2516]" /> },
  closing: { label: "Penutup", icon: <CheckCircle2 size={13} className="text-[#3D2516]" /> },
  penutup: { label: "Penutup", icon: <CheckCircle2 size={13} className="text-[#3D2516]" /> },
};

export default function TemplateContentEditorPage() {
  const params = useParams();
  const router = useRouter();
  const { message } = AntdApp.useApp();
  const id = typeof params?.id === "string" ? params.id : "";

  const {
    getTemplate,
    saveTemplate,
    isInitialized,
  } = useDesignerTemplates();

  const template = getTemplate(id);

  // Viewport Device State
  const [previewDevice, setPreviewDevice] = useState<"phone" | "tablet" | "desktop">("phone");

  // Content & Field State
  const [simulationData, setSimulationData] = useState<Record<string, string>>({});
  const [photoOverrides, setPhotoOverrides] = useState<Record<string, string>>({});
  const [mapOverrides, setMapOverrides] = useState<Record<string, string>>({});
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // Audio State
  const [audioUrl, setAudioUrl] = useState<string>("");
  const [audioTitle, setAudioTitle] = useState<string>("");
  const [audioSize, setAudioSize] = useState<number>(0);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);

  // Video Greeting Simulator
  const [videoGreetingMode, setVideoGreetingMode] = useState<"disabled" | "watermark" | "active">("disabled");

  // Active photo slot picker
  const [activePhotoSlot, setActivePhotoSlot] = useState<string | null>(null);
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const audioInputRef = useRef<HTMLInputElement | null>(null);

  // Active Sidebar Tab State & Slot Selection
  const [activeTab, setActiveTab] = useState<string>("content");
  const [highlightedSlotKey, setHighlightedSlotKey] = useState<string | null>(null);
  const highlightTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleSlotSelect = useCallback((slotKey: string) => {
    if (!slotKey) return;
    setActiveTab("content");
    setHighlightedSlotKey(slotKey);

    if (highlightTimeoutRef.current) {
      clearTimeout(highlightTimeoutRef.current);
    }
    highlightTimeoutRef.current = setTimeout(() => {
      setHighlightedSlotKey(null);
    }, 1600);

    setTimeout(() => {
      const el = document.querySelector(`[data-sidebar-slot="${slotKey}"]`);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }, 60);
  }, []);

  useEffect(() => {
    return () => {
      if (highlightTimeoutRef.current) {
        clearTimeout(highlightTimeoutRef.current);
      }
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

  // Load initial template data into state
  useEffect(() => {
    if (template) {
      if (template.defaultSimulationData) {
        setSimulationData(template.defaultSimulationData);
      }
      if (template.photoOverrides) {
        setPhotoOverrides(template.photoOverrides);
      }
      if (template.mapOverrides) {
        setMapOverrides(template.mapOverrides);
      }
      if (template.audioUrl) {
        setAudioUrl(template.audioUrl);
        setAudioTitle(template.backgroundMusic?.title || "Musik Latar Template");
        setAudioSize(template.backgroundMusic?.size || 0);
      } else if (template.backgroundMusic?.url) {
        setAudioUrl(template.backgroundMusic.url);
        setAudioTitle(template.backgroundMusic.title || "Musik Latar Template");
        setAudioSize(template.backgroundMusic.size || 0);
      }
    }
  }, [template]);

  // Ekstraksi seluruh slot foto nyata template
  const photoSlots: TemplatePhotoSlot[] = useMemo(() => {
    if (!template) return [];
    return getTemplatePhotoSlots(template);
  }, [template]);

  // Ekstraksi seluruh slot teks nyata template (100% dari template, tanpa dummy)
  const textSlots: TemplateTextSlot[] = useMemo(() => {
    if (!template) return [];
    return getTemplateTextSlots(template);
  }, [template]);

  // Ekstraksi seluruh slot tautan peta / lokasi template
  const mapSlots: TemplateMapSlot[] = useMemo(() => {
    if (!template) return [];
    return getTemplateMapSlots(template);
  }, [template]);

  // Kelompokkan field teks berdasarkan sectionContext
  const groupedTextSlots = useMemo(() => {
    const groups: Record<string, TemplateTextSlot[]> = {};
    for (const slot of textSlots) {
      const sectionKey = slot.sectionContext || "cover";
      if (!groups[sectionKey]) {
        groups[sectionKey] = [];
      }
      groups[sectionKey].push(slot);
    }
    return groups;
  }, [textSlots]);

  // ---------------------------------------------------------------------------
  // Canvas & Photo Interaction Handlers
  // ---------------------------------------------------------------------------
  const handleFieldUpdate = useCallback((fieldKey: string, value: string) => {
    setSimulationData((prev) => ({
      ...prev,
      [fieldKey]: value,
    }));
    setHasUnsavedChanges(true);
  }, []);

  const handleMapUpdate = useCallback((slotKey: string, value: string) => {
    setMapOverrides((prev) => ({
      ...prev,
      [slotKey]: value,
    }));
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

    // Validasi format
    const allowedExtensions = [".jpg", ".jpeg", ".png", ".webp"];
    const ext = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
    if (!allowedExtensions.includes(ext)) {
      message.error("Format gambar tidak didukung. Harap gunakan JPG, JPEG, PNG, atau WebP.");
      return;
    }

    // Validasi ukuran maks 5 MB
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      message.error("Ukuran gambar melebihi batas 5 MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      if (dataUrl) {
        setPhotoOverrides((prev) => ({
          ...prev,
          [activePhotoSlot]: dataUrl,
        }));
        setHasUnsavedChanges(true);
        message.success(`Foto untuk "${activePhotoSlot}" berhasil diunggah.`);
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
    message.info(`Foto pada slot "${slotKey}" dikembalikan ke bawaan template.`);
  }, [message]);

  // ---------------------------------------------------------------------------
  // Audio Upload & Player Handlers
  // ---------------------------------------------------------------------------
  const handleAudioFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validasi format
    const allowedExtensions = [".mp3", ".wav", ".ogg"];
    const ext = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
    if (!allowedExtensions.includes(ext)) {
      message.error("Format audio tidak didukung. Harap gunakan MP3, WAV, atau OGG.");
      return;
    }

    // Validasi ukuran maks 5 MB
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      message.error("Ukuran berkas audio melebihi batas maksimal 5 MB.");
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
        message.success(`Musik latar "${file.name}" berhasil diunggah.`);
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
      audioPlayerRef.current.play().then(() => {
        setIsPlayingAudio(true);
      }).catch((err) => {
        console.warn("Audio play error:", err);
      });
    }
  };

  const handleDeleteAudio = () => {
    if (audioPlayerRef.current) {
      audioPlayerRef.current.pause();
    }
    setIsPlayingAudio(false);
    setAudioUrl("");
    setAudioTitle("");
    setAudioSize(0);
    setHasUnsavedChanges(true);
    message.info("Musik latar telah dihapus.");
  };

  // ---------------------------------------------------------------------------
  // Save & Reset Handlers
  // ---------------------------------------------------------------------------
  const handleSaveAll = () => {
    if (!template) return;

    // Perbarui raw HTML dengan data simulasi dan foto yang telah diedit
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

    saveTemplate({
      id: String(template.id),
      name: template.name,
      slug: template.slug,
      themeCategory: template.themeCategory || template.style,
      primaryColor: template.primaryColor,
      secondaryColor: template.secondaryColor,
      combinedRawHtml: updatedHtml,
      initialCombinedRawHtml: template.initialCombinedRawHtml || template.combinedRawHtml,
      defaultSimulationData: simulationData,
      photoOverrides: photoOverrides,
      mapOverrides: mapOverrides,
      audioUrl: audioUrl || undefined,
      backgroundMusic: audioUrl
        ? {
            title: audioTitle || "Musik Latar Template",
            url: audioUrl,
            size: audioSize || 0,
          }
        : undefined,
    });

    setHasUnsavedChanges(false);
    message.success("Seluruh perubahan teks, foto bawaan, dan musik latar berhasil disimpan!");
  };

  const handleResetToJSON = () => {
    Modal.confirm({
      title: "Reset ke Bawaan JSON",
      content:
        "Kembalikan seluruh teks, foto, dan musik ke kondisi asli bawaan file JSON template? Seluruh perubahan yang belum disimpan akan dikembalikan.",
      okText: "Ya, Kembalikan ke Bawaan",
      cancelText: "Batal",
      okButtonProps: { danger: true },
      onOk: () => {
        if (!template) return;
        const initialHtml = template.initialCombinedRawHtml || template.combinedRawHtml;
        setSimulationData({});
        setPhotoOverrides({});
        setMapOverrides({});
        setAudioUrl(template.audioUrl || "");
        setAudioTitle(template.backgroundMusic?.title || "");
        setAudioSize(template.backgroundMusic?.size || 0);

        saveTemplate({
          id: String(template.id),
          name: template.name,
          slug: template.slug,
          themeCategory: template.themeCategory || template.style,
          primaryColor: template.primaryColor,
          secondaryColor: template.secondaryColor,
          combinedRawHtml: initialHtml,
          defaultSimulationData: {},
          photoOverrides: {},
          mapOverrides: {},
        });

        setHasUnsavedChanges(false);
        message.info("Konten template berhasil dikembalikan ke kondisi awal JSON.");
      },
    });
  };

  if (!template) {
    if (!isInitialized) {
      return (
        <div className="space-y-4 p-6">
          <Card className="rounded-[10px] border-[#EAE5DF] bg-white shadow-xs p-6">
            <Skeleton active paragraph={{ rows: 4 }} />
          </Card>
        </div>
      );
    }
    return (
      <div className="p-6">
        <Card className="rounded-[10px] border-[#EAE5DF] bg-white shadow-xs py-12 text-center">
          <Empty description="Template tidak ditemukan.">
            <Link href="/designer/templates">
              <Button
                type="primary"
                icon={<ArrowLeft size={16} />}
                className="!bg-[#FFAD38] !text-[#3D2516] !font-medium hover:!bg-[#F5A623] !border-[#FFAD38] !rounded-lg"
              >
                Kembali ke Template Management
              </Button>
            </Link>
          </Empty>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-4">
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

      {/* Top Header & Actions Bar */}
      <Card
        className="rounded-[10px] border-[#EAE5DF] bg-white shadow-xs"
        styles={{ body: { padding: "12px 18px" } }}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Left: Back & Title */}
          <div className="flex items-center gap-3">
            <Button
              icon={<ArrowLeft size={15} strokeWidth={1.8} />}
              onClick={() => router.push(`/designer/templates/${template.id}`)}
              className="!rounded-lg !border-[#EAE5DF] text-[#422B1C] hover:!border-[#FFAD38] shrink-0"
            >
              Kembali
            </Button>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <Title level={5} className="!mb-0 !font-['Playfair_Display'] !text-[17px] !text-[#422B1C] truncate">
                  Atur Konten &amp; Pratinjau
                </Title>
                <Tag color="gold" className="!mr-0 font-mono text-[10px] !rounded-[4px] shrink-0">
                  {template.name}
                </Tag>
                {hasUnsavedChanges && (
                  <Tag color="warning" className="!mr-0 text-[10px] !rounded-[4px] animate-pulse shrink-0">
                    Belum Disimpan
                  </Tag>
                )}
              </div>
              <span className="text-xs text-[#99918A] block truncate">
                Sesuaikan teks bawaan, foto, dan musik latar template.
              </span>
            </div>
          </div>

          {/* Center: Viewport Switcher */}
          <div className="flex items-center justify-center shrink-0">
            <Segmented
              value={previewDevice}
              onChange={(val) => setPreviewDevice(val as any)}
              options={[
                { value: "phone", icon: <Smartphone size={13} />, label: "Mobile" },
                { value: "tablet", icon: <Tablet size={13} />, label: "Tablet" },
                { value: "desktop", icon: <Monitor size={13} />, label: "Desktop" },
              ]}
              className="p-1 bg-[#FAF8F5] border border-[#EAE5DF] rounded-lg text-xs"
            />
          </div>

          {/* Right: Actions */}
          <Space wrap size={8} className="justify-end shrink-0">
            <Button
              icon={<RotateCcw size={14} />}
              onClick={handleResetToJSON}
              className="!rounded-lg !border-[#EAE5DF] text-[#422B1C] !text-xs"
            >
              Reset Bawaan
            </Button>
            <Button
              type="primary"
              icon={<Save size={14} />}
              onClick={handleSaveAll}
              className="!bg-[#3D2516] !text-[#FFAD38] !border-[#3D2516] hover:!bg-[#4d3221] !font-medium !rounded-lg !text-xs"
            >
              Simpan Perubahan
            </Button>
          </Space>
        </div>
      </Card>

      {/* Single-line Clean Instructions Banner */}
      <div className="flex items-center justify-between gap-3 px-4 py-2.5 bg-[#FAF8F5] border border-[#EAE5DF] rounded-lg text-xs text-[#7A6B63]">
        <div className="flex items-center gap-2">
          <Info size={15} className="text-[#3D2516] shrink-0" />
          <span>
            Klik 2x pada teks untuk mengubah isi, atau klik bingkai foto untuk mengunggah gambar bawaan template.
          </span>
        </div>
        <span className="hidden sm:inline-block text-[11px] text-[#99918A]">
          Sinkronisasi dua arah otomatis antara kanvas dan sidebar
        </span>
      </div>

      {/* Main 2-Column Responsive Workspace Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Kolom Kiri: Kanvas Pratinjau Interaktif */}
        <div className="lg:col-span-7 xl:col-span-8 flex flex-col items-center">
          <div className="w-full flex justify-center p-3 sm:p-6 bg-[#F2EFE9] rounded-[14px] border border-[#EAE5DF] overflow-x-auto min-h-[780px]">
            {previewDevice === "phone" ? (
              <div
                className="w-[390px] box-content max-w-full h-[740px] rounded-[38px] border-[8px] border-[#2B231D] shadow-2xl overflow-hidden bg-white flex flex-col my-auto transition-all duration-300"
                style={{ boxSizing: "content-box" }}
              >
                {/* Phone Speaker Bezel Header */}
                <div className="h-5 bg-[#2B231D] flex items-center justify-center shrink-0">
                  <div className="h-1 w-12 bg-stone-700 rounded-full" />
                </div>

                {/* Phone Screen Viewport */}
                <div className="flex-1 w-[390px] min-h-0 overflow-hidden bg-white">
                  <UnifiedTemplatePreview
                    template={template}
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

                {/* Phone Home Indicator Bar */}
                <div className="h-4 bg-white flex items-center justify-center pb-1 shrink-0">
                  <div className="h-1 w-24 bg-stone-300 rounded-full" />
                </div>
              </div>
            ) : previewDevice === "tablet" ? (
              <div
                className="w-[768px] box-content max-w-full h-[740px] rounded-[24px] border-[8px] border-[#2B231D] shadow-2xl overflow-hidden bg-white flex flex-col my-auto transition-all duration-300"
                style={{ boxSizing: "content-box" }}
              >
                <div className="flex-1 w-full min-h-0 overflow-hidden bg-white">
                  <UnifiedTemplatePreview
                    template={template}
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
              <div className="w-full h-[740px] border border-[#EAE5DF] rounded-lg bg-white shadow-xs overflow-hidden transition-all duration-300">
                <UnifiedTemplatePreview
                  template={template}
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
          </div>
        </div>

        {/* Kolom Kanan: Sidebar Pendamping */}
        <div className="lg:col-span-5 xl:col-span-4 space-y-4">
          <Card
            className="rounded-[14px] border-[#EAE5DF] bg-white shadow-xs flex flex-col h-[780px] overflow-hidden"
            styles={{
              body: {
                padding: "16px 18px",
                display: "flex",
                flexDirection: "column",
                height: "100%",
                overflow: "hidden",
              },
            }}
          >
            <Tabs
              activeKey={activeTab}
              onChange={setActiveTab}
              size="small"
              tabBarStyle={{ marginBottom: 12 }}
              more={{ icon: null }}
              className="w-full flex-1 flex flex-col min-h-0"
              items={[
                // Tab 1: Foto & Teks Bawaan Template
                {
                  key: "content",
                  label: (
                    <span className="flex items-center gap-1.5 font-medium">
                      <Sliders size={13} /> Konten
                    </span>
                  ),
                  children: (
                    <div className="space-y-4 pt-1 h-[620px] overflow-y-auto pr-2">
                      <div className="text-xs text-[#7A6B63] bg-[#FAF8F5] p-3 rounded-lg border border-[#EAE5DF] leading-relaxed">
                        Edit foto atau teks di bawah ini. Anda juga dapat mengklik langsung bingkai foto atau klik 2x teks pada kanvas pratinjau.
                      </div>

                      {/* 1. Slot Foto Template (Deteksi Otomatis) */}
                      <div className="space-y-3 border-b border-[#EAE5DF]/80 pb-4">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-xs text-[#422B1C] flex items-center gap-1.5">
                            <ImageIcon size={14} className="text-[#3D2516]" /> Slot Foto Template
                          </span>
                          <Tag color="gold" className="!mr-0 font-mono text-[10px] !rounded-[4px]">
                            {photoSlots.length} Slot
                          </Tag>
                        </div>

                        {photoSlots.length === 0 ? (
                          <div className="p-4 text-center border border-[#EAE5DF] rounded-lg bg-[#FAF8F5]">
                            <span className="text-[11px] text-[#99918A]">
                              Tidak ada slot foto yang terdeteksi pada template ini.
                            </span>
                          </div>
                        ) : (
                          <div className="space-y-3">
                            {photoSlots.map((slot) => {
                              const currentVal = photoOverrides[slot.slotKey] || slot.currentSrc || "";
                              const isOverridden = Boolean(photoOverrides[slot.slotKey]);
                              const hasValidPhoto = isValidPhotoUrl(currentVal);
                              const isHighlighted = highlightedSlotKey === slot.slotKey;

                              return (
                                <div
                                  key={slot.slotKey}
                                  data-sidebar-slot={slot.slotKey}
                                  id={`sidebar-slot-${slot.slotKey}`}
                                  className={`p-3 rounded-lg border transition-all duration-300 space-y-2.5 ${
                                    isHighlighted
                                      ? "ring-2 ring-[#3D2516]/25 border-[#3D2516] bg-[#F7F4EE]"
                                      : "border-[#EAE5DF] bg-[#FAF8F5]"
                                  }`}
                                >
                                  <div className="flex items-center justify-between">
                                    <span className="font-medium text-xs text-[#422B1C]">
                                      {slot.label}
                                    </span>
                                    <code className="text-[10px] text-[#7A6B63] bg-white px-1.5 py-0.5 rounded border border-[#EAE5DF] font-mono">
                                      {slot.slotKey}
                                    </code>
                                  </div>

                                  <div className="flex items-center gap-3">
                                    <div className="w-16 h-16 rounded-md border border-[#EAE5DF] bg-[#FAF8F5] overflow-hidden shrink-0 flex items-center justify-center">
                                      {hasValidPhoto ? (
                                        // eslint-disable-next-line @next/next/no-img-element
                                        <img
                                          src={currentVal}
                                          alt={slot.label}
                                          className="w-full h-full object-cover"
                                          onError={(e) => {
                                            (e.currentTarget as HTMLElement).style.display = "none";
                                          }}
                                        />
                                      ) : (
                                        <ImageIcon size={18} className="text-[#99918A]" />
                                      )}
                                    </div>
                                    <div className="space-y-1.5 flex-1">
                                      <div className="flex items-center gap-1.5 flex-wrap">
                                        <Button
                                          size="small"
                                          icon={<Upload size={12} />}
                                          onClick={() => handlePhotoPick(slot.slotKey)}
                                          className="!rounded-md !text-xs !border-[#EAE5DF] text-[#422B1C]"
                                        >
                                          {hasValidPhoto ? "Ganti Foto" : "Unggah Foto"}
                                        </Button>
                                        {isOverridden && (
                                          <Button
                                            size="small"
                                            onClick={() => handleRemovePhotoOverride(slot.slotKey)}
                                            className="!rounded-md !text-xs !border-[#EAE5DF] text-[#7A6B63]"
                                            title="Kembalikan ke foto bawaan template"
                                          >
                                            Reset
                                          </Button>
                                        )}
                                      </div>
                                      <span className="block text-[10px] text-[#99918A]">
                                        Maks. 5 MB (JPG, PNG, WebP)
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      {/* 2. Tautan Lokasi (Google Maps) */}
                      {mapSlots.length > 0 && (
                        <div className="space-y-3 border-b border-[#EAE5DF]/80 pb-4">
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-xs text-[#422B1C] flex items-center gap-1.5">
                              <MapPin size={14} className="text-[#3D2516]" /> Tautan Lokasi (Google Maps)
                            </span>
                            <Tag color="gold" className="!mr-0 font-mono text-[10px] !rounded-[4px]">
                              {mapSlots.length} Lokasi
                            </Tag>
                          </div>

                          <div className="space-y-2.5">
                            {mapSlots.map((slot) => {
                              const currentUrl =
                                mapOverrides[slot.slotKey] !== undefined
                                  ? mapOverrides[slot.slotKey]
                                  : slot.defaultUrl;
                              const isOverridden = Boolean(mapOverrides[slot.slotKey]);
                              const isHighlighted = highlightedSlotKey === slot.slotKey;
                              const hasValidLink = Boolean(currentUrl && /^https?:\/\//i.test(currentUrl));

                              return (
                                <div
                                  key={slot.slotKey}
                                  data-sidebar-slot={slot.slotKey}
                                  id={`sidebar-slot-${slot.slotKey}`}
                                  className={`p-3 rounded-lg border transition-all duration-300 space-y-2 ${
                                    isHighlighted
                                      ? "ring-2 ring-[#3D2516]/25 border-[#3D2516] bg-[#F7F4EE]"
                                      : "border-[#EAE5DF] bg-[#FAF8F5]"
                                  }`}
                                >
                                  <div className="flex items-center justify-between">
                                    <span className="font-medium text-xs text-[#422B1C]">
                                      {slot.label}
                                    </span>
                                    <code className="text-[10px] text-[#7A6B63] bg-white px-1.5 py-0.5 rounded border border-[#EAE5DF] font-mono">
                                      {slot.slotKey}
                                    </code>
                                  </div>

                                  <div className="space-y-1.5">
                                    <div className="flex items-center gap-2">
                                      <Input
                                        size="small"
                                        value={currentUrl}
                                        onChange={(e) => handleMapUpdate(slot.slotKey, e.target.value)}
                                        placeholder="https://maps.app.goo.gl/... atau https://maps.google.com/?q=..."
                                        className="!rounded-md !text-xs !border-[#EAE5DF] bg-white flex-1"
                                      />
                                      {hasValidLink && (
                                        <Button
                                          size="small"
                                          icon={<ExternalLink size={12} />}
                                          href={currentUrl}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="!rounded-md !text-xs !border-[#EAE5DF] text-[#422B1C] shrink-0"
                                          title="Buka tautan di tab baru"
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
                                          className="!rounded-md !text-xs !border-[#EAE5DF] text-[#7A6B63] shrink-0"
                                          title="Kembalikan ke tautan bawaan"
                                        >
                                          Reset
                                        </Button>
                                      )}
                                    </div>
                                    <span className="block text-[10px] text-[#99918A]">
                                      Tautan Google Maps akan dibuka saat tamu mengklik tombol peta di undangan.
                                    </span>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* 3. Teks Bawaan Template */}
                      <div className="space-y-3 pt-1">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-xs text-[#422B1C] flex items-center gap-1.5">
                            <FileText size={14} className="text-[#3D2516]" /> Teks Bawaan Template
                          </span>
                          <Tag className="!mr-0 font-mono text-[10px] !rounded-[4px] bg-[#FAF8F5] text-[#7A6B63] border-[#EAE5DF]">
                            {textSlots.length} Kolom
                          </Tag>
                        </div>

                        {textSlots.length === 0 ? (
                          <div className="p-4 text-center border border-[#EAE5DF] rounded-lg bg-[#FAF8F5]">
                            <span className="text-[11px] text-[#99918A]">
                              Tidak ada kolom teks yang terdeteksi dalam template.
                            </span>
                          </div>
                        ) : (
                          Object.entries(groupedTextSlots).map(([sectionKey, slots]) => {
                            const meta = BLOCK_METAS[sectionKey] || {
                              label: sectionKey.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
                              icon: <Layers size={13} className="text-[#3D2516]" />,
                            };

                            return (
                              <div key={sectionKey} className="space-y-2.5 pb-3 border-b border-[#EAE5DF]/60 last:border-b-0">
                                <span className="font-semibold text-xs text-[#422B1C] flex items-center gap-1.5">
                                  {meta.icon} {meta.label}
                                </span>

                                <div className="space-y-2.5 pl-1">
                                  {slots.map((slot) => {
                                    const currentValue =
                                      simulationData[slot.slotKey] !== undefined
                                        ? simulationData[slot.slotKey]
                                        : slot.defaultValue;
                                    const isHighlighted = highlightedSlotKey === slot.slotKey;

                                    return (
                                      <div
                                        key={slot.slotKey}
                                        data-sidebar-slot={slot.slotKey}
                                        id={`sidebar-slot-${slot.slotKey}`}
                                        className={`p-2.5 rounded-lg border transition-all duration-300 space-y-1.5 ${
                                          isHighlighted
                                            ? "ring-2 ring-[#3D2516]/25 border-[#3D2516] bg-[#F7F4EE]"
                                            : "border-[#EAE5DF] bg-[#FAF8F5]"
                                        }`}
                                      >
                                        <div className="flex items-center justify-between">
                                          <label className="text-[11px] font-medium text-[#422B1C]">
                                            {slot.label}
                                          </label>
                                          <code className="text-[9px] text-[#99918A] font-mono">
                                            {slot.slotKey}
                                          </code>
                                        </div>
                                        {slot.defaultValue && slot.defaultValue.length > 60 ? (
                                          <Input.TextArea
                                            rows={2}
                                            value={currentValue}
                                            onChange={(e) => handleFieldUpdate(slot.slotKey, e.target.value)}
                                            placeholder={`Isi ${slot.label}...`}
                                            className="!rounded-md !text-xs !border-[#EAE5DF] bg-white focus:bg-white"
                                          />
                                        ) : (
                                          <Input
                                            size="small"
                                            value={currentValue}
                                            onChange={(e) => handleFieldUpdate(slot.slotKey, e.target.value)}
                                            placeholder={`Isi ${slot.label}...`}
                                            className="!rounded-md !text-xs !border-[#EAE5DF] bg-white focus:bg-white"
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
                  ),
                },

                // Tab 2: Musik Latar (Audio MP3)
                {
                  key: "audio",
                  label: (
                    <span className="flex items-center gap-1.5 font-medium">
                      <Music size={13} /> Musik
                      {audioUrl && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[#258447]" />
                      )}
                    </span>
                  ),
                  children: (
                    <div className="space-y-3.5 pt-1 h-[620px] overflow-y-auto pr-2">
                      <div className="text-xs text-[#7A6B63] bg-[#FAF8F5] p-3 rounded-lg border border-[#EAE5DF] leading-relaxed">
                        Tambahkan lagu latar undangan. Tombol pemutar audio mengambang akan otomatis aktif di dalam pratinjau.
                      </div>

                      {audioUrl ? (
                        <div className="p-3 rounded-lg border border-[#EAE5DF] bg-white space-y-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Music size={16} className="text-[#3D2516]" />
                              <div>
                                <span className="font-semibold text-xs text-[#422B1C] block line-clamp-1">
                                  {audioTitle || "Musik Latar Template"}
                                </span>
                                {audioSize > 0 && (
                                  <span className="text-[10px] text-[#99918A]">
                                    {formatByteSize(audioSize)}
                                  </span>
                                )}
                              </div>
                            </div>
                            <Tag color="success" className="!mr-0 text-[10px] !rounded-[4px] font-semibold">
                              Aktif
                            </Tag>
                          </div>

                          {/* Mini Audio Controls */}
                          <div className="flex items-center gap-2 pt-1 border-t border-[#EAE5DF]/60">
                            <Button
                              size="small"
                              icon={isPlayingAudio ? <Pause size={12} /> : <Play size={12} />}
                              onClick={handleToggleMiniAudio}
                              className="!rounded-md !text-xs !bg-[#3D2516] !text-white !border-[#3D2516]"
                            >
                              {isPlayingAudio ? "Jeda" : "Putar Musik"}
                            </Button>
                            <Button
                              size="small"
                              icon={<Upload size={12} />}
                              onClick={() => audioInputRef.current?.click()}
                              className="!rounded-md !text-xs !border-[#EAE5DF]"
                            >
                              Ganti
                            </Button>
                            <Button
                              size="small"
                              danger
                              icon={<Trash2 size={12} />}
                              onClick={handleDeleteAudio}
                              className="!rounded-md !text-xs"
                            >
                              Hapus
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div className="p-5 text-center border-2 border-dashed border-[#EAE5DF] rounded-lg bg-[#FAF8F5] space-y-2">
                          <Music size={24} className="text-[#99918A] mx-auto" />
                          <div>
                            <span className="text-xs font-semibold text-[#422B1C] block">
                              Belum Ada Musik Latar
                            </span>
                            <span className="text-[11px] text-[#99918A] block">
                              Maksimal 5 MB (.mp3, .wav, .ogg)
                            </span>
                          </div>
                          <Button
                            size="small"
                            type="primary"
                            icon={<Upload size={13} />}
                            onClick={() => audioInputRef.current?.click()}
                            className="!bg-[#3D2516] !text-[#FFAD38] !border-[#3D2516] hover:!bg-[#4d3221] !font-medium !rounded-md"
                          >
                            Unggah Berkas Audio
                          </Button>
                        </div>
                      )}
                    </div>
                  ),
                },

                // Tab 3: Simulasi Add-on Video Greeting
                {
                  key: "addons",
                  label: (
                    <span className="flex items-center gap-1.5 font-medium">
                      <Video size={13} /> Add-on
                    </span>
                  ),
                  children: (
                    <div className="space-y-3 pt-1 h-[620px] overflow-y-auto pr-2">
                      <div className="p-3 rounded-lg border border-[#EAE5DF] bg-white space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-xs text-[#422B1C] flex items-center gap-1.5">
                            <Video size={14} className="text-[#3D2516]" /> Add-on Video Greeting
                          </span>
                          <Tag
                            color={
                              videoGreetingMode === "active"
                                ? "success"
                                : videoGreetingMode === "watermark"
                                ? "warning"
                                : "default"
                            }
                            className="!mr-0 text-[10px] uppercase font-bold !rounded-[4px]"
                          >
                            {videoGreetingMode === "active"
                              ? "Aktif"
                              : videoGreetingMode === "watermark"
                              ? "Watermark"
                              : "Nonaktif"}
                          </Tag>
                        </div>

                        <p className="text-[11px] text-[#7A6B63] mb-0 leading-relaxed">
                          Uji tampilan komponen ucapan video interaktif tamu (kamera vertikal 9:16 + feed cerita Instagram) yang disuntikkan ke area Hadiah &amp; Ucapan.
                        </p>

                        <Segmented
                          block
                          size="small"
                          value={videoGreetingMode}
                          onChange={(val) => setVideoGreetingMode(val as any)}
                          options={[
                            { value: "disabled", label: "Nonaktif" },
                            { value: "watermark", label: "Watermark" },
                            { value: "active", label: "Aktif (Lunas)" },
                          ]}
                        />

                        {videoGreetingMode === "watermark" && (
                          <div className="text-[11px] text-[#7A6B63] bg-[#FAF8F5] p-2 rounded-md border border-[#EAE5DF]">
                            Badge watermark &quot;Add-on Belum Aktif&quot; ditampilkan pada pratinjau untuk undangan yang belum mengaktifkan add-on video greeting.
                          </div>
                        )}
                      </div>
                    </div>
                  ),
                },
              ]}
            />

            {/* Sticky Action Footer */}
            <div className="pt-3 mt-auto border-t border-[#EAE5DF] flex items-center justify-between gap-2 shrink-0 bg-white">
              <Button
                size="small"
                icon={<RotateCcw size={13} />}
                onClick={handleResetToJSON}
                className="!rounded-md !border-[#EAE5DF] text-[#7A6B63] hover:text-[#422B1C] !text-xs"
              >
                Reset Bawaan
              </Button>
              <div className="flex items-center gap-2">
                {hasUnsavedChanges && (
                  <span className="text-[11px] text-[#FFAD38] font-medium hidden sm:inline">
                    Ada perubahan
                  </span>
                )}
                <Button
                  size="small"
                  type="primary"
                  icon={<Save size={13} />}
                  onClick={handleSaveAll}
                  className="!bg-[#3D2516] !text-[#FFAD38] !border-[#3D2516] hover:!bg-[#4d3221] !font-medium !rounded-md !text-xs"
                >
                  Simpan Perubahan
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
