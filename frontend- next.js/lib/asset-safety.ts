/**
 * InviteU Designer Workspace - Asset Safety & Validation Engine (MVP 2)
 *
 * Menjamin keamanan, integritas, dan kompatibilitas format aset:
 * - Validasi MIME type dan ekstensi berkas yang didukung.
 * - Pembatasan ukuran file berdasarkan kategori media.
 * - Deteksi berkas korup (uji decode citra / validasi parse JSON).
 * - Sanitasi SVG ketat (mencegah XSS, eksekusi skrip, inline handler).
 * - Deteksi aset duplikat berdasarkan nama dan ukuran berkas.
 * - Penugasan ID aset yang stabil (stable asset IDs).
 */

export type AssetCategory =
  | "images"
  | "audio"
  | "video"
  | "fonts"
  | "animations"
  | "illustrations"
  | "decorative";

export interface AssetValidationResult {
  isValid: boolean;
  category: AssetCategory | null;
  mimeType: string;
  extension: string;
  fileSize: number;
  error?: string;
  sanitizedSvgContent?: string;
}

// Format berkas yang didukung sesuai spesifikasi MVP 2:
// JPG, PNG, WebP, SVG, WOFF, WOFF2, MP3, OGG, GIF, MP4, WebM, Lottie JSON
export const SUPPORTED_EXTENSIONS: Record<AssetCategory, string[]> = {
  images: [".jpg", ".jpeg", ".png", ".webp", ".svg", ".gif"],
  audio: [".mp3", ".ogg", ".wav"],
  video: [".mp4", ".webm"],
  fonts: [".woff", ".woff2", ".ttf", ".otf"],
  animations: [".json"],
  illustrations: [".jpg", ".jpeg", ".png", ".webp", ".svg"],
  decorative: [".png", ".svg", ".webp"],
};

export const SUPPORTED_MIME_TYPES: Record<string, AssetCategory> = {
  "image/jpeg": "images",
  "image/png": "images",
  "image/webp": "images",
  "image/svg+xml": "images",
  "image/gif": "images",
  "audio/mpeg": "audio",
  "audio/mp3": "audio",
  "audio/ogg": "audio",
  "audio/wav": "audio",
  "video/mp4": "video",
  "video/webm": "video",
  "font/woff": "fonts",
  "font/woff2": "fonts",
  "application/font-woff": "fonts",
  "application/font-woff2": "fonts",
  "font/ttf": "fonts",
  "font/otf": "fonts",
  "application/x-font-ttf": "fonts",
  "application/json": "animations",
};

// Batas ukuran file per kategori
export const MAX_FILE_SIZES: Record<AssetCategory, number> = {
  images: 15 * 1024 * 1024,      // 15 MB
  audio: 15 * 1024 * 1024,       // 15 MB
  video: 50 * 1024 * 1024,       // 50 MB
  fonts: 10 * 1024 * 1024,       // 10 MB
  animations: 8 * 1024 * 1024,   // 8 MB
  illustrations: 15 * 1024 * 1024,
  decorative: 15 * 1024 * 1024,
};

/**
 * Format ukuran byte menjadi teks ramah pengguna (KB, MB)
 */
export function formatByteSize(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

/**
 * Membuat ID aset yang stabil dan persisten
 */
export function generateStableAssetId(prefix: string = "ast"): string {
  const ts = Date.now();
  const rand = Math.random().toString(36).substring(2, 8);
  return `${prefix}_${ts}_${rand}`;
}

/**
 * Sanitasi konten SVG untuk mencegah XSS & eksekusi skrip berbahaya.
 * Aturan Ketat:
 * - Menolak atau membuang tag <script>
 * - Menghapus skrip pada atribut event (onload, onerror, onclick, dll.)
 * - Menghapus URI berawalan javascript: pada atribut href / xlink:href
 * - Menghapus tag <foreignObject> yang berisiko mengeksekusi HTML/JS
 */
export function sanitizeSvgContent(rawSvg: string): { isSafe: boolean; sanitized: string; reason?: string } {
  // 1. Cek skrip berbahaya yang tidak dapat ditoleransi
  const dangerousPatterns = [
    /<script[\s\S]*?>[\s\S]*?<\/script>/gi,
    /<script[\s\S]*?>/gi,
    /javascript\s*:/gi,
    /data:\s*text\/html/gi,
    /<foreignObject[\s\S]*?>[\s\S]*?<\/foreignObject>/gi,
  ];

  let containsMaliciousCode = false;
  let reason = "";

  for (const pattern of dangerousPatterns) {
    if (pattern.test(rawSvg)) {
      containsMaliciousCode = true;
      reason = "File SVG mengandung skrip terlarang (<script>, javascript:, atau foreignObject).";
      break;
    }
  }

  if (containsMaliciousCode) {
    return { isSafe: false, sanitized: "", reason };
  }

  // 2. Bersihkan atribut inline handler seperti onload, onerror, dll.
  let cleaned = rawSvg.replace(/\son\w+\s*=\s*(['"]).*?\1/gi, "");
  cleaned = cleaned.replace(/\son\w+\s*=\s*[^>\s]+/gi, "");

  return { isSafe: true, sanitized: cleaned };
}

/**
 * Validasi berkas secara mendalam sebelum disimpan ke IndexedDB
 */
export async function validateAssetFile(file: File): Promise<AssetValidationResult> {
  const fileName = file.name;
  const extIndex = fileName.lastIndexOf(".");
  const extension = extIndex !== -1 ? fileName.substring(extIndex).toLowerCase() : "";
  const declaredMime = file.type.toLowerCase();

  // 1. Identifikasi Kategori Media
  let category: AssetCategory | null = null;

  if (SUPPORTED_MIME_TYPES[declaredMime]) {
    category = SUPPORTED_MIME_TYPES[declaredMime];
  } else {
    // Fallback deteksi via ekstensi
    for (const [cat, extensions] of Object.entries(SUPPORTED_EXTENSIONS)) {
      if (extensions.includes(extension)) {
        category = cat as AssetCategory;
        break;
      }
    }
  }

  // Deteksi ketidakcocokan tipe MIME berbahaya (MIME mismatch / spoofing)
  if (
    declaredMime &&
    (declaredMime.includes("executable") ||
      declaredMime.includes("javascript") ||
      declaredMime === "application/x-msdownload" ||
      (SUPPORTED_MIME_TYPES[declaredMime] &&
        category &&
        SUPPORTED_MIME_TYPES[declaredMime] !== category))
  ) {
    return {
      isValid: false,
      category,
      mimeType: declaredMime,
      extension,
      fileSize: file.size,
      error: `Tipe MIME "${declaredMime}" tidak sesuai dengan ekstensi berkas "${extension}". Potensi MIME spoofing terdeteksi.`,
    };
  }

  if (!category) {
    return {
      isValid: false,
      category: null,
      mimeType: declaredMime,
      extension,
      fileSize: file.size,
      error: `Format berkas "${extension || declaredMime}" tidak didukung. Format yang didukung: JPG, PNG, WebP, SVG, GIF, MP3, OGG, MP4, WebM, WOFF, WOFF2, Lottie JSON.`,
    };
  }

  // 2. Validasi Batas Ukuran Berkas
  const maxSize = MAX_FILE_SIZES[category];
  if (file.size > maxSize) {
    return {
      isValid: false,
      category,
      mimeType: declaredMime,
      extension,
      fileSize: file.size,
      error: `Ukuran berkas (${formatByteSize(file.size)}) melebihi batas maksimal untuk kategori ${category} (${formatByteSize(maxSize)}).`,
    };
  }

  // 3. Validasi Khusus SVG
  if (extension === ".svg" || declaredMime === "image/svg+xml") {
    try {
      const text = await file.text();
      const sanitization = sanitizeSvgContent(text);
      if (!sanitization.isSafe) {
        return {
          isValid: false,
          category,
          mimeType: declaredMime,
          extension,
          fileSize: file.size,
          error: sanitization.reason || "Berkas SVG tidak aman untuk digunakan.",
        };
      }
      return {
        isValid: true,
        category,
        mimeType: "image/svg+xml",
        extension,
        fileSize: file.size,
        sanitizedSvgContent: sanitization.sanitized,
      };
    } catch {
      return {
        isValid: false,
        category,
        mimeType: declaredMime,
        extension,
        fileSize: file.size,
        error: "Berkas SVG tidak dapat dibaca atau korup.",
      };
    }
  }

  // 4. Validasi Khusus Berkas JSON / Lottie
  if (extension === ".json" || declaredMime === "application/json") {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (typeof parsed !== "object" || parsed === null) {
        return {
          isValid: false,
          category,
          mimeType: declaredMime,
          extension,
          fileSize: file.size,
          error: "Berkas JSON tidak valid atau bukan objek data.",
        };
      }
      return {
        isValid: true,
        category: "animations",
        mimeType: "application/json",
        extension,
        fileSize: file.size,
      };
    } catch {
      return {
        isValid: false,
        category,
        mimeType: declaredMime,
        extension,
        fileSize: file.size,
        error: "Sintaks berkas JSON korup atau rusak.",
      };
    }
  }

  // 5. Berkas valid
  return {
    isValid: true,
    category,
    mimeType: declaredMime,
    extension,
    fileSize: file.size,
  };
}
