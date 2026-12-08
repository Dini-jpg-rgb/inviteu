export type MidtransStatus = "settlement" | "pending" | "deny" | "expire";
export type MidtransStatusLabel = "Berhasil" | "Menunggu" | "Ditolak" | "Kedaluwarsa";

export interface TransactionNotificationLog {
  time: string;
  text: string;
  dot: "orange" | "green" | "red" | "gray";
}

export interface AdminTransactionItem {
  id: string; // e.g. "ORD-0053"
  midtransId: string; // e.g. "a3f1c2e8-5d7b-4c1e-9b41"
  partner: string; // e.g. "Kumtura Team"
  partnerEmail: string; // e.g. "kumtura@gmail.com"
  item: string; // e.g. "Package Pro"
  itemType: "Package" | "Add-on";
  nominal: number; // 500000
  nominalFormatted: string; // "Rp 500.000"
  metode: string; // "BCA Virtual Account"
  nomorVa?: string; // "8077 0012 3456 7890"
  waktu: string; // "10 Nov 2026, 14.32"
  waktuPembayaran?: string; // "7 Nov 2026, 10.07"
  batasPembayaran?: string; // "11 Nov 2026, 14.32"
  fraudStatus?: "accept" | "deny" | "challenge";
  alasan?: string; // "Ditolak oleh bank penerbit"
  invoiceReceiptNumber?: string; // "INV-2026-11-052 / REC-2026-11-738"
  status: MidtransStatus;
  statusLabel: MidtransStatusLabel;
  riwayatNotifikasi: TransactionNotificationLog[];
}

export const INITIAL_TRANSACTIONS: AdminTransactionItem[] = [
  // 1. ORD-0053 (Pending / BCA VA - Gambar 1)
  {
    id: "ORD-0053",
    midtransId: "a3f1c2e8-5d7b-4c1e-9b41",
    partner: "Kumtura Team",
    partnerEmail: "kumtura@gmail.com",
    item: "Package Pro",
    itemType: "Package",
    nominal: 500000,
    nominalFormatted: "Rp 500.000",
    metode: "BCA Virtual Account",
    nomorVa: "8077 0012 3456 7890",
    waktu: "10 Nov 2026, 14.32",
    batasPembayaran: "11 Nov 2026, 14.32",
    status: "pending",
    statusLabel: "Menunggu",
    riwayatNotifikasi: [
      {
        time: "10 Nov 14.32",
        text: "Order dibuat, menunggu pembayaran (pending)",
        dot: "orange",
      },
    ],
  },
  // 2. ORD-0052 (Settlement / QRIS - Gambar 3)
  {
    id: "ORD-0052",
    midtransId: "7c92b0d4-1e3a-4f6b-8a20",
    partner: "Bali Web Agency",
    partnerEmail: "baliwebagency@gmail.com",
    item: "Package Pro",
    itemType: "Package",
    nominal: 500000,
    nominalFormatted: "Rp 500.000",
    metode: "QRIS",
    waktu: "7 Nov 2026, 10.05",
    waktuPembayaran: "7 Nov 2026, 10.07",
    fraudStatus: "accept",
    invoiceReceiptNumber: "INV-2026-11-052 / REC-2026-11-738",
    status: "settlement",
    statusLabel: "Berhasil",
    riwayatNotifikasi: [
      {
        time: "7 Nov 10.05",
        text: "Order dibuat (pending)",
        dot: "orange",
      },
      {
        time: "7 Nov 10.07",
        text: "Pembayaran diterima (settlement)",
        dot: "green",
      },
      {
        time: "7 Nov 10.07",
        text: "Receipt diterbitkan, package Pro aktif",
        dot: "green",
      },
    ],
  },
  // 3. ORD-0051 (Settlement / GoPay - Video Greeting)
  {
    id: "ORD-0051",
    midtransId: "b82f91a0-3c4d-4e5f-9a1b",
    partner: "Medispro",
    partnerEmail: "medispro@gmail.com",
    item: "Video Greeting",
    itemType: "Add-on",
    nominal: 100000,
    nominalFormatted: "Rp 100.000",
    metode: "GoPay",
    waktu: "6 Nov 2026, 19.40",
    waktuPembayaran: "6 Nov 2026, 19.41",
    fraudStatus: "accept",
    invoiceReceiptNumber: "INV-2026-11-051 / REC-2026-11-737",
    status: "settlement",
    statusLabel: "Berhasil",
    riwayatNotifikasi: [
      {
        time: "6 Nov 19.40",
        text: "Order dibuat (pending)",
        dot: "orange",
      },
      {
        time: "6 Nov 19.41",
        text: "Pembayaran diterima via GoPay (settlement)",
        dot: "green",
      },
    ],
  },
  // 4. ORD-0050 (Pending / BNI VA)
  {
    id: "ORD-0050",
    midtransId: "f91c82b3-4d5e-6f7a-8b9c",
    partner: "Elevenrent",
    partnerEmail: "elevenrent@gmail.com",
    item: "Package Basic",
    itemType: "Package",
    nominal: 150000,
    nominalFormatted: "Rp 150.000",
    metode: "BNI Virtual Account",
    nomorVa: "9880 0012 3456 7891",
    waktu: "5 Nov 2026, 21.15",
    batasPembayaran: "6 Nov 2026, 21.15",
    status: "pending",
    statusLabel: "Menunggu",
    riwayatNotifikasi: [
      {
        time: "5 Nov 21.15",
        text: "Order dibuat, menunggu pembayaran (pending)",
        dot: "orange",
      },
    ],
  },
  // 5. ORD-0049 (Deny / Kartu kredit - Gambar 2)
  {
    id: "ORD-0049",
    midtransId: "e45d8a19-02bc-47f3-a6d5",
    partner: "Pikago",
    partnerEmail: "pikago@gmail.com",
    item: "Package Medium",
    itemType: "Package",
    nominal: 250000,
    nominalFormatted: "Rp 250.000",
    metode: "Kartu kredit (Visa **** 4242)",
    waktu: "5 Nov 2026, 16.48",
    fraudStatus: "deny",
    alasan: "Ditolak oleh bank penerbit",
    status: "deny",
    statusLabel: "Ditolak",
    riwayatNotifikasi: [
      {
        time: "5 Nov 16.48",
        text: "Order dibuat (pending)",
        dot: "orange",
      },
      {
        time: "5 Nov 16.49",
        text: "Pembayaran ditolak (deny)",
        dot: "red",
      },
    ],
  },
  // 6. ORD-0048 (Settlement / QRIS)
  {
    id: "ORD-0048",
    midtransId: "d37a1b2c-5e6f-7a8b-9c0d",
    partner: "Ben",
    partnerEmail: "ben@inviteu.id",
    item: "Package Basic",
    itemType: "Package",
    nominal: 150000,
    nominalFormatted: "Rp 150.000",
    metode: "QRIS",
    waktu: "4 Nov 2026, 08.20",
    waktuPembayaran: "4 Nov 2026, 08.22",
    fraudStatus: "accept",
    invoiceReceiptNumber: "INV-2026-11-048 / REC-2026-11-734",
    status: "settlement",
    statusLabel: "Berhasil",
    riwayatNotifikasi: [
      {
        time: "4 Nov 08.20",
        text: "Order dibuat (pending)",
        dot: "orange",
      },
      {
        time: "4 Nov 08.22",
        text: "Pembayaran diterima (settlement)",
        dot: "green",
      },
    ],
  },
  // 7. ORD-0047 (Settlement / BRI VA)
  {
    id: "ORD-0047",
    midtransId: "c28b0a1f-4d5e-6a7b-8c9d",
    partner: "Jack",
    partnerEmail: "jack@inviteu.id",
    item: "Package Pro",
    itemType: "Package",
    nominal: 500000,
    nominalFormatted: "Rp 500.000",
    metode: "BRI Virtual Account",
    nomorVa: "7001 0012 3456 7892",
    waktu: "3 Nov 2026, 13.02",
    waktuPembayaran: "3 Nov 2026, 13.05",
    fraudStatus: "accept",
    invoiceReceiptNumber: "INV-2026-11-047 / REC-2026-11-733",
    status: "settlement",
    statusLabel: "Berhasil",
    riwayatNotifikasi: [
      {
        time: "3 Nov 13.02",
        text: "Order dibuat (pending)",
        dot: "orange",
      },
      {
        time: "3 Nov 13.05",
        text: "Pembayaran diterima (settlement)",
        dot: "green",
      },
    ],
  },
  // 8. ORD-0046 (Settlement / QRIS)
  {
    id: "ORD-0046",
    midtransId: "b19a0f2e-3c4d-5a6b-7c8d",
    partner: "Dwi",
    partnerEmail: "dwi@inviteu.id",
    item: "Package Pro",
    itemType: "Package",
    nominal: 500000,
    nominalFormatted: "Rp 500.000",
    metode: "QRIS",
    waktu: "1 Nov 2026, 11.30",
    waktuPembayaran: "1 Nov 2026, 11.33",
    fraudStatus: "accept",
    invoiceReceiptNumber: "INV-2026-11-046 / REC-2026-11-732",
    status: "settlement",
    statusLabel: "Berhasil",
    riwayatNotifikasi: [
      {
        time: "1 Nov 11.30",
        text: "Order dibuat (pending)",
        dot: "orange",
      },
      {
        time: "1 Nov 11.33",
        text: "Pembayaran diterima (settlement)",
        dot: "green",
      },
    ],
  },
  // 9. ORD-0045 (Settlement / BCA VA)
  {
    id: "ORD-0045",
    midtransId: "a08f9e1d-2b3c-4a5b-6c7d",
    partner: "Timothy",
    partnerEmail: "timothy@inviteu.id",
    item: "Package Medium",
    itemType: "Package",
    nominal: 250000,
    nominalFormatted: "Rp 250.000",
    metode: "BCA Virtual Account",
    nomorVa: "8077 0012 3456 7893",
    waktu: "30 Okt 2026, 15.55",
    waktuPembayaran: "30 Okt 2026, 16.00",
    fraudStatus: "accept",
    invoiceReceiptNumber: "INV-2026-10-045 / REC-2026-10-731",
    status: "settlement",
    statusLabel: "Berhasil",
    riwayatNotifikasi: [
      {
        time: "30 Okt 15.55",
        text: "Order dibuat (pending)",
        dot: "orange",
      },
      {
        time: "30 Okt 16.00",
        text: "Pembayaran diterima (settlement)",
        dot: "green",
      },
    ],
  },
  // 10. ORD-0044 (Expire / BCA VA)
  {
    id: "ORD-0044",
    midtransId: "f97e8d0c-1a2b-3c4d-5e6f",
    partner: "Thuril",
    partnerEmail: "thuril@inviteu.id",
    item: "Package Basic",
    itemType: "Package",
    nominal: 150000,
    nominalFormatted: "Rp 150.000",
    metode: "BCA Virtual Account",
    nomorVa: "8077 0012 3456 7894",
    waktu: "29 Okt 2026, 09.10",
    batasPembayaran: "30 Okt 2026, 09.10",
    status: "expire",
    statusLabel: "Kedaluwarsa",
    riwayatNotifikasi: [
      {
        time: "29 Okt 09.10",
        text: "Order dibuat (pending)",
        dot: "orange",
      },
      {
        time: "30 Okt 09.11",
        text: "Batas waktu pembayaran habis (expire)",
        dot: "gray",
      },
    ],
  },
];

// Helper to generate remaining 60 transactions (from ORD-0043 down to ORD-0001)
// to reach exactly 70 total: 65 settlement, 3 pending (ORD-0053, ORD-0050, ORD-0035),
// 2 tidak berhasil (ORD-0049 deny, ORD-0044 expire).
function generateFull70Transactions(): AdminTransactionItem[] {
  const result: AdminTransactionItem[] = [...INITIAL_TRANSACTIONS];

  const partners = [
    { name: "Ben", email: "ben@inviteu.id" },
    { name: "Jack", email: "jack@inviteu.id" },
    { name: "Dwi", email: "dwi@inviteu.id" },
    { name: "Timothy", email: "timothy@inviteu.id" },
    { name: "Thuril", email: "thuril@inviteu.id" },
    { name: "Kumtura Team", email: "kumtura@gmail.com" },
    { name: "Bali Web Agency", email: "baliwebagency@gmail.com" },
    { name: "Medispro", email: "medispro@gmail.com" },
    { name: "Elevenrent", email: "elevenrent@gmail.com" },
    { name: "Pikago", email: "pikago@gmail.com" },
  ];

  const packages = [
    { item: "Package Pro", type: "Package" as const, nominal: 500000, nominalText: "Rp 500.000" },
    { item: "Package Medium", type: "Package" as const, nominal: 250000, nominalText: "Rp 250.000" },
    { item: "Package Basic", type: "Package" as const, nominal: 150000, nominalText: "Rp 150.000" },
    { item: "Video Greeting", type: "Add-on" as const, nominal: 100000, nominalText: "Rp 100.000" },
  ];

  const paymentMethods = ["BCA Virtual Account", "QRIS", "GoPay", "Mandiri Virtual Account", "Kartu kredit"];

  for (let num = 43; num >= 1; num--) {
    const padNum = num.toString().padStart(4, "0");
    const orderId = `ORD-${padNum}`;
    const p = partners[num % partners.length];
    const pkg = packages[num % packages.length];
    const method = paymentMethods[num % paymentMethods.length];
    const day = (num % 28) + 1;

    // Exactly 1 more pending transaction (ORD-0035) so total pending = 3
    const isPending = num === 35;

    result.push({
      id: orderId,
      midtransId: `uuid-${padNum}-${num * 1234}`,
      partner: p.name,
      partnerEmail: p.email,
      item: pkg.item,
      itemType: pkg.type,
      nominal: pkg.nominal,
      nominalFormatted: pkg.nominalText,
      metode: method,
      nomorVa: method.includes("Virtual Account") ? `8077 0012 3456 ${padNum}` : undefined,
      waktu: `${day} Okt 2026, 14.00`,
      waktuPembayaran: isPending ? undefined : `${day} Okt 2026, 14.05`,
      batasPembayaran: isPending ? `${day + 1} Okt 2026, 14.00` : undefined,
      fraudStatus: isPending ? undefined : "accept",
      invoiceReceiptNumber: isPending ? undefined : `INV-2026-10-${padNum} / REC-2026-10-${padNum}`,
      status: isPending ? "pending" : "settlement",
      statusLabel: isPending ? "Menunggu" : "Berhasil",
      riwayatNotifikasi: [
        {
          time: `${day} Okt 14.00`,
          text: isPending
            ? "Order dibuat, menunggu pembayaran (pending)"
            : "Order dibuat (pending)",
          dot: "orange",
        },
        ...(!isPending
          ? [
              {
                time: `${day} Okt 14.05`,
                text: "Pembayaran diterima (settlement)",
                dot: "green" as const,
              },
            ]
          : []),
      ],
    });
  }

  return result;
}

export const ALL_ADMIN_TRANSACTIONS: AdminTransactionItem[] = generateFull70Transactions();

const STORAGE_KEY = "inviteu_admin_transactions_exact_v4";

export function getAdminTransactions(): AdminTransactionItem[] {
  if (typeof window === "undefined") {
    return ALL_ADMIN_TRANSACTIONS;
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(ALL_ADMIN_TRANSACTIONS));
      return ALL_ADMIN_TRANSACTIONS;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch (err) {
    console.error("Failed to read transactions from localStorage:", err);
  }
  return ALL_ADMIN_TRANSACTIONS;
}

export function getAdminTransactionById(id: string): AdminTransactionItem | undefined {
  const list = getAdminTransactions();
  const lower = id.toLowerCase();
  return list.find(
    (t) =>
      t.id.toLowerCase() === lower ||
      t.id.replace(/-/g, "").toLowerCase() === lower.replace(/-/g, "") ||
      t.midtransId.toLowerCase() === lower
  );
}

export function syncTransactionStatus(id: string): AdminTransactionItem | null {
  if (typeof window === "undefined") return null;
  const list = getAdminTransactions();
  const index = list.findIndex(
    (t) =>
      t.id.toLowerCase() === id.toLowerCase() ||
      t.id.replace(/-/g, "").toLowerCase() === id.toLowerCase().replace(/-/g, "")
  );
  if (index === -1) return null;

  const current = list[index];

  // If pending, simulate sync to settlement
  if (current.status === "pending") {
    const updated: AdminTransactionItem = {
      ...current,
      status: "settlement",
      statusLabel: "Berhasil",
      waktuPembayaran: "Hari ini, baru saja",
      fraudStatus: "accept",
      invoiceReceiptNumber: `INV-2026-11-${current.id.replace("ORD-", "")} / REC-2026-11-${current.id.replace("ORD-", "")}`,
      riwayatNotifikasi: [
        ...current.riwayatNotifikasi,
        {
          time: "Hari ini",
          text: "Status disinkronkan: Pembayaran diterima (settlement)",
          dot: "green",
        },
      ],
    };
    list[index] = updated;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
      window.dispatchEvent(new Event("inviteu_admin_transactions_updated"));
    } catch (err) {
      console.error("Failed to save updated transaction:", err);
    }
    return updated;
  }

  return current;
}
