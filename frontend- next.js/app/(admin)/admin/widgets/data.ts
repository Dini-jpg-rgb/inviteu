export type WidgetCategory =
  | "Informasi acara"
  | "Media"
  | "Interaksi"
  | "Hadiah digital";

export type WidgetAvailability = "Standar" | "Add-on" | "Di luar MVP";
export type WidgetStatus = "Aktif" | "Nonaktif";

export interface WidgetFieldItem {
  id: string;
  label: string;
  key: string; // Dikunci dan dikelola developer
  dataType: string; // Dikunci dan dikelola developer
  placeholder?: string;
  supportsPlaceholder?: boolean;
  isRequired: boolean;
  validation: string;
  validationLocked?: boolean;
}

export interface WidgetUsedTemplate {
  name: string;
  versionTier: string; // "v2 - Pro", "v1 - Medium", "v1 - Basic"
}

export type WidgetConfigControlType = "select" | "text" | "number" | "checkbox";

export interface WidgetConfigItem {
  key: string;
  group: string;
  label: string;
  type: WidgetConfigControlType;
  value: string | number | boolean;
  options?: string[];
  min?: number;
  max?: number;
  helperText?: string;
}

export interface WidgetLogicConfig {
  buttonAction: string;
  dataSource: string;
  copyFormat: string;
  messageFieldNote: string;
  showIfFilled: boolean;
  relationWithOtherWidgets: string;
}

export interface WidgetItemData {
  id: string;
  code: string; // Terkunci
  name: string;
  tagline: string;
  description: string;
  category: WidgetCategory;
  fieldsCount: number;
  usedInTemplatesCount: number | string;
  availability: WidgetAvailability;
  status: WidgetStatus;
  lastModified: string;
  fields: WidgetFieldItem[];
  logic: WidgetLogicConfig;
  configItems: WidgetConfigItem[];
  usedInTemplates: WidgetUsedTemplate[];
}

export const INITIAL_WIDGET_LIST: WidgetItemData[] = [
  {
    id: "WDG-001",
    code: "WDG-001",
    name: "Event Details",
    tagline: "Data acara: nama, tanggal, waktu, lokasi",
    description: "Menampilkan jadwal lengkap dan informasi lokasi acara secara terstruktur.",
    category: "Informasi acara",
    fieldsCount: 6,
    usedInTemplatesCount: "14 template",
    availability: "Standar",
    status: "Aktif",
    lastModified: "12 Nov 2026",
    fields: [
      { id: "f-1", label: "Nama acara", key: "nama_acara", dataType: "Teks", placeholder: "Contoh: Akad Nikah / Resepsi", supportsPlaceholder: true, isRequired: true, validation: "Maks. 60 karakter" },
      { id: "f-2", label: "Tanggal acara", key: "tanggal", dataType: "Date", supportsPlaceholder: false, isRequired: true, validation: "Format tanggal" },
      { id: "f-3", label: "Waktu mulai", key: "waktu_mulai", dataType: "Time", supportsPlaceholder: false, isRequired: true, validation: "Format jam" },
      { id: "f-4", label: "Waktu selesai", key: "waktu_selesai", dataType: "Time", supportsPlaceholder: false, isRequired: false, validation: "Format jam" },
      { id: "f-5", label: "Nama venue", key: "venue", dataType: "Teks", placeholder: "Masukkan nama gedung / tempat", supportsPlaceholder: true, isRequired: true, validation: "Maks. 100 karakter" },
      { id: "f-6", label: "Alamat lengkap", key: "alamat", dataType: "Teks panjang", placeholder: "Masukkan alamat lengkap lokasi", supportsPlaceholder: true, isRequired: false, validation: "Maks. 250 karakter" },
    ],
    logic: {
      buttonAction: "Buka kalender",
      dataSource: "Field tanggal & waktu_mulai",
      copyFormat: "iCal standard",
      messageFieldNote: "Sinkronisasi Google Calendar dan Apple Calendar",
      showIfFilled: true,
      relationWithOtherWidgets: "Countdown",
    },
    configItems: [
      { key: "calendar_action", group: "Calendar Integration", label: "Aksi tombol", type: "select", value: "Tambah ke Kalender", options: ["Tambah ke Kalender", "Salin detail acara", "Nonaktif"] },
      { key: "calendar_format", group: "Calendar Integration", label: "Format kalender", type: "select", value: "Google & Apple Calendar (iCal)", options: ["Google & Apple Calendar (iCal)", "Google Calendar saja"] },
      { key: "sync_countdown", group: "Relasi Widget", label: "Bagikan tanggal ke Countdown", type: "checkbox", value: true, helperText: "Menjadi sumber data otomatis untuk widget Countdown." },
    ],
    usedInTemplates: [
      { name: "Golden Floral", versionTier: "v2 - Pro" },
      { name: "Navy Elegant", versionTier: "v1 - Pro" },
      { name: "Classic Bali", versionTier: "v1 - Medium" },
      { name: "Rustic Cream", versionTier: "v1 - Basic" },
    ],
  },
  {
    id: "WDG-002",
    code: "WDG-002",
    name: "Gallery",
    tagline: "Kumpulan foto dan urutan tampilan",
    description: "Menampilkan koleksi foto pre-wedding dengan lightbox interaktif.",
    category: "Media",
    fieldsCount: 3,
    usedInTemplatesCount: "12 template",
    availability: "Standar",
    status: "Aktif",
    lastModified: "10 Nov 2026",
    fields: [
      { id: "f-1", label: "Daftar foto", key: "foto_list", dataType: "Media", supportsPlaceholder: false, isRequired: true, validation: "Maks. 20 foto, @5MB" },
      { id: "f-2", label: "Judul galeri", key: "judul_galeri", dataType: "Teks", placeholder: "Contoh: Momen Bahagia Kami", supportsPlaceholder: true, isRequired: false, validation: "Maks. 50 karakter" },
      { id: "f-3", label: "Deskripsi", key: "deskripsi_galeri", dataType: "Teks panjang", placeholder: "Tulis deskripsi singkat galeri", supportsPlaceholder: true, isRequired: false, validation: "Maks. 200 karakter" },
    ],
    logic: {
      buttonAction: "Buka lightbox",
      dataSource: "foto_list",
      copyFormat: "Teks",
      messageFieldNote: "Mendukung auto-slide",
      showIfFilled: true,
      relationWithOtherWidgets: "Tidak ada",
    },
    configItems: [
      { key: "enable_lightbox", group: "Display", label: "Aktifkan Lightbox Preview", type: "checkbox", value: true },
      { key: "enable_autoslide", group: "Display", label: "Aktifkan Auto-slide", type: "checkbox", value: true },
      { key: "max_photos", group: "Media Restrictions", label: "Maksimal jumlah foto", type: "number", value: 20, min: 1, max: 50 },
      { key: "max_photo_size", group: "Media Restrictions", label: "Ukuran maksimal per foto", type: "select", value: "5 MB", options: ["2 MB", "5 MB", "10 MB"] },
    ],
    usedInTemplates: [
      { name: "Golden Floral", versionTier: "v2 - Pro" },
      { name: "Navy Elegant", versionTier: "v1 - Pro" },
      { name: "Classic Bali", versionTier: "v1 - Medium" },
    ],
  },
  {
    id: "WDG-003",
    code: "WDG-003",
    name: "Countdown",
    tagline: "Hitung mundur ke tanggal & waktu acara",
    description: "Menampilkan hitung mundur menuju waktu pelaksanaan acara berdasarkan tanggal dan waktu yang telah ditentukan.",
    category: "Informasi acara",
    fieldsCount: 3,
    usedInTemplatesCount: "9 template",
    availability: "Standar",
    status: "Aktif",
    lastModified: "8 Nov 2026",
    fields: [
      { id: "f-1", label: "Tanggal Acara", key: "event_date", dataType: "Date", supportsPlaceholder: false, isRequired: true, validation: "Format tanggal acara" },
      { id: "f-2", label: "Waktu Acara", key: "event_time", dataType: "Time", supportsPlaceholder: false, isRequired: true, validation: "Format jam acara" },
      { id: "f-3", label: "Zona Waktu", key: "timezone", dataType: "Select", supportsPlaceholder: false, isRequired: true, validation: "Default: Asia/Makassar" },
    ],
    logic: {
      buttonAction: "Hitung otomatis",
      dataSource: "Event Details (Event Date & Event Time)",
      copyFormat: "Asia/Makassar",
      messageFieldNote: "Acara telah dimulai!",
      showIfFilled: true,
      relationWithOtherWidgets: "Event Details",
    },
    configItems: [
      { key: "display_days", group: "Countdown Display", label: "Display Days", type: "checkbox", value: true, helperText: "Menampilkan satuan hari." },
      { key: "display_hours", group: "Countdown Display", label: "Display Hours", type: "checkbox", value: true, helperText: "Menampilkan satuan jam." },
      { key: "display_minutes", group: "Countdown Display", label: "Display Minutes", type: "checkbox", value: true, helperText: "Menampilkan satuan menit." },
      { key: "display_seconds", group: "Countdown Display", label: "Display Seconds", type: "checkbox", value: true, helperText: "Menampilkan satuan detik." },
      { key: "target_date_source", group: "Countdown Behavior", label: "Target Date Source", type: "select", value: "Event Date & Event Time (Event Details)", options: ["Event Date & Event Time (Event Details)", "Input Tanggal Manual Widget"] },
      { key: "after_countdown_ends", group: "Countdown Behavior", label: "After Countdown Ends", type: "select", value: "Show Completion Message", options: ["Hide Countdown", "Show Completion Message", "Keep at Zero"] },
      { key: "show_completion_message", group: "Confirmation", label: "Show Completion Message", type: "checkbox", value: true, helperText: "Mengaktifkan pesan setelah countdown selesai." },
      { key: "completion_message", group: "Confirmation", label: "Completion Message", type: "text", value: "Acara telah dimulai!" },
    ],
    usedInTemplates: [
      { name: "Golden Floral", versionTier: "v2 - Pro" },
      { name: "Classic Bali", versionTier: "v1 - Medium" },
    ],
  },
  {
    id: "WDG-004",
    code: "WDG-004",
    name: "Music Player",
    tagline: "Musik latar dan kontrol pemutaran",
    description: "Memungkinkan Partner menambahkan musik latar pada undangan digital untuk menciptakan suasana yang sesuai dengan acara.",
    category: "Media",
    fieldsCount: 3,
    usedInTemplatesCount: "8 template",
    availability: "Standar",
    status: "Aktif",
    lastModified: "5 Nov 2026",
    fields: [
      { id: "f-1", label: "File Musik", key: "music_file", dataType: "Audio Upload", supportsPlaceholder: false, isRequired: true, validation: "MP3, OGG • Maks. 8 MB • Maks. 5 menit" },
      { id: "f-2", label: "Judul Lagu", key: "track_title", dataType: "Text", placeholder: "Masukkan judul lagu", supportsPlaceholder: true, isRequired: false, validation: "Maks. 100 karakter" },
      { id: "f-3", label: "Nama Artis", key: "artist_name", dataType: "Text", placeholder: "Masukkan nama artis / penyanyi", supportsPlaceholder: true, isRequired: false, validation: "Maks. 100 karakter" },
    ],
    logic: {
      buttonAction: "Play / Pause",
      dataSource: "music_file",
      copyFormat: "MP3, OGG",
      messageFieldNote: "Autoplay mencoba memutar otomatis; jika diblokir browser tamu dapat klik Play",
      showIfFilled: true,
      relationWithOtherWidgets: "Tidak ada",
    },
    configItems: [
      { key: "enable_playback_controls", group: "Playback", label: "Enable Playback Controls", type: "checkbox", value: true, helperText: "Tampilkan kontrol Play dan Pause kepada tamu." },
      { key: "enable_loop", group: "Playback", label: "Enable Loop", type: "checkbox", value: true, helperText: "Putar musik secara berulang setelah selesai." },
      { key: "autoplay", group: "Playback", label: "Autoplay", type: "checkbox", value: true, helperText: "Mencoba memutar musik otomatis saat undangan dibuka." },
      { key: "default_volume", group: "Playback", label: "Default Volume (%)", type: "number", value: 70, min: 0, max: 100 },
      { key: "start_muted", group: "Playback", label: "Start Muted", type: "checkbox", value: false, helperText: "Musik dimulai tanpa suara sampai tamu mengaktifkannya." },
      { key: "max_audio_duration", group: "Audio Restrictions", label: "Maximum Audio Duration", type: "select", value: "5 menit", options: ["3 menit", "5 menit", "7 menit", "10 menit"] },
      { key: "max_file_size", group: "Audio Restrictions", label: "Maximum File Size", type: "select", value: "8 MB", options: ["5 MB", "8 MB", "10 MB", "15 MB"] },
      { key: "allowed_formats", group: "Audio Restrictions", label: "Allowed Formats", type: "select", value: "MP3, OGG", options: ["MP3, OGG", "MP3", "MP3, OGG, WAV"] },
    ],
    usedInTemplates: [
      { name: "Navy Elegant", versionTier: "v1 - Pro" },
      { name: "Minimal Ivory", versionTier: "v1 - Medium" },
    ],
  },
  {
    id: "WDG-005",
    code: "WDG-005",
    name: "RSVP",
    tagline: "Konfirmasi kehadiran, jumlah tamu, dan pesan",
    description: "Memungkinkan tamu mengonfirmasi kehadiran dan mengirimkan informasi RSVP melalui undangan digital.",
    category: "Interaksi",
    fieldsCount: 4,
    usedInTemplatesCount: "14 template",
    availability: "Standar",
    status: "Aktif",
    lastModified: "6 Nov 2026",
    fields: [
      { id: "f-1", label: "Nama Tamu", key: "guest_name", dataType: "Text", placeholder: "Masukkan nama tamu", supportsPlaceholder: true, isRequired: true, validation: "Maks. 100 karakter" },
      { id: "f-2", label: "Konfirmasi Kehadiran", key: "attendance", dataType: "Select", supportsPlaceholder: false, isRequired: true, validation: "Opsi terkunci: Hadir, Tidak Hadir", validationLocked: true },
      { id: "f-3", label: "Jumlah Tamu", key: "guest_count", dataType: "Number", placeholder: "Masukkan jumlah tamu", supportsPlaceholder: true, isRequired: false, validation: "Min. 1, Maks. 5 tamu" },
      { id: "f-4", label: "Pesan Tambahan", key: "message", dataType: "Textarea", placeholder: "Tulis pesan tambahan (opsional)", supportsPlaceholder: true, isRequired: false, validation: "Maks. 500 karakter" },
    ],
    logic: {
      buttonAction: "Kirim konfirmasi",
      dataSource: "Field RSVP",
      copyFormat: "Teks",
      messageFieldNote: "Batas maksimal Jumlah Tamu mengikuti Maximum Guests per Submission",
      showIfFilled: true,
      relationWithOtherWidgets: "Tidak ada",
    },
    configItems: [
      { key: "enable_max_guest_count", group: "Guest Limit", label: "Enable Maximum Guest Count", type: "checkbox", value: true, helperText: "Mengaktifkan pembatasan jumlah tamu dalam satu RSVP." },
      { key: "max_guests_per_submission", group: "Guest Limit", label: "Maximum Guests per Submission", type: "number", value: 5, min: 1, max: 50, helperText: "Batas maksimal field Jumlah Tamu mengikuti nilai ini." },
      { key: "allow_additional_message", group: "Submission Rules", label: "Allow Additional Message", type: "checkbox", value: true, helperText: "Mengizinkan tamu mengirimkan pesan tambahan." },
      { key: "allow_multiple_submissions", group: "Submission Rules", label: "Allow Multiple Submissions", type: "checkbox", value: false, helperText: "Menentukan apakah tamu dapat mengirim RSVP lebih dari sekali." },
      { key: "show_success_message", group: "Confirmation", label: "Show Success Message", type: "checkbox", value: true, helperText: "Mengaktifkan pesan konfirmasi setelah pengiriman berhasil." },
      { key: "success_message", group: "Confirmation", label: "Success Message", type: "text", value: "Terima kasih, konfirmasi kehadiran Anda telah kami terima." },
    ],
    usedInTemplates: [
      { name: "Golden Floral", versionTier: "v2 - Pro" },
      { name: "Rustic Cream", versionTier: "v1 - Basic" },
    ],
  },
  {
    id: "WDG-006",
    code: "WDG-006",
    name: "Digital Gift",
    tagline: "Info hadiah dan aksi salin",
    description: "Menampilkan informasi hadiah dan menyediakan aksi salin.",
    category: "Hadiah digital",
    fieldsCount: 4,
    usedInTemplatesCount: "10 template",
    availability: "Standar",
    status: "Aktif",
    lastModified: "3 Nov 2026",
    fields: [
      { id: "f-1", label: "Nama bank / layanan", key: "nama_bank", dataType: "Teks", placeholder: "Contoh: BCA / Mandiri / GoPay", supportsPlaceholder: true, isRequired: true, validation: "Maks. 50 karakter" },
      { id: "f-2", label: "Nama penerima", key: "nama_penerima", dataType: "Teks", placeholder: "Masukkan nama pemilik rekening", supportsPlaceholder: true, isRequired: true, validation: "Maks. 80 karakter" },
      { id: "f-3", label: "Nomor rekening / akun", key: "nomor_akun", dataType: "Teks angka", placeholder: "Masukkan nomor rekening", supportsPlaceholder: true, isRequired: true, validation: "6 - 30 digit" },
      { id: "f-4", label: "Pesan", key: "pesan", dataType: "Teks panjang", placeholder: "Tulis pesan opsional", supportsPlaceholder: true, isRequired: false, validation: "Maks. 200 karakter" },
    ],
    logic: {
      buttonAction: "Salin ke clipboard",
      dataSource: "Field nomor_akun",
      copyFormat: "Teks tanpa spasi",
      messageFieldNote: "Tampil di bawah nomor akun jika diisi",
      showIfFilled: true,
      relationWithOtherWidgets: "Tidak ada",
    },
    configItems: [
      { key: "button_action", group: "Copy Action", label: "Aksi tombol", type: "select", value: "Salin ke clipboard", options: ["Salin ke clipboard", "Buka URL baru", "Buka modal interaktif"] },
      { key: "data_source", group: "Copy Action", label: "Sumber data", type: "select", value: "nomor_akun", options: ["nomor_akun", "nama_bank", "nama_penerima"] },
      { key: "copy_format", group: "Copy Action", label: "Format salin", type: "select", value: "Teks tanpa spasi", options: ["Teks tanpa spasi", "Teks berformat", "Format raw"] },
      { key: "show_if_filled", group: "Display", label: "Tampilkan jika diisi", type: "checkbox", value: true, helperText: "Field pesan tampil di bawah nomor akun" },
    ],
    usedInTemplates: [
      { name: "Golden Floral", versionTier: "v2 - Pro" },
      { name: "Navy Elegant", versionTier: "v1 - Pro" },
      { name: "Classic Bali", versionTier: "v1 - Medium" },
      { name: "Minimal Ivory", versionTier: "v1 - Medium" },
      { name: "Rustic Cream", versionTier: "v1 - Basic" },
      { name: "Garden Party", versionTier: "v1 - Basic" },
    ],
  },
  {
    id: "WDG-007",
    code: "WDG-007",
    name: "Location / Maps",
    tagline: "Lokasi dan aksi buka peta",
    description: "Peta lokasi interaktif dengan navigasi langsung ke Google Maps atau Waze.",
    category: "Informasi acara",
    fieldsCount: 3,
    usedInTemplatesCount: "13 template",
    availability: "Standar",
    status: "Aktif",
    lastModified: "1 Nov 2026",
    fields: [
      { id: "f-1", label: "Nama tempat", key: "nama_tempat", dataType: "Teks", placeholder: "Masukkan nama gedung / lokasi", supportsPlaceholder: true, isRequired: true, validation: "Maks. 80 karakter" },
      { id: "f-2", label: "URL Google Maps", key: "gmaps_url", dataType: "Teks", placeholder: "https://maps.google.com/...", supportsPlaceholder: true, isRequired: true, validation: "URL valid" },
      { id: "f-3", label: "Titik koordinat", key: "koordinat", dataType: "Teks", placeholder: "-8.6500, 115.2167", supportsPlaceholder: true, isRequired: false, validation: "Lat, Long" },
    ],
    logic: {
      buttonAction: "Buka Google Maps",
      dataSource: "gmaps_url",
      copyFormat: "Teks",
      messageFieldNote: "Membuka tab baru menuju navigasi rute",
      showIfFilled: true,
      relationWithOtherWidgets: "Event Details",
    },
    configItems: [
      { key: "map_provider", group: "Navigation", label: "Penyedia Peta", type: "select", value: "Google Maps", options: ["Google Maps", "Google Maps & Waze"] },
      { key: "open_new_tab", group: "Navigation", label: "Buka di tab baru", type: "checkbox", value: true },
      { key: "show_embedded_map", group: "Display", label: "Tampilkan pratinjau peta", type: "checkbox", value: true },
    ],
    usedInTemplates: [
      { name: "Golden Floral", versionTier: "v2 - Pro" },
      { name: "Classic Bali", versionTier: "v1 - Medium" },
      { name: "Garden Party", versionTier: "v1 - Basic" },
    ],
  },
];

const WIDGETS_STORAGE_KEY = "inviteu_admin_widgets_exact_v6";

export function getWidgetsFromStorage(): WidgetItemData[] {
  if (typeof window === "undefined") return INITIAL_WIDGET_LIST;
  try {
    const raw = localStorage.getItem(WIDGETS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {
    console.error("Failed to read widgets from localStorage:", e);
  }
  return INITIAL_WIDGET_LIST;
}

export function saveWidgetsToStorage(widgets: WidgetItemData[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(WIDGETS_STORAGE_KEY, JSON.stringify(widgets));
    window.dispatchEvent(new Event("inviteu_admin_widgets_updated"));
  } catch (e) {
    console.error("Failed to save widgets to localStorage:", e);
  }
}

export function getWidgetById(id: string): WidgetItemData {
  const list = getWidgetsFromStorage();
  const cleanId = id.toLowerCase();
  const found = list.find(
    (w) =>
      w.id.toLowerCase() === cleanId ||
      w.code.toLowerCase() === cleanId ||
      w.name.toLowerCase().replace(/\s+/g, "-") === cleanId
  );
  return found || list[0]; // fallback to Event Details (WDG-001)
}

export function updateWidget(updated: WidgetItemData): void {
  const list = getWidgetsFromStorage();
  const idx = list.findIndex(
    (w) => w.id.toLowerCase() === updated.id.toLowerCase() || w.code.toLowerCase() === updated.code.toLowerCase()
  );
  if (idx >= 0) {
    list[idx] = updated;
  } else {
    list.push(updated);
  }
  saveWidgetsToStorage(list);
}
