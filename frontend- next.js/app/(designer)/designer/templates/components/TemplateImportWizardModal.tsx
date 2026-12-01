"use client";

import React, { useRef, useState, useMemo, useCallback } from "react";
import {
  Upload as UploadIcon,
  FileArchive,
  CheckCircle2,
  Save,
  Send,
  Smartphone,
  Monitor,
  Calendar,
  Image as ImageIcon,
  Clock,
  Music,
  UserCheck,
  BookOpen,
  Gift,
  MapPin,
  Video,
  ArrowRight,
  ArrowLeft,
  Plus,
  Trash2,
  Palette,
  Info,
} from "lucide-react";
import {
  Modal,
  Steps,
  Button,
  Input,
  Select,
  Card,
  Tag,
  Typography,
  Alert,
  Segmented,
  Tooltip,
  Upload,
  App as AntdApp,
} from "antd";
import {
  processPackageZip,
  processTemplateJSONString,
  ImportProcessingResult,
} from "@/lib/template-importer";
import {
  extractPaletteFromTemplateData,
  calculateLuminance,
  ExtractedPaletteResult,
  SemanticColorMapping,
} from "@/lib/palette-extractor";
import {
  validateTemplateForSubmission,
  TemplateValidationReport,
} from "@/lib/validation-engine";
import { getAllGlobalThemePresets } from "@/lib/theme-system";
import { saveAssetToIndexedDB } from "@/lib/designer-storage";
import { InvitationRenderer } from "@/components/invitations/InvitationRenderer";
import { UnifiedTemplatePreview } from "@/components/designer/preview/UnifiedTemplatePreview";
import { SectionConfig } from "@/components/builder/registry";
import {
  LocalDesignerTemplate,
  SubmissionHistoryItem,
} from "../../DesignerTemplatesContext";

const { Dragger } = Upload;
const { Text, Title, Paragraph } = Typography;
const { TextArea } = Input;

interface TemplateImportWizardModalProps {
  open: boolean;
  onCancel: () => void;
  existingTemplates: LocalDesignerTemplate[];
  onImportComplete: (importedTemplate: LocalDesignerTemplate) => void;
}

interface DetectedWidgetInfo {
  key: string;
  name: string;
  detected: boolean;
  count: number;
  locationHint?: string;
}

const TARGET_NINE_WIDGETS = [
  { key: "event_details", name: "Detail Acara (event_details)", icon: Calendar },
  { key: "gallery", name: "Galeri Foto (gallery)", icon: ImageIcon },
  { key: "countdown", name: "Hitung Mundur (countdown)", icon: Clock },
  { key: "music", name: "Musik Latar (music)", icon: Music },
  { key: "rsvp", name: "Konfirmasi Kehadiran (rsvp)", icon: UserCheck },
  { key: "guestbook", name: "Buku Tamu & Ucapan (guestbook)", icon: BookOpen },
  { key: "digital_gift", name: "Hadiah Digital (digital_gift)", icon: Gift },
  { key: "location_maps", name: "Peta Lokasi (location_maps)", icon: MapPin },
  { key: "video_greeting_slot", name: "Slot Video Ucapan (video_greeting_slot)", icon: Video },
];

/**
 * Deep Recursive Widget Scanner:
 * Memindai seluruh struktur JSON secara rekursif (baik standar InviteU, Elementor export, maupun custom JSON)
 * untuk mendeteksi 9 widget resmi InviteU serta dukungan slot video greeting.
 */
function deepScanNineWidgets(
  templateJson: any,
  templateObj?: LocalDesignerTemplate | null
): { widgets: DetectedWidgetInfo[]; hasVideoGreeting: boolean } {
  const counts: Record<string, number> = {};
  const hints: Record<string, string> = {};
  TARGET_NINE_WIDGETS.forEach((t) => {
    counts[t.key] = 0;
  });

  let hasVideoGreetingFlag = false;

  const testString = (str: string, contextHint?: string) => {
    if (!str || typeof str !== "string") return;
    const s = str.toLowerCase();

    // 1. event_details: acara, akad, resepsi, ucx-acara
    if (
      s.includes("event_details") ||
      s.includes("event") ||
      s.includes("acara") ||
      s.includes("ucx-acara") ||
      s.includes("jadwal") ||
      s.includes("reception") ||
      s.includes("ceremony") ||
      s.includes("resepsi") ||
      s.includes("akad")
    ) {
      counts.event_details = (counts.event_details || 0) + 1;
      if (!hints.event_details && contextHint) hints.event_details = contextHint;
    }

    // 2. gallery: galeri, gallery, ucx-galeri
    if (
      s.includes("gallery") ||
      s.includes("galeri") ||
      s.includes("ucx-galeri") ||
      s.includes("photo") ||
      s.includes("media_gallery") ||
      s.includes("album") ||
      s.includes("portfolio")
    ) {
      counts.gallery = (counts.gallery || 0) + 1;
      if (!hints.gallery && contextHint) hints.gallery = contextHint;
    }

    // 3. countdown: countdown, menuju hari, ucx-countdown
    if (
      s.includes("countdown") ||
      s.includes("ucx-countdown") ||
      s.includes("menuju hari") ||
      s.includes("menujuhari") ||
      s.includes("timer") ||
      s.includes("hitung_mundur") ||
      s.includes("hitungmundur")
    ) {
      counts.countdown = (counts.countdown || 0) + 1;
      if (!hints.countdown && contextHint) hints.countdown = contextHint;
    }

    // 4. music: audio, music, musik
    if (
      s.includes("music") ||
      s.includes("musik") ||
      s.includes("audio") ||
      s.includes("sound") ||
      s.includes("song") ||
      s.includes("playlist") ||
      s.includes("bgm")
    ) {
      counts.music = (counts.music || 0) + 1;
      if (!hints.music && contextHint) hints.music = contextHint;
    }

    // 5. rsvp: rsvp, kehadiran, ucx-rsvp
    if (
      s.includes("rsvp") ||
      s.includes("ucx-rsvp") ||
      s.includes("konfirmasi") ||
      s.includes("attendance") ||
      s.includes("kehadiran") ||
      s.includes("form")
    ) {
      counts.rsvp = (counts.rsvp || 0) + 1;
      if (!hints.rsvp && contextHint) hints.rsvp = contextHint;
    }

    // 6. guestbook: ucapan, doa, ucx-ucapan, ucx-wish
    if (
      s.includes("guestbook") ||
      s.includes("ucapan") ||
      s.includes("doa") ||
      s.includes("ucx-ucapan") ||
      s.includes("ucx-wish") ||
      s.includes("buku_tamu") ||
      s.includes("bukutamu") ||
      s.includes("wishes") ||
      s.includes("testimonial") ||
      s.includes("review")
    ) {
      counts.guestbook = (counts.guestbook || 0) + 1;
      if (!hints.guestbook && contextHint) hints.guestbook = contextHint;
    }

    // 7. digital_gift: hadiah, gift, rekening, ucx-hadiah
    if (
      s.includes("gift") ||
      s.includes("amplop") ||
      s.includes("hadiah") ||
      s.includes("ucx-hadiah") ||
      s.includes("rekening") ||
      s.includes("bank") ||
      s.includes("digital_gift") ||
      s.includes("paypal") ||
      s.includes("angpao") ||
      s.includes("price-table")
    ) {
      counts.digital_gift = (counts.digital_gift || 0) + 1;
      if (!hints.digital_gift && contextHint) hints.digital_gift = contextHint;
    }

    // 8. location_maps: google.com/maps, buka peta
    if (
      s.includes("google.com/maps") ||
      s.includes("maps.google") ||
      s.includes("buka peta") ||
      s.includes("bukapeta") ||
      s.includes("map") ||
      s.includes("location") ||
      s.includes("lokasi") ||
      s.includes("peta") ||
      s.includes("denah") ||
      s.includes("google_maps") ||
      s.includes("coordinates")
    ) {
      counts.location_maps = (counts.location_maps || 0) + 1;
      if (!hints.location_maps && contextHint) hints.location_maps = contextHint;
    }

    // 9. video_greeting_slot & support_video_greeting
    if (
      s.includes("video_greeting") ||
      s.includes("videogreeting") ||
      s.includes("video_slot") ||
      s.includes("video_greeting_slot") ||
      s.includes("support_video_greeting") ||
      s.includes("greeting_video")
    ) {
      counts.video_greeting_slot = (counts.video_greeting_slot || 0) + 1;
      hasVideoGreetingFlag = true;
      if (!hints.video_greeting_slot && contextHint) hints.video_greeting_slot = contextHint;
    }
  };

  // Deep recursive scan through any JS object or array
  const deepScan = (node: any, path: string = "") => {
    if (!node) return;

    if (typeof node === "string") {
      testString(node, path);
      return;
    }

    if (typeof node === "boolean" && node === true) {
      const lowerPath = path.toLowerCase();
      if (lowerPath.includes("video") || lowerPath.includes("support_video_greeting")) {
        counts.video_greeting_slot = Math.max(counts.video_greeting_slot || 0, 1);
        hasVideoGreetingFlag = true;
      }
      return;
    }

    if (Array.isArray(node)) {
      node.forEach((item, idx) => deepScan(item, `${path}[${idx}]`));
      return;
    }

    if (typeof node === "object") {
      for (const [key, val] of Object.entries(node)) {
        const lowerKey = key.toLowerCase();

        // Check key name itself
        testString(key, path);

        // Check support_video_greeting specifically
        if (
          lowerKey === "support_video_greeting" ||
          lowerKey === "supportvideogreeting" ||
          lowerKey === "has_video_greeting" ||
          lowerKey === "hasvideoslot"
        ) {
          const isTruthy =
            val === true ||
            val === "true" ||
            val === "yes" ||
            val === 1 ||
            val === "supported";
          if (isTruthy) {
            counts.video_greeting_slot = Math.max(counts.video_greeting_slot || 0, 1);
            hasVideoGreetingFlag = true;
            if (!hints.video_greeting_slot) {
              hints.video_greeting_slot = `Key '${key}' terdeteksi aktif`;
            }
          }
        }

        // Elementor widgetType or elType
        if (lowerKey === "widgettype" || lowerKey === "eltype" || lowerKey === "type") {
          if (typeof val === "string") {
            testString(val, `${path}.${key}`);
          }
        }

        deepScan(val, path ? `${path}.${key}` : key);
      }
    }
  };

  deepScan(templateJson);
  if (templateObj) {
    deepScan(templateObj);
  }

  const widgets: DetectedWidgetInfo[] = TARGET_NINE_WIDGETS.map((t) => ({
    key: t.key,
    name: t.name,
    detected: (counts[t.key] || 0) > 0,
    count: counts[t.key] || 0,
    locationHint: hints[t.key],
  }));

  const hasVideoGreeting = hasVideoGreetingFlag || (counts.video_greeting_slot || 0) > 0;

  return { widgets, hasVideoGreeting };
}

function determineColorHarmony(palette: SemanticColorMapping): {
  name: string;
  description: string;
} {
  const { primary, secondary, background, accent } = palette;
  const pLum = calculateLuminance(primary);
  const bgLum = calculateLuminance(background);
  const hex = (primary + secondary + accent).toLowerCase();

  if (
    hex.includes("c5a") ||
    hex.includes("d4a") ||
    hex.includes("ffad") ||
    hex.includes("e5c") ||
    hex.includes("c89d") ||
    hex.includes("f5a")
  ) {
    return {
      name: "Golden Luxury & Warm Gold",
      description: "Harmoni warna emas dan aksen mewah, sangat cocok untuk tema pesta pernikahan eksklusif.",
    };
  }
  if (
    hex.includes("1a2") ||
    hex.includes("2c3") ||
    hex.includes("0f1") ||
    hex.includes("1e2") ||
    hex.includes("2b3")
  ) {
    return {
      name: "Royal Classic & Deep Navy",
      description: "Harmoni kontras kerajaan dengan dominasi warna navy megah dan tipografi serif berwibawa.",
    };
  }
  if (
    hex.includes("7a9") ||
    hex.includes("8a9") ||
    hex.includes("6b8") ||
    hex.includes("4a6") ||
    hex.includes("556")
  ) {
    return {
      name: "Botanical Sage & Organic Natural",
      description: "Harmoni hijau sage alami yang lembut, menyejukkan, dan memberikan kesan tenang.",
    };
  }
  if (
    hex.includes("d8b") ||
    hex.includes("f4a") ||
    hex.includes("e8c") ||
    hex.includes("e0a") ||
    hex.includes("f2d")
  ) {
    return {
      name: "Floral Romance & Pastel Blush",
      description: "Harmoni romantis bernuansa merah muda lembut, menciptakan impresi hangat dan manis.",
    };
  }
  if (Math.abs(pLum - bgLum) > 160) {
    return {
      name: "Monochrome Modern & Clean Contrast",
      description: "Harmoni modern monokromatik dengan tingkat keterbacaan tinggi dan visual minimalis.",
    };
  }
  return {
    name: "Earthy Warm & Balanced Harmony",
    description: "Harmoni bernuansa tanah hangat yang seimbang dan nyaman dipandang di berbagai layar.",
  };
}

const LOCALHOST_URL_REGEX = /https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?\/[^\s"'<>\)]+/gi;

function extractLocalhostUrls(content: string): string[] {
  if (!content) return [];
  const matches = Array.from(content.matchAll(LOCALHOST_URL_REGEX), (m) => m[0]);
  return Array.from(new Set(matches.map((u) => u.replace(/[\"'\\,]+$/, "")).filter(Boolean)));
}

function getUrlBasename(urlOrPath: string): string {
  try {
    const clean = urlOrPath.split("?")[0].split("#")[0];
    const segments = clean.split(/[/\\]/);
    return decodeURIComponent(segments.pop() || "").toLowerCase();
  } catch {
    return (urlOrPath.split("/").pop() || "").toLowerCase();
  }
}

function replaceLocalhostUrlsWithAssets(
  templateObj: any,
  assetMap: Map<string, string>,
  targetUrls: string[]
): any {
  if (!templateObj || assetMap.size === 0 || targetUrls.length === 0) return templateObj;
  let jsonStr = JSON.stringify(templateObj);
  for (const url of targetUrls) {
    const base = getUrlBasename(url);
    if (base && assetMap.has(base)) {
      const dataUrl = assetMap.get(base)!;
      const escapedUrl = url.replace(/\\/g, "\\\\").replace(/\//g, "\\/");
      jsonStr = jsonStr.replaceAll(url, dataUrl);
      if (escapedUrl !== url) {
        jsonStr = jsonStr.replaceAll(escapedUrl, dataUrl);
      }
    }
  }
  try {
    return JSON.parse(jsonStr);
  } catch {
    return templateObj;
  }
}

export function TemplateImportWizardModal({
  open,
  onCancel,
  existingTemplates,
  onImportComplete,
}: TemplateImportWizardModalProps) {
  const { message } = AntdApp.useApp();

  // Wizard Step: 0 = Metadata (Step 1), 1 = Import JSON & Preview (Step 2)
  const [currentStep, setCurrentStep] = useState(0);

  // Step 1: Pre-Import Metadata Form
  const [title, setTitle] = useState("");
  const [invitationType] = useState("Undangan Pernikahan");
  const [packageTier, setPackageTier] = useState<"Tier 1" | "Tier 2" | "Tier 3">("Tier 1");
  const [description, setDescription] = useState("");
  const [themeName, setThemeName] = useState("");
  const [themeSearchText, setThemeSearchText] = useState("");
  const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(null);
  const [metadataValidated, setMetadataValidated] = useState(false);

  // Creatable Combobox: Dynamic theme list
  const [themeOptions, setThemeOptions] = useState<Array<{ value: string; label: string }>>(() => {
    const presets = getAllGlobalThemePresets().map((p) => ({ value: p.name, label: p.name }));
    const existing = (existingTemplates || [])
      .map((t) => t.themeCategory)
      .filter((cat): cat is string => Boolean(cat && cat.trim()));
    const combined = [...presets];
    existing.forEach((name) => {
      if (!combined.some((item) => item.value.toLowerCase() === name.trim().toLowerCase())) {
        combined.push({ value: name.trim(), label: name.trim() });
      }
    });
    return combined;
  });

  // Step 2: JSON Import & Validation State
  const [jsonFile, setJsonFile] = useState<File | null>(null);
  const [jsonError, setJsonError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [importResult, setImportResult] = useState<ImportProcessingResult | null>(null);
  const [extractedPalette, setExtractedPalette] = useState<ExtractedPaletteResult | null>(null);
  const [detectedWidgets, setDetectedWidgets] = useState<{
    widgets: DetectedWidgetInfo[];
    hasVideoGreeting: boolean;
  }>({ widgets: [], hasVideoGreeting: false });

  // Localhost Asset Handling
  const [localhostUrls, setLocalhostUrls] = useState<string[]>([]);
  const [attachedAssets, setAttachedAssets] = useState<Map<string, string>>(new Map());

  // Preview Device: Desktop vs Mobile (390px)
  const [previewDevice, setPreviewDevice] = useState<"desktop" | "mobile">("mobile");

  // Submission Validation Alert
  const [submissionReport, setSubmissionReport] = useState<TemplateValidationReport | null>(null);

  const thumbnailInputRef = useRef<HTMLInputElement | null>(null);

  // Reset modal state
  const handleReset = useCallback(() => {
    setCurrentStep(0);
    setTitle("");
    setPackageTier("Tier 1");
    setDescription("");
    setThemeName("");
    setThemeSearchText("");
    setThumbnailPreview(null);
    setMetadataValidated(false);
    setJsonFile(null);
    setJsonError(null);
    setImportResult(null);
    setExtractedPalette(null);
    setDetectedWidgets({ widgets: [], hasVideoGreeting: false });
    setSubmissionReport(null);
    setLocalhostUrls([]);
    setAttachedAssets(new Map());
    onCancel();
  }, [onCancel]);

  // ===========================================================================
  // THEME CREATABLE COMBOBOX LOGIC
  // ===========================================================================
  const displayedThemeOptions = useMemo(() => {
    const trimmed = themeSearchText.trim();
    if (!trimmed) return themeOptions;
    const exists = themeOptions.some((opt) => opt.value.toLowerCase() === trimmed.toLowerCase());
    if (!exists) {
      return [...themeOptions, { value: trimmed, label: `+ Buat Tema Baru: "${trimmed}"` }];
    }
    return themeOptions;
  }, [themeOptions, themeSearchText]);

  const handleSelectTheme = (selectedVal: string) => {
    const trimmed = selectedVal.trim();
    const existing = themeOptions.find((opt) => opt.value.toLowerCase() === trimmed.toLowerCase());
    if (existing) {
      setThemeName(existing.value);
    } else {
      const newOption = { value: trimmed, label: trimmed };
      setThemeOptions((prev) => [...prev, newOption]);
      setThemeName(trimmed);
    }
    setThemeSearchText("");
  };

  // ===========================================================================
  // THUMBNAIL VALIDATION (Client-side format & 2 MB limit)
  // ===========================================================================
  const handleThumbnailSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validMimes = ["image/jpeg", "image/png", "image/webp"];
    const ext = "." + file.name.split(".").pop()?.toLowerCase();
    const validExts = [".jpg", ".jpeg", ".png", ".webp"];

    if (!validMimes.includes(file.type) && !validExts.includes(ext)) {
      message.error("Format gambar harus berupa .jpg, .jpeg, .png, atau .webp.");
      return;
    }

    const maxSize = 2 * 1024 * 1024; // 2 MB
    if (file.size > maxSize) {
      message.error(
        `Ukuran berkas melebihi batas 2 MB (${(file.size / (1024 * 1024)).toFixed(2)} MB). Harap pilih gambar lebih kecil.`
      );
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      setThumbnailPreview(event.target?.result as string);
      message.success("Thumbnail template berhasil dimuat.");
    };
    reader.readAsDataURL(file);
  };

  // ===========================================================================
  // STEP 1 -> STEP 2 VALIDATION GATE
  // ===========================================================================
  const handleProceedToStep2 = () => {
    setMetadataValidated(true);

    if (!title.trim()) {
      message.error("Judul Template wajib diisi (maks. 80 karakter).");
      return;
    }
    if (title.trim().length > 80) {
      message.error("Judul Template melebihi batas 80 karakter.");
      return;
    }
    if (!description.trim()) {
      message.error("Deskripsi Template wajib diisi (maks. 300 karakter).");
      return;
    }
    if (description.trim().length > 300) {
      message.error("Deskripsi Template melebihi batas 300 karakter.");
      return;
    }
    if (!themeName.trim()) {
      message.error("Tema (Theme) wajib dipilih atau dibuat.");
      return;
    }

    setCurrentStep(1);
  };

  // ===========================================================================
  // STEP 2: JSON DROPZONE PARSER & WIDGET / COLOR VALIDATION (SAFE FALLBACK)
  // ===========================================================================
  const handleJsonUpload = async (fileInput: any) => {
    // Fallback aman untuk Dragger / Upload file object
    const rawFile = (fileInput as any)?.originFileObj ?? fileInput;
    if (!rawFile) return;

    const fileName = String(rawFile?.name || "").toLowerCase();
    if (!fileName) return;

    setJsonFile(rawFile);
    setProcessing(true);
    setJsonError(null);
    setSubmissionReport(null);

    try {
      let result: ImportProcessingResult;
      let parsedObj: any = null;
      let rawText = "";

      if (fileName.endsWith(".json")) {
        const text = await (rawFile as File).text();
        rawText = text;
        try {
          parsedObj = JSON.parse(text);
        } catch (syntaxErr: any) {
          setJsonError(`Berkas JSON tidak valid atau struktur rusak: ${syntaxErr?.message || "Syntax Error"}`);
          setImportResult(null);
          setProcessing(false);
          return;
        }
        result = await processTemplateJSONString(text, existingTemplates);
      } else if (fileName.endsWith(".zip")) {
        const buffer = await (rawFile as File).arrayBuffer();
        result = await processPackageZip(new Uint8Array(buffer), existingTemplates);
        parsedObj = result.extractedTemplate;
        rawText = JSON.stringify(result.extractedTemplate || "");
      } else {
        setJsonError("Format berkas tidak didukung. Harap unggah berkas berekstensi .json.");
        setImportResult(null);
        setProcessing(false);
        return;
      }

      setImportResult(result);

      // Deteksi URL aset localhost pada JSON
      const foundLocalUrls = extractLocalhostUrls(rawText);
      setLocalhostUrls(foundLocalUrls);
      setAttachedAssets(new Map());

      // Deep scan Color Palette
      const palette = extractPaletteFromTemplateData(parsedObj || result.extractedTemplate);
      setExtractedPalette(palette);

      // Deep scan 9 target widgets & video greeting slot
      const detected = deepScanNineWidgets(parsedObj || result.extractedTemplate, result.extractedTemplate);
      setDetectedWidgets(detected);

      if (result.canProceed) {
        message.success("Berkas JSON berhasil dianalisis!");
      } else {
        message.warning("Berkas berhasil dibaca, namun ditemukan beberapa catatan validasi.");
      }
    } catch (err: any) {
      setJsonError(`Gagal membaca berkas: ${err?.message || "Error tidak diketahui"}`);
      setImportResult(null);
    } finally {
      setProcessing(false);
    }
  };

  // Handler untuk menghubungkan aset lokal (gambar / SVG)
  const handleLocalAssetFile = (file: File) => {
    const baseName = file.name.toLowerCase();
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      if (dataUrl) {
        setAttachedAssets((prev) => {
          const next = new Map(prev);
          next.set(baseName, dataUrl);
          return next;
        });
        message.success(`Aset "${file.name}" berhasil dihubungkan.`);
      }
    };
    reader.readAsDataURL(file);
  };

  const missingLocalhostAssets = useMemo(() => {
    if (localhostUrls.length === 0) return [];
    const missing: string[] = [];
    localhostUrls.forEach((url) => {
      const base = getUrlBasename(url);
      if (base && !attachedAssets.has(base) && !missing.includes(base)) {
        missing.push(base);
      }
    });
    return missing;
  }, [localhostUrls, attachedAssets]);

  // Build merged template data incorporating Step 1 metadata
  const buildFinalTemplateObject = useCallback(
    (status: "draft" | "in_review"): LocalDesignerTemplate => {
      const rawBase = importResult?.extractedTemplate;
      const base =
        attachedAssets.size > 0 && localhostUrls.length > 0
          ? replaceLocalhostUrlsWithAssets(rawBase, attachedAssets, localhostUrls)
          : rawBase;
      const palette = extractedPalette?.semanticPalette;
      const tId = base?.id ? Number(base.id) : Date.now();

      return {
        ...(base || {}),
        id: tId,
        designer_id: 1,
        name: title.trim(),
        title: title.trim(),
        slug: title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, ""),
        category_name: "Undangan Pernikahan",
        packageTier,
        description: description.trim(),
        themeCategory: themeName.trim(),
        themeId: themeName.toLowerCase().replace(/\s+/g, "-"),
        thumbnail:
          thumbnailPreview || base?.thumbnail || "/templates/wedding/couple-main.jpg",
        primaryColor: palette?.primary || "#3D2516",
        secondaryColor: palette?.secondary || "#FFAD38",
        themeConfig: {
          colorPalette: palette || {
            primary: "#3D2516",
            secondary: "#FFAD38",
            accent: "#C5A880",
            background: "#FDFCFA",
            surface: "#FFFFFF",
            text: "#2C1810",
          },
        },
        status,
        version: base?.version || "1.0.0",
        created_at: base?.created_at || new Date().toISOString(),
        updated_at: new Date().toISOString(),
        sections: base?.sections || [],
        builderDocument: base?.builderDocument || {
          sections: base?.sections || [],
        },
        site_custom_code_head: base?.site_custom_code_head || "",
        page_custom_code_head: base?.page_custom_code_head || "",
        page_custom_code_footer: base?.page_custom_code_footer || "",
        combinedRawCss: base?.combinedRawCss || "",
        combinedRawHtml: base?.combinedRawHtml || "",
        editableFields: base?.editableFields || [],
      } as LocalDesignerTemplate;
    },
    [
      importResult,
      extractedPalette,
      title,
      packageTier,
      description,
      themeName,
      thumbnailPreview,
      attachedAssets,
      localhostUrls,
    ]
  );

  // ===========================================================================
  // ACTION: SAVE DRAFT
  // ===========================================================================
  const handleSaveDraft = async () => {
    if (!importResult || !importResult.extractedTemplate) {
      message.error("Harap unggah berkas .json yang valid sebelum menyimpan draft.");
      return;
    }

    setProcessing(true);
    try {
      if (importResult.extractedAssets && importResult.extractedAssets.length > 0) {
        for (const asset of importResult.extractedAssets) {
          await saveAssetToIndexedDB(asset);
        }
      }

      const draftTemplate = buildFinalTemplateObject("draft");
      onImportComplete(draftTemplate);
      message.success(`Template "${draftTemplate.name}" berhasil disimpan sebagai Draft.`);
      handleReset();
    } catch (err: any) {
      message.error(`Gagal menyimpan template draft: ${err?.message || "Error"}`);
    } finally {
      setProcessing(false);
    }
  };

  // ===========================================================================
  // ACTION: SUBMIT FOR APPROVAL
  // ===========================================================================
  const handleSubmitForApproval = async () => {
    if (!importResult || !importResult.extractedTemplate) {
      message.error("Harap unggah berkas .json yang valid sebelum mengajukan review.");
      return;
    }

    setProcessing(true);
    try {
      const templateCandidate = buildFinalTemplateObject("in_review");

      // Validasi ketat mesin validasi InviteU
      const report = validateTemplateForSubmission(templateCandidate);
      setSubmissionReport(report);

      if (!report.isEligibleForSubmission || report.criticalErrors.length > 0) {
        message.error(
          `Pengajuan diblokir: Ditemukan ${report.criticalErrors.length} kesalahan kritis yang harus diperbaiki.`
        );
        setProcessing(false);
        return;
      }

      // Catat log pengajuan review
      const submissionLog: SubmissionHistoryItem = {
        id: `sub-${Date.now()}`,
        date: new Date().toISOString(),
        templateVersion: templateCandidate.version || "1.0.0",
        previousStatus: "draft",
        currentStatus: "in_review",
        actor: "Desainer",
        note: "Pengajuan template awal via 2-Step Import Wizard.",
      };

      templateCandidate.submissionHistory = [
        submissionLog,
        ...(templateCandidate.submissionHistory || []),
      ];

      if (importResult.extractedAssets && importResult.extractedAssets.length > 0) {
        for (const asset of importResult.extractedAssets) {
          await saveAssetToIndexedDB(asset);
        }
      }

      onImportComplete(templateCandidate);
      message.success(
        `Template "${templateCandidate.name}" berhasil diajukan untuk peninjauan (Pending Review).`
      );
      handleReset();
    } catch (err: any) {
      message.error(`Gagal mengajukan template: ${err?.message || "Error"}`);
    } finally {
      setProcessing(false);
    }
  };

  // Sections for live preview
  const previewSections: SectionConfig[] = useMemo(() => {
    if (!importResult?.extractedTemplate) return [];
    const base =
      importResult.extractedTemplate.builderDocument?.sections ||
      importResult.extractedTemplate.sections ||
      [];
    return base as SectionConfig[];
  }, [importResult]);

  // Unified Template for live preview
  const previewTemplate = useMemo(() => {
    const rawBase = importResult?.extractedTemplate;
    const base =
      attachedAssets.size > 0 && localhostUrls.length > 0
        ? replaceLocalhostUrlsWithAssets(rawBase, attachedAssets, localhostUrls)
        : rawBase;
    const palette = extractedPalette?.semanticPalette;
    if (!base && !palette) return null;
    return {
      ...(base || {}),
      name: title.trim() || base?.name || "The Wedding Celebration",
      title: title.trim() || base?.name || "The Wedding Celebration",
      description: description.trim() || base?.description || "",
      primaryColor: palette?.primary || "#3D2516",
      secondaryColor: palette?.secondary || "#FFAD38",
      theme_tokens: palette || (base as any)?.designTokens?.colors,
      sections: previewSections.length > 0 ? previewSections : (base?.sections || []),
      site_custom_code_head: base?.site_custom_code_head || "",
      page_custom_code_head: base?.page_custom_code_head || "",
      page_custom_code_footer: base?.page_custom_code_footer || "",
      combinedRawCss: base?.combinedRawCss || "",
      combinedRawHtml: base?.combinedRawHtml || "",
      editableFields: base?.editableFields || [],
    };
  }, [
    importResult,
    extractedPalette,
    title,
    description,
    previewSections,
    attachedAssets,
    localhostUrls,
  ]);

  const colorHarmony = useMemo(() => {
    if (!extractedPalette?.semanticPalette) return null;
    return determineColorHarmony(extractedPalette.semanticPalette);
  }, [extractedPalette]);

  // Tombol aksi hanya aktif jika berkas JSON valid dan berhasil diekstrak
  const isJsonReady = Boolean(
    importResult && importResult.canProceed && !jsonError && importResult.extractedTemplate
  );

  return (
    <Modal
      open={open}
      onCancel={handleReset}
      width={920}
      style={{ top: 24 }}
      title={
        <div className="flex items-center gap-2">
          <FileArchive size={20} className="text-[#FFAD38]" />
          <span className="font-['Playfair_Display'] text-[18px] font-semibold text-[#422B1C]">
            Upload Template Baru — Alur 2 Langkah
          </span>
        </div>
      }
      footer={
        <div className="flex items-center justify-between">
          <Text className="text-xs text-[#99918A]">
            {currentStep === 0
              ? "Langkah 1 dari 2: Pre-Import Metadata"
              : "Langkah 2 dari 2: Import JSON & Pratinjau"}
          </Text>

          <div className="flex items-center gap-2">
            {currentStep === 0 && (
              <>
                <Button onClick={handleReset}>Batal</Button>
                <Button
                  type="primary"
                  icon={<ArrowRight size={14} />}
                  onClick={handleProceedToStep2}
                  className="!bg-[#FFAD38] !border-[#FFAD38] !text-[#3D2516] !font-semibold hover:!bg-[#F5A623]"
                >
                  Lanjutkan ke Import JSON
                </Button>
              </>
            )}

            {currentStep === 1 && (
              <>
                <Button
                  icon={<ArrowLeft size={14} />}
                  onClick={() => setCurrentStep(0)}
                  disabled={processing}
                >
                  Kembali ke Metadata
                </Button>
                <Button
                  icon={<Save size={14} />}
                  loading={processing}
                  disabled={!isJsonReady}
                  onClick={handleSaveDraft}
                  className="border-[#258447] text-[#258447] font-medium hover:!bg-[#258447]/10 disabled:opacity-50"
                >
                  Save Draft
                </Button>
                <Button
                  type="primary"
                  icon={<Send size={14} />}
                  loading={processing}
                  disabled={!isJsonReady}
                  onClick={handleSubmitForApproval}
                  className="!bg-[#258447] !border-[#258447] !text-white !font-semibold hover:!bg-[#1E6B39] disabled:!opacity-50"
                >
                  Submit for Approval
                </Button>
              </>
            )}
          </div>
        </div>
      }
    >
      <div className="py-2">
        {/* Stepper Header */}
        <div className="mb-6">
          <Steps
            current={currentStep}
            size="small"
            items={[
              { title: "Pre-Import Metadata Form" },
              { title: "Import JSON & Pratinjau Desain" },
            ]}
          />
        </div>

        {/* =====================================================================
            LANGKAH 1: PRE-IMPORT METADATA FORM
        ===================================================================== */}
        {currentStep === 0 && (
          <div className="space-y-5">
            <div className="bg-[#FAF8F5] p-3.5 rounded-lg border border-[#EAE5DF] text-xs text-[#666]">
              <span className="font-semibold text-[#422B1C] block mb-0.5">
                Konfigurasi Metadata Mandatori:
              </span>
              Lengkapi formulir metadata sebelum mengunggah file JSON desain dari lingkungan localhost Anda.
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-y-5 gap-x-4">
              {/* Field 1: Judul Template */}
              <div className="space-y-1.5 md:col-span-2">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-semibold text-[#422B1C]">
                    Judul Template <span className="text-red-500">*</span>
                  </label>
                  <span
                    className={`text-[11px] tabular-nums shrink-0 ${
                      title.length > 80 ? "text-red-500 font-bold" : "text-[#99918A]"
                    }`}
                  >
                    {title.length}/80
                  </span>
                </div>
                <Input
                  placeholder="Contoh: Golden Elegance Modern Wedding"
                  maxLength={80}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  status={metadataValidated && !title.trim() ? "error" : ""}
                  className="rounded-md"
                />
                {metadataValidated && !title.trim() && (
                  <p className="text-[11px] text-red-500 mb-0">Judul template wajib diisi.</p>
                )}
              </div>

              {/* Field 2: Jenis Undangan (Dikunci pada Undangan Pernikahan) */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#422B1C] block">
                  Jenis Undangan <span className="text-red-500">*</span>
                </label>
                <Tooltip title="Terkunci: Workspace Designer saat ini didedikasikan khusus untuk Undangan Pernikahan.">
                  <Select
                    disabled
                    value={invitationType}
                    options={[{ value: "Undangan Pernikahan", label: "Undangan Pernikahan" }]}
                    className="w-full"
                  />
                </Tooltip>
                <span className="text-[11px] text-[#99918A] block">
                  Format kategori terkunci pada standar platform.
                </span>
              </div>

              {/* Field 3: Tier Template (Tier 1, Tier 2, Tier 3) */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#422B1C] block">
                  Tier Template <span className="text-red-500">*</span>
                </label>
                <Select
                  value={packageTier}
                  onChange={(val) => setPackageTier(val)}
                  options={[
                    { value: "Tier 1", label: "Tier 1 — Standard / Basic" },
                    { value: "Tier 2", label: "Tier 2 — Premium" },
                    { value: "Tier 3", label: "Tier 3 — Luxury Exclusive" },
                  ]}
                  className="w-full"
                />
                <span className="text-[11px] text-[#99918A] block">
                  Tingkat paket menentukan kelengkapan fitur dan segmentasi harga.
                </span>
              </div>

              {/* Field 4: Tema (Creatable Combobox) */}
              <div className="space-y-1.5 md:col-span-2">
                <label className="text-xs font-semibold text-[#422B1C] block">
                  Tema (Theme) <span className="text-red-500">*</span>
                </label>
                <Select
                  showSearch
                  placeholder="Pilih tema eksisting atau ketik nama tema baru..."
                  value={themeName || undefined}
                  searchValue={themeSearchText}
                  onSearch={setThemeSearchText}
                  onChange={handleSelectTheme}
                  options={displayedThemeOptions}
                  status={metadataValidated && !themeName.trim() ? "error" : ""}
                  className="w-full"
                  filterOption={(input, option) =>
                    (option?.value ?? "").toLowerCase().includes(input.toLowerCase()) ||
                    (option?.label ?? "").toLowerCase().includes(input.toLowerCase())
                  }
                  notFoundContent={
                    themeSearchText.trim() ? (
                      <div className="p-2 text-center">
                        <Button
                          type="link"
                          size="small"
                          icon={<Plus size={14} />}
                          onClick={() => handleSelectTheme(themeSearchText.trim())}
                          className="text-[#FFAD38] font-semibold"
                        >
                          {`Gunakan "${themeSearchText.trim()}" sebagai Tema Baru`}
                        </Button>
                      </div>
                    ) : (
                      <span className="text-xs text-[#99918A]">
                        Ketik untuk mencari atau membuat tema baru
                      </span>
                    )
                  }
                />
                <div className="flex flex-wrap items-center justify-between gap-1.5 text-[11px] text-[#99918A]">
                  <span>Pilih tema bawaan atau buat tema kustom langsung di kolom ini.</span>
                  {themeName && (
                    <span className="text-[#3D2516] font-semibold flex items-center gap-1">
                      Tema terpilih: <Tag color="gold" className="m-0">{themeName}</Tag>
                    </span>
                  )}
                </div>
                {metadataValidated && !themeName.trim() && (
                  <p className="text-[11px] text-red-500 mb-0">Tema wajib dipilih atau dibuat.</p>
                )}
              </div>

              {/* Field 5: Deskripsi */}
              <div className="space-y-1.5 md:col-span-2">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-semibold text-[#422B1C]">
                    Deskripsi Template <span className="text-red-500">*</span>
                  </label>
                  <span
                    className={`text-[11px] tabular-nums shrink-0 ${
                      description.length > 300 ? "text-red-500 font-bold" : "text-[#99918A]"
                    }`}
                  >
                    {description.length}/300
                  </span>
                </div>
                <TextArea
                  rows={3}
                  placeholder="Jelaskan konsep visual, inspirasi tipografi, dan peruntukan template pernikahan ini..."
                  maxLength={300}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  status={metadataValidated && !description.trim() ? "error" : ""}
                />
                {metadataValidated && !description.trim() && (
                  <p className="text-[11px] text-red-500 mb-0">Deskripsi template wajib diisi.</p>
                )}
              </div>

              {/* Field 6: Thumbnail (Opsional / Auto) */}
              <div className="space-y-2 md:col-span-2">
                <label className="text-xs font-semibold text-[#422B1C] block">
                  Thumbnail Template (Opsional / Otomatis)
                </label>
                <div className="flex flex-col sm:flex-row items-start gap-4">
                  <div
                    onClick={() => thumbnailInputRef.current?.click()}
                    className="w-32 h-24 border-2 border-dashed border-[#FFAD38] rounded-lg bg-[#FAF8F5] flex flex-col items-center justify-center cursor-pointer hover:bg-[#FFF8EE] transition-colors relative overflow-hidden shrink-0"
                  >
                    <input
                      ref={thumbnailInputRef}
                      type="file"
                      accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                      onChange={handleThumbnailSelect}
                      className="hidden"
                    />
                    {thumbnailPreview ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={thumbnailPreview}
                        alt="Preview Thumbnail"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="text-center p-2">
                        <ImageIcon size={20} className="mx-auto text-[#FFAD38] mb-1" />
                        <span className="text-[10px] text-[#99918A] block">Pilih Gambar</span>
                      </div>
                    )}
                  </div>

                  <div className="flex-1 text-xs text-[#666] space-y-1">
                    <p className="mb-0 text-[#422B1C] font-medium">
                      Ketentuan Berkas Gambar:
                    </p>
                    <p className="mb-0 text-[11px] text-[#99918A]">
                      • Format yang didukung: <strong>.jpg, .jpeg, .png, .webp</strong>.
                    </p>
                    <p className="mb-0 text-[11px] text-[#99918A]">
                      • Ukuran berkas maksimum: <strong>2 MB</strong> (divalidasi di sisi klien).
                    </p>
                    <p className="mb-0 text-[11px] text-[#99918A]">
                      • Jika tidak diunggah, sistem akan menggunakan thumbnail default InviteU Wedding secara otomatis.
                    </p>
                    {thumbnailPreview && (
                      <Button
                        size="small"
                        danger
                        icon={<Trash2 size={12} />}
                        onClick={() => setThumbnailPreview(null)}
                        className="mt-1"
                      >
                        Hapus Thumbnail
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =====================================================================
            LANGKAH 2: IMPORT JSON (HASIL DESAIN LOCALHOST) & PREVIEW
        ===================================================================== */}
        {currentStep === 1 && (
          <div className="space-y-5">
            {/* 1. Dropzone Upload File .JSON (Upload.Dragger dengan fallback aman originFileObj) */}
            <Dragger
              name="templateFile"
              multiple={false}
              showUploadList={false}
              accept=".json,.zip,application/json"
              beforeUpload={(file) => {
                const rawFile = (file as any)?.originFileObj ?? file;
                handleJsonUpload(rawFile);
                return false;
              }}
              onChange={(info) => {
                const rawFile = (info?.file as any)?.originFileObj ?? info?.file;
                if (rawFile) {
                  handleJsonUpload(rawFile);
                }
              }}
              className="w-full block !border-0 !p-0 !bg-transparent"
              classNames={{
                trigger: `!w-full !border-2 !border-dashed !rounded-[12px] !p-6 transition-all cursor-pointer ${
                  jsonFile
                    ? "!border-[#258447] !bg-[#EBF7EE]/40"
                    : "!border-[#FFAD38] !bg-[#FFF8EE]/40 hover:!bg-[#FFF8EE]"
                }`,
              }}
            >
              <UploadIcon
                size={36}
                className={`mx-auto mb-2 ${
                  jsonFile ? "text-[#258447]" : "text-[#FFAD38]"
                }`}
                strokeWidth={1.8}
              />
              <Title level={5} className="!mb-1 font-['Playfair_Display'] text-[#422B1C]">
                {jsonFile ? jsonFile.name : "Pilih atau Tarik Berkas .json Desain Localhost ke Sini"}
              </Title>
              <Paragraph className="text-xs text-[#99918A] max-w-md mx-auto mb-2">
                Mendukung format InviteU JSON standar, Elementor export (.json), maupun berkas JSON kustom dari localhost.
              </Paragraph>
              <div className="flex items-center justify-center gap-2 flex-wrap">
                <Tag color="gold" className="text-[11px] font-medium m-0">
                  Format .json & .zip
                </Tag>
                <Tag color="blue" className="text-[11px] font-medium m-0">
                  Deep Scan Warna & Widget Otomatis
                </Tag>
              </div>
            </Dragger>

            {/* Lampirkan Aset Gambar/SVG Lokal jika terdeteksi URL localhost */}
            {localhostUrls.length > 0 && (
              <Card
                className="rounded-lg border-[#FFAD38]/40 bg-[#FFFDF9]"
                styles={{ body: { padding: 14 } }}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3 flex-wrap sm:flex-nowrap">
                    <div>
                      <span className="font-semibold text-xs text-[#422B1C] flex items-center gap-1.5">
                        <ImageIcon size={15} className="text-[#FFAD38]" />
                        Lampirkan Aset Gambar/SVG Lokal (Opsional)
                      </span>
                      <span className="text-[11px] text-[#7A6B63] block mt-0.5">
                        Terdeteksi {localhostUrls.length} URL aset <code>localhost</code> pada JSON. Unggah berkas gambar/SVG aslinya untuk menggantikan URL tersebut di pratinjau.
                      </span>
                    </div>
                    <Upload
                      multiple
                      accept="image/*,.svg"
                      showUploadList={false}
                      beforeUpload={(file) => {
                        const raw = (file as any)?.originFileObj ?? file;
                        if (raw) handleLocalAssetFile(raw);
                        return false;
                      }}
                    >
                      <Button size="small" icon={<Plus size={13} />} className="text-xs !border-[#FFAD38] text-[#422B1C]">
                        Pilih Berkas Aset
                      </Button>
                    </Upload>
                  </div>

                  {attachedAssets.size > 0 && (
                    <div className="flex flex-wrap gap-1.5 items-center">
                      <span className="text-[11px] text-[#258447] font-medium mr-1">
                        {attachedAssets.size} Aset Terhubung:
                      </span>
                      {Array.from(attachedAssets.keys()).map((name) => (
                        <Tag key={name} color="green" className="text-[10px] !m-0">
                          {name}
                        </Tag>
                      ))}
                    </div>
                  )}

                  {missingLocalhostAssets.length > 0 && (
                    <Alert
                      type="warning"
                      showIcon
                      className="rounded-md !py-1.5 !px-3 text-xs"
                      message={
                        <div className="text-[11px] text-[#422B1C]">
                          <span className="font-medium">
                            {missingLocalhostAssets.length} aset belum terlampir:
                          </span>{" "}
                          {missingLocalhostAssets.slice(0, 5).join(", ")}
                          {missingLocalhostAssets.length > 5 && ` (+${missingLocalhostAssets.length - 5} lainnya)`}.
                          <span className="text-[#99918A] ml-1">
                            (Pratinjau tetap berjalan; aset yang belum terlampir disembunyikan otomatis agar tidak broken).
                          </span>
                        </div>
                      }
                    />
                  )}
                </div>
              </Card>
            )}

            {/* Error Message Alert jika JSON tidak valid */}
            {jsonError && (
              <Alert
                type="error"
                showIcon
                title="Kesalahan Format JSON"
                description={jsonError}
                className="rounded-lg"
              />
            )}

            {/* Critical Errors Alert jika ada yang memblokir submission */}
            {submissionReport && !submissionReport.isEligibleForSubmission && (
              <Alert
                type="error"
                showIcon
                title={`Pengajuan Ditolak (${submissionReport.criticalErrors.length} Kesalahan Kritis)`}
                description={
                  <ul className="list-disc pl-4 mt-1 space-y-1 text-xs">
                    {submissionReport.criticalErrors.map((err, i) => (
                      <li key={i}>
                        <strong>[{err.code}]</strong> {err.message}
                      </li>
                    ))}
                  </ul>
                }
                className="rounded-lg"
              />
            )}

            {/* 2. Panel Hasil Validasi */}
            {importResult && (
              <div className="space-y-4">
                {/* 2A. Status Dukungan Slot Video Greeting & Ringkasan */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-3 bg-[#FAF8F5] rounded-lg border border-[#EAE5DF] flex items-center justify-between">
                    <div>
                      <span className="text-[11px] text-[#99918A] block">
                        Slot Video Greeting
                      </span>
                      <span className="font-semibold text-xs text-[#422B1C]">
                        Status Fitur
                      </span>
                    </div>
                    {detectedWidgets.hasVideoGreeting ? (
                      <Tag color="success" className="font-bold text-xs">
                        Didukung
                      </Tag>
                    ) : (
                      <Tag color="default" className="text-xs">
                        Tidak Terpasang
                      </Tag>
                    )}
                  </div>

                  <div className="p-3 bg-[#FAF8F5] rounded-lg border border-[#EAE5DF] flex items-center justify-between">
                    <div>
                      <span className="text-[11px] text-[#99918A] block">Total Section</span>
                      <span className="font-semibold text-xs text-[#422B1C]">
                        {previewSections.length} Section Terbaca
                      </span>
                    </div>
                    <Tag color="gold" className="font-bold text-xs">
                      {packageTier}
                    </Tag>
                  </div>

                  <div className="p-3 bg-[#FAF8F5] rounded-lg border border-[#EAE5DF] flex items-center justify-between">
                    <div>
                      <span className="text-[11px] text-[#99918A] block">Tema Terpilih</span>
                      <span className="font-semibold text-xs text-[#422B1C] truncate max-w-[120px] block">
                        {themeName}
                      </span>
                    </div>
                    <Tag color="purple" className="text-xs">
                      Undangan Pernikahan
                    </Tag>
                  </div>
                </div>

                {/* 2B. Daftar 9 Widget yang Terdeteksi */}
                <Card
                  title={
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#422B1C]">
                        Pemeriksaan 9 Widget Resmi InviteU
                      </span>
                      <span className="text-[11px] text-[#99918A]">
                        {detectedWidgets.widgets.filter((w) => w.detected).length} dari 9 Terdeteksi
                      </span>
                    </div>
                  }
                  className="rounded-lg border-[#EAE5DF]"
                  styles={{ body: { padding: 12 } }}
                >
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {detectedWidgets.widgets.map((widget) => (
                      <div
                        key={widget.key}
                        className={`p-2.5 rounded-md border text-xs flex items-center justify-between transition-colors ${
                          widget.detected
                            ? "bg-[#EBF7EE]/60 border-[#258447]/30 text-[#1E6B39]"
                            : "bg-[#FAF8F5] border-[#EAE5DF] text-[#99918A]"
                        }`}
                      >
                        <div className="flex items-center gap-2 truncate">
                          {widget.detected ? (
                            <CheckCircle2 size={15} className="text-[#258447] shrink-0" />
                          ) : (
                            <div className="w-3.5 h-3.5 rounded-full border border-[#CCC] shrink-0" />
                          )}
                          <span className="truncate font-medium">{widget.name}</span>
                        </div>
                        {widget.detected ? (
                          <Tag color="green" className="!mr-0 text-[10px] font-semibold">
                            Terdeteksi
                          </Tag>
                        ) : (
                          <Tag className="!mr-0 text-[10px]">Tidak Ada</Tag>
                        )}
                      </div>
                    ))}
                  </div>
                </Card>

                {/* 2C. Auto Color Extraction & Harmoni Warna */}
                {extractedPalette && (
                  <Card
                    title={
                      <div className="flex items-center gap-2">
                        <Palette size={16} className="text-[#FFAD38]" />
                        <span className="text-xs font-bold uppercase tracking-wider text-[#422B1C]">
                          Ekstraksi Warna Otomatis & Harmoni
                        </span>
                      </div>
                    }
                    className="rounded-lg border-[#EAE5DF]"
                    styles={{ body: { padding: 14 } }}
                  >
                    <div className="space-y-3">
                      {colorHarmony && (
                        <div className="p-2.5 rounded-lg bg-[#FFF8EE] border border-[#FFAD38]/30 flex items-start gap-2.5">
                          <Info size={16} className="text-[#FFAD38] shrink-0 mt-0.5" />
                          <div>
                            <span className="font-bold text-xs text-[#422B1C] block">
                              Kategori Harmoni: {colorHarmony.name}
                            </span>
                            <span className="text-[11px] text-[#666]">
                              {colorHarmony.description}
                            </span>
                          </div>
                        </div>
                      )}

                      {/* Color Swatches */}
                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                        {[
                          { label: "Primary", color: extractedPalette.semanticPalette.primary },
                          { label: "Secondary", color: extractedPalette.semanticPalette.secondary },
                          { label: "Accent", color: extractedPalette.semanticPalette.accent },
                          { label: "Background", color: extractedPalette.semanticPalette.background },
                          { label: "Surface", color: extractedPalette.semanticPalette.surface },
                        ].map((swatch, i) => (
                          <div
                            key={i}
                            className="p-2 rounded border border-[#EAE5DF] bg-[#FAF8F5] text-center"
                          >
                            <div
                              className="h-6 w-full rounded border border-black/10 mb-1"
                              style={{ backgroundColor: swatch.color }}
                            />
                            <span className="text-[10px] text-[#99918A] block font-medium">
                              {swatch.label}
                            </span>
                            <code className="text-[10px] text-[#422B1C] font-mono">
                              {swatch.color}
                            </code>
                          </div>
                        ))}
                      </div>
                    </div>
                  </Card>
                )}

                {/* 3. Live Preview Ringan dengan Toggle Desktop / Mobile (390px) & Highlight Editable */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#422B1C]">
                      Pratinjau Ringan Template
                    </span>
                    <div className="flex items-center gap-2">
                      <Segmented
                        value={previewDevice}
                        onChange={(val) => setPreviewDevice(val as "desktop" | "mobile")}
                        options={[
                          { value: "mobile", icon: <Smartphone size={14} />, label: "Mobile (390px)" },
                          { value: "desktop", icon: <Monitor size={14} />, label: "Desktop (Penuh)" },
                        ]}
                        className="p-0.5 bg-[#FAF8F5] border border-[#EAE5DF] rounded-md text-xs"
                      />
                    </div>
                  </div>

                  <div className="flex justify-center p-3 sm:p-4 bg-[#F2EFE9] rounded-[12px] border border-[#EAE5DF] overflow-y-auto max-h-[740px]">
                    {previewDevice === "mobile" ? (
                      <div
                        className="w-[390px] box-content max-w-full h-[680px] rounded-[36px] border-[8px] border-[#2B231D] shadow-2xl overflow-hidden bg-white flex flex-col my-auto transition-all duration-300"
                        style={{ boxSizing: "content-box" }}
                      >
                        {/* Phone Speaker Bezel Header */}
                        <div className="h-5 bg-[#2B231D] flex items-center justify-center shrink-0">
                          <div className="h-1 w-12 bg-stone-700 rounded-full" />
                        </div>

                        {/* Phone Screen Viewport */}
                        <div className="flex-1 w-[390px] min-h-0 overflow-hidden bg-white">
                          <UnifiedTemplatePreview
                            template={previewTemplate}
                            device="mobile"
                            className="w-full h-full p-0"
                            emptyState={
                              <div className="p-8 text-center bg-white rounded-lg border border-[#EAE5DF]">
                                <span
                                  className="text-xs uppercase tracking-widest font-semibold block mb-1"
                                  style={{
                                    color: extractedPalette?.semanticPalette?.secondary || "#FFAD38",
                                  }}
                                >
                                  The Wedding Celebration
                                </span>
                                <h2
                                  className="text-2xl font-bold font-['Playfair_Display'] mb-2"
                                  style={{
                                    color: extractedPalette?.semanticPalette?.primary || "#3D2516",
                                  }}
                                >
                                  {title || "Sarah & Alex"}
                                </h2>
                                <p className="text-xs text-[#666] max-w-xs mx-auto mb-4">
                                  {description || "Mengundang Anda untuk merayakan hari bahagia pernikahan kami."}
                                </p>
                                <div
                                  className="inline-block px-5 py-2 rounded-full text-xs font-bold text-white shadow-xs"
                                  style={{
                                    backgroundColor:
                                      extractedPalette?.semanticPalette?.buttonBg ||
                                      extractedPalette?.semanticPalette?.primary ||
                                      "#3D2516",
                                    color:
                                      extractedPalette?.semanticPalette?.buttonText || "#FFFFFF",
                                  }}
                                >
                                  Buka Undangan
                                </div>
                              </div>
                            }
                          />
                        </div>

                        {/* Phone Home Indicator Bar */}
                        <div className="h-4 bg-white flex items-center justify-center pb-1 shrink-0">
                          <div className="h-1 w-24 bg-stone-300 rounded-full" />
                        </div>
                      </div>
                    ) : (
                      <div className="w-full min-h-[600px] border border-[#EAE5DF] rounded-lg bg-white shadow-xs overflow-hidden transition-all duration-300">
                        <div className="h-[680px] overflow-y-auto w-full">
                          <UnifiedTemplatePreview
                            template={previewTemplate}
                            device="desktop"
                            className="w-full h-full p-4"
                            emptyState={
                              <div className="p-8 text-center bg-white rounded-lg border border-[#EAE5DF]">
                                <span
                                  className="text-xs uppercase tracking-widest font-semibold block mb-1"
                                  style={{
                                    color: extractedPalette?.semanticPalette?.secondary || "#FFAD38",
                                  }}
                                >
                                  The Wedding Celebration
                                </span>
                                <h2
                                  className="text-2xl font-bold font-['Playfair_Display'] mb-2"
                                  style={{
                                    color: extractedPalette?.semanticPalette?.primary || "#3D2516",
                                  }}
                                >
                                  {title || "Sarah & Alex"}
                                </h2>
                                <p className="text-xs text-[#666] max-w-xs mx-auto mb-4">
                                  {description || "Mengundang Anda untuk merayakan hari bahagia pernikahan kami."}
                                </p>
                                <div
                                  className="inline-block px-5 py-2 rounded-full text-xs font-bold text-white shadow-xs"
                                  style={{
                                    backgroundColor:
                                      extractedPalette?.semanticPalette?.buttonBg ||
                                      extractedPalette?.semanticPalette?.primary ||
                                      "#3D2516",
                                    color:
                                      extractedPalette?.semanticPalette?.buttonText || "#FFFFFF",
                                  }}
                                >
                                  Buka Undangan
                                </div>
                              </div>
                            }
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}
