export interface AdminNotification {
  id: string;
  type: "payment" | "template_review";
  title: string;
  subtitle: string;
  time: string;
  date: string;
  unread: boolean;
  targetUrl: string;
  badgeText: "Pembayaran" | "Review Template";
  partner?: string;
  amount?: string;
  designer?: string;
  templateCategory?: string;
}

export const INITIAL_NOTIFICATIONS: AdminNotification[] = [
  {
    id: "notif-1",
    type: "payment",
    title: "Pembayaran Baru: Studio Kumtura",
    subtitle: "Pembelian Package Pro (Rp 799.000) via Transfer Bank Mandiri. Menunggu verifikasi konfirmasi.",
    time: "10 menit lalu",
    date: "13 Nov 2026, 11:25",
    unread: true,
    targetUrl: "/admin/transactions?id=TRX-0437",
    badgeText: "Pembayaran",
    partner: "Studio Kumtura",
    amount: "Rp 799.000",
  },
  {
    id: "notif-2",
    type: "template_review",
    title: "Review Template: Rustic Gold",
    subtitle: "Designer A mengajukan template baru bertema Wedding Luxury dengan 12 widget interaktif.",
    time: "25 menit lalu",
    date: "13 Nov 2026, 11:10",
    unread: true,
    targetUrl: "/admin/templates?review=Rustic Gold",
    badgeText: "Review Template",
    designer: "Designer A",
    templateCategory: "Wedding Luxury",
  },
  {
    id: "notif-3",
    type: "template_review",
    title: "Review Template: Floral Soft",
    subtitle: "Designer B mengajukan template Floral Soft romantis. Cek komponen & layout tema.",
    time: "1 jam lalu",
    date: "13 Nov 2026, 10:30",
    unread: true,
    targetUrl: "/admin/templates?review=Floral Soft",
    badgeText: "Review Template",
    designer: "Designer B",
    templateCategory: "Floral Romance",
  },
  {
    id: "notif-4",
    type: "payment",
    title: "Pembayaran Berhasil: Bali Web",
    subtitle: "Package Pro (Rp 1.499.000) via BCA Virtual Account telah berhasil terverifikasi lunas.",
    time: "2 jam lalu",
    date: "13 Nov 2026, 09:40",
    unread: false,
    targetUrl: "/admin/transactions?id=TRX-0436",
    badgeText: "Pembayaran",
    partner: "Bali Web",
    amount: "Rp 1.499.000",
  },
  {
    id: "notif-5",
    type: "template_review",
    title: "Review Template: Modern Mono",
    subtitle: "Designer A mengajukan template Minimalist Modern monokrom berkelas untuk tinjauan publikasi.",
    time: "3 jam lalu",
    date: "13 Nov 2026, 08:15",
    unread: true,
    targetUrl: "/admin/templates?review=Modern Mono",
    badgeText: "Review Template",
    designer: "Designer A",
    templateCategory: "Modern Minimalist",
  },
  {
    id: "notif-6",
    type: "payment",
    title: "Menunggu Pembayaran: Elevenrent",
    subtitle: "Invoice paket Basic (Rp 299.000) telah diterbitkan dan menunggu konfirmasi pembayaran partner.",
    time: "5 jam lalu",
    date: "13 Nov 2026, 06:20",
    unread: false,
    targetUrl: "/admin/transactions?id=TRX-0434",
    badgeText: "Pembayaran",
    partner: "Elevenrent",
    amount: "Rp 299.000",
  },
  {
    id: "notif-7",
    type: "payment",
    title: "Pembayaran Berhasil: Medispro",
    subtitle: "Package Pro (Rp 799.000) perpanjangan langganan via QRIS berhasil diverifikasi.",
    time: "Kemarin",
    date: "12 Nov 2026, 15:45",
    unread: false,
    targetUrl: "/admin/transactions?id=TRX-0428",
    badgeText: "Pembayaran",
    partner: "Medispro",
    amount: "Rp 799.000",
  },
];

const STORAGE_KEY = "inviteu_admin_notifications_v1";

export function getAdminNotifications(): AdminNotification[] {
  if (typeof window === "undefined") return INITIAL_NOTIFICATIONS;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_NOTIFICATIONS));
  } catch (err) {
    console.error("Error reading admin notifications:", err);
  }
  return INITIAL_NOTIFICATIONS;
}

export function saveAdminNotifications(list: AdminNotification[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    window.dispatchEvent(new Event("inviteu_admin_notifications_updated"));
  } catch (err) {
    console.error("Error saving admin notifications:", err);
  }
}

export function markAdminNotificationAsRead(id: string): AdminNotification[] {
  const current = getAdminNotifications();
  const updated = current.map((n) => (n.id === id ? { ...n, unread: false } : n));
  saveAdminNotifications(updated);
  return updated;
}

export function markAllAdminNotificationsAsRead(): AdminNotification[] {
  const current = getAdminNotifications();
  const updated = current.map((n) => ({ ...n, unread: false }));
  saveAdminNotifications(updated);
  return updated;
}
