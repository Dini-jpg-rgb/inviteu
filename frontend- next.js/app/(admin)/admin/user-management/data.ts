export type UserRole = "Admin" | "Designer" | "Partner";
export type UserStatus = "Aktif" | "Nonaktif";

export interface UserTransactionItem {
  orderId: string;
  item: string;
  date: string;
  nominal: string;
  status: "Berhasil" | "Pending" | "Gagal";
}

export interface UserActivityItem {
  title: string;
  time: string;
}

export interface UserProfileBusiness {
  businessName: string;
  personInCharge: string;
  email: string;
  phone: string;
  city: string;
  registeredDate: string;
}

export interface UserActivePackage {
  name: string; // "Pro"
  price: string; // "Rp 500.000"
  quotaUsed: number; // 14
  quotaMax: number; // 20
  remainingText: string; // "Sisa 6 invitation"
  purchaseDate: string; // "20 Nov 2026"
  tierTemplate: string; // "Basic, Medium, Pro"
  addonText: string; // "1 dibeli"
}

export interface AdminUserItem {
  id: string;
  name: string;
  fullName: string;
  email: string;
  password?: string;
  role: UserRole;
  package: string; // "Pro" | "Basic" | "Medium" | "-"
  lastActive: string; // "Hari ini, 09.00"
  lastActiveSubtitle?: string; // "Nonaktif otomatis 20 Nov"
  createdAt: string; // "1 Sep 2026"
  status: UserStatus;
  initials: string;
  avatarBg: string; // color for initials circle
  // Detail page specifics (Gambar 3)
  totalPaid: string; // "Rp 750.000"
  businessProfile: UserProfileBusiness;
  activePackage: UserActivePackage;
  transactions: UserTransactionItem[];
  activities: UserActivityItem[];
}

export const INITIAL_USER_LIST: AdminUserItem[] = [
  {
    id: "admin-1",
    name: "Admin InviteU",
    fullName: "Admin InviteU",
    email: "admin@inviteu.id",
    role: "Admin",
    package: "-",
    lastActive: "Hari ini, 09.00",
    createdAt: "1 Sep 2026",
    status: "Aktif",
    initials: "AI",
    avatarBg: "bg-[#24140b]",
    totalPaid: "Rp 0",
    businessProfile: {
      businessName: "InviteU Internal",
      personInCharge: "Super Administrator",
      email: "admin@inviteu.id",
      phone: "0812-0000-0001",
      city: "Denpasar, Bali",
      registeredDate: "1 Sep 2026",
    },
    activePackage: {
      name: "Admin Internal",
      price: "Rp 0",
      quotaUsed: 0,
      quotaMax: 999,
      remainingText: "Akses Penuh",
      purchaseDate: "1 Sep 2026",
      tierTemplate: "Semua Tier",
      addonText: "Semua Add-on",
    },
    transactions: [],
    activities: [
      { title: "Login terakhir", time: "Hari ini, 09.00" },
      { title: "Akun dibuat", time: "1 Sep 2026, 08.00" },
    ],
  },
  {
    id: "designer-1",
    name: "Dini Undiksha",
    fullName: "Dini Undiksha",
    email: "dwi@inviteu.id",
    role: "Designer",
    package: "-",
    lastActive: "Hari ini, 09.10",
    createdAt: "3 Sep 2026",
    status: "Aktif",
    initials: "DU",
    avatarBg: "bg-[#d97706]",
    totalPaid: "Rp 0",
    businessProfile: {
      businessName: "Studio Designer Dini",
      personInCharge: "Dini Undiksha",
      email: "dwi@inviteu.id",
      phone: "0812-1111-2222",
      city: "Singaraja, Bali",
      registeredDate: "3 Sep 2026",
    },
    activePackage: {
      name: "Designer Access",
      price: "Rp 0",
      quotaUsed: 0,
      quotaMax: 100,
      remainingText: "Akses Template Builder",
      purchaseDate: "3 Sep 2026",
      tierTemplate: "Basic, Medium, Pro",
      addonText: "Standard",
    },
    transactions: [],
    activities: [
      { title: "Upload template Green Sage V2", time: "Hari ini, 09.10" },
      { title: "Login terakhir", time: "Hari ini, 08.45" },
    ],
  },
  {
    id: "designer-2",
    name: "Jack Undiksha",
    fullName: "Jack Undiksha",
    email: "jack@inviteu.id",
    role: "Designer",
    package: "-",
    lastActive: "Hari ini, 09.20",
    createdAt: "3 Sep 2026",
    status: "Aktif",
    initials: "JU",
    avatarBg: "bg-[#d97706]",
    totalPaid: "Rp 0",
    businessProfile: {
      businessName: "Jack Motion Studio",
      personInCharge: "Jack Undiksha",
      email: "jack@inviteu.id",
      phone: "0812-3333-4444",
      city: "Denpasar, Bali",
      registeredDate: "3 Sep 2026",
    },
    activePackage: {
      name: "Designer Access",
      price: "Rp 0",
      quotaUsed: 0,
      quotaMax: 100,
      remainingText: "Akses Template Builder",
      purchaseDate: "3 Sep 2026",
      tierTemplate: "Basic, Medium, Pro",
      addonText: "Standard",
    },
    transactions: [],
    activities: [
      { title: "Update komponen widget", time: "Hari ini, 09.20" },
      { title: "Login terakhir", time: "Hari ini, 08.50" },
    ],
  },
  {
    id: "partner-1",
    name: "Dini Undiksha",
    fullName: "Dini Undiksha",
    email: "dini@undiksha.id",
    role: "Partner",
    package: "Pro",
    lastActive: "Hari ini, 09.30",
    createdAt: "12 Sep 2026",
    status: "Aktif",
    initials: "DU",
    avatarBg: "bg-[#c29665]",
    totalPaid: "Rp 500.000",
    businessProfile: {
      businessName: "Dini Wedding Studio",
      personInCharge: "Dini Undiksha",
      email: "dini@undiksha.id",
      phone: "0812-5555-6666",
      city: "Singaraja, Bali",
      registeredDate: "12 Sep 2026",
    },
    activePackage: {
      name: "Pro",
      price: "Rp 500.000",
      quotaUsed: 12,
      quotaMax: 20,
      remainingText: "Sisa 8 invitation",
      purchaseDate: "12 Sep 2026",
      tierTemplate: "Basic, Medium, Pro",
      addonText: "1 dibeli",
    },
    transactions: [
      { orderId: "ORD-0048", item: "Package Pro", date: "12 Sep 2026", nominal: "Rp 500.000", status: "Berhasil" },
    ],
    activities: [
      { title: "Publish undangan", time: "Hari ini, 09.30" },
      { title: "Membeli package Pro", time: "12 Sep 2026, 10.00" },
    ],
  },
  {
    id: "partner-2",
    name: "Catur Undiksha",
    fullName: "Catur Undiksha",
    email: "catur@undiksha.id",
    role: "Partner",
    package: "Pro",
    lastActive: "Kemarin, 17.00",
    createdAt: "3 Agu 2026",
    status: "Aktif",
    initials: "CU",
    avatarBg: "bg-[#c29665]",
    totalPaid: "Rp 500.000",
    businessProfile: {
      businessName: "Catur Photography",
      personInCharge: "Catur Undiksha",
      email: "catur@undiksha.id",
      phone: "0812-7777-8888",
      city: "Denpasar, Bali",
      registeredDate: "3 Agu 2026",
    },
    activePackage: {
      name: "Pro",
      price: "Rp 500.000",
      quotaUsed: 18,
      quotaMax: 20,
      remainingText: "Sisa 2 invitation",
      purchaseDate: "3 Agu 2026",
      tierTemplate: "Basic, Medium, Pro",
      addonText: "Video Greeting",
    },
    transactions: [
      { orderId: "ORD-0035", item: "Package Pro", date: "3 Agu 2026", nominal: "Rp 500.000", status: "Berhasil" },
    ],
    activities: [
      { title: "Login terakhir", time: "Kemarin, 17.00" },
    ],
  },
  {
    id: "partner-3",
    name: "Jenie Undiksha",
    fullName: "Jenie Undiksha",
    email: "jenie@undiksha.id",
    role: "Partner",
    package: "Basic",
    lastActive: "10 Nov 2026",
    createdAt: "21 Okt 2026",
    status: "Aktif",
    initials: "JU",
    avatarBg: "bg-[#c29665]",
    totalPaid: "Rp 150.000",
    businessProfile: {
      businessName: "Jenie Moment",
      personInCharge: "Jenie Undiksha",
      email: "jenie@undiksha.id",
      phone: "0812-9999-0000",
      city: "Gianyar, Bali",
      registeredDate: "21 Okt 2026",
    },
    activePackage: {
      name: "Basic",
      price: "Rp 150.000",
      quotaUsed: 5,
      quotaMax: 10,
      remainingText: "Sisa 5 invitation",
      purchaseDate: "21 Okt 2026",
      tierTemplate: "Basic",
      addonText: "Tidak ada",
    },
    transactions: [
      { orderId: "ORD-0041", item: "Package Basic", date: "21 Okt 2026", nominal: "Rp 150.000", status: "Berhasil" },
    ],
    activities: [
      { title: "Login terakhir", time: "10 Nov 2026, 11.20" },
    ],
  },
  {
    id: "partner-4",
    name: "Ben Undiksha",
    fullName: "Ben Abednego",
    email: "ben@undiksha.id",
    role: "Partner",
    package: "Basic",
    lastActive: "20 Mei 2026",
    lastActiveSubtitle: "Nonaktif otomatis 20 Nov",
    createdAt: "14 Jan 2026",
    status: "Aktif",
    initials: "BU",
    avatarBg: "bg-[#c29665]",
    totalPaid: "Rp 750.000",
    businessProfile: {
      businessName: "Partner 1",
      personInCharge: "Timothy Sitanggang",
      email: "timothy@partner1.id",
      phone: "0812-3456-7890",
      city: "Pererenan, Bali",
      registeredDate: "12 Sep 2026",
    },
    activePackage: {
      name: "Pro",
      price: "Rp 500.000",
      quotaUsed: 14,
      quotaMax: 20,
      remainingText: "Sisa 6 invitation",
      purchaseDate: "20 Nov 2026",
      tierTemplate: "Basic, Medium, Pro",
      addonText: "1 dibeli",
    },
    transactions: [
      { orderId: "ORD-0052", item: "Package Pro", date: "7 Nov 2026", nominal: "Rp 500.000", status: "Berhasil" },
      { orderId: "ORD-0021", item: "Package Basic", date: "12 Sep 2026", nominal: "Rp 150.000", status: "Berhasil" },
      { orderId: "ORD-0020", item: "Package Basic", date: "11 Sep 2026", nominal: "Rp 150.000", status: "Gagal" },
    ],
    activities: [
      { title: "Login terakhir", time: "Hari ini, 09.12" },
      { title: "Membeli package Pro", time: "7 Nov 2026, 10.05" },
      { title: "Membeli add-on Video Greeting", time: "25 Okt 2026, 13.40" },
      { title: "Akun dibuat", time: "12 Sep 2026, 11.15" },
    ],
  },
  {
    id: "partner-5",
    name: "Timothy Undiksha",
    fullName: "Timothy Undiksha",
    email: "timothy@undiksha.id",
    role: "Partner",
    package: "Medium",
    lastActive: "9 Mei 2026",
    lastActiveSubtitle: "Tidak aktif 6 bulan",
    createdAt: "2 Feb 2026",
    status: "Nonaktif",
    initials: "TU",
    avatarBg: "bg-[#c29665]",
    totalPaid: "Rp 250.000",
    businessProfile: {
      businessName: "Timothy Photography",
      personInCharge: "Timothy Undiksha",
      email: "timothy@undiksha.id",
      phone: "0812-4444-8888",
      city: "Kuta, Bali",
      registeredDate: "2 Feb 2026",
    },
    activePackage: {
      name: "Medium",
      price: "Rp 250.000",
      quotaUsed: 15,
      quotaMax: 15,
      remainingText: "Sisa 0 invitation",
      purchaseDate: "2 Feb 2026",
      tierTemplate: "Basic, Medium",
      addonText: "Tidak ada",
    },
    transactions: [
      { orderId: "ORD-0015", item: "Package Medium", date: "2 Feb 2026", nominal: "Rp 250.000", status: "Berhasil" },
    ],
    activities: [
      { title: "Akun dinonaktifkan", time: "9 Mei 2026" },
    ],
  },
  {
    id: "partner-6",
    name: "Thuril Undiksha",
    fullName: "Thuril Undiksha",
    email: "thuril@undiksha.id",
    role: "Partner",
    package: "-",
    lastActive: "Hari ini, 07.30",
    createdAt: "11 Nov 2026",
    status: "Aktif",
    initials: "TU",
    avatarBg: "bg-[#c29665]",
    totalPaid: "Rp 0",
    businessProfile: {
      businessName: "Thuril Event Organizer",
      personInCharge: "Thuril Undiksha",
      email: "thuril@undiksha.id",
      phone: "0812-9988-7766",
      city: "Ubud, Bali",
      registeredDate: "11 Nov 2026",
    },
    activePackage: {
      name: "-",
      price: "Rp 0",
      quotaUsed: 0,
      quotaMax: 0,
      remainingText: "Belum berlangganan",
      purchaseDate: "-",
      tierTemplate: "-",
      addonText: "-",
    },
    transactions: [],
    activities: [
      { title: "Registrasi akun partner", time: "Hari ini, 07.30" },
    ],
  },
  {
    id: "partner-7",
    name: "Undiksha Team",
    fullName: "Undiksha Team",
    email: "undikshateam@gmail.com",
    role: "Partner",
    package: "Pro",
    lastActive: "3 Nov 2026",
    createdAt: "18 Jul 2026",
    status: "Aktif",
    initials: "UT",
    avatarBg: "bg-[#c29665]",
    totalPaid: "Rp 500.000",
    businessProfile: {
      businessName: "Undiksha Creative Agency",
      personInCharge: "Ketua Tim Undiksha",
      email: "undikshateam@gmail.com",
      phone: "0819-1234-5678",
      city: "Singaraja, Bali",
      registeredDate: "18 Jul 2026",
    },
    activePackage: {
      name: "Pro",
      price: "Rp 500.000",
      quotaUsed: 9,
      quotaMax: 20,
      remainingText: "Sisa 11 invitation",
      purchaseDate: "18 Jul 2026",
      tierTemplate: "Basic, Medium, Pro",
      addonText: "1 dibeli",
    },
    transactions: [
      { orderId: "ORD-0030", item: "Package Pro", date: "18 Jul 2026", nominal: "Rp 500.000", status: "Berhasil" },
    ],
    activities: [
      { title: "Login terakhir", time: "3 Nov 2026, 14.15" },
    ],
  },
];

const USER_STORAGE_KEY = "inviteu_admin_users_exact_v4";

export function getAdminUsers(): AdminUserItem[] {
  if (typeof window === "undefined") return INITIAL_USER_LIST;
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map((u) =>
          (u?.status as string) === "Menunggu verifikasi"
            ? { ...u, status: "Aktif" as UserStatus }
            : u
        );
      }
    }
  } catch (e) {
    console.error("Failed to read admin users:", e);
  }
  return INITIAL_USER_LIST;
}

export function saveAdminUsers(users: AdminUserItem[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(users));
    window.dispatchEvent(new Event("inviteu_admin_users_updated"));
  } catch (e) {
    console.error("Failed to save admin users:", e);
  }
}

export function getAdminUserById(id: string): AdminUserItem {
  const list = getAdminUsers();
  const found = list.find(
    (u) =>
      u.id.toLowerCase() === id.toLowerCase() ||
      u.name.toLowerCase().includes(id.toLowerCase()) ||
      u.fullName.toLowerCase().includes(id.toLowerCase())
  );
  return found || list[6]; // Fallback to Ben Undiksha / Ben Abednego
}

export function getAdminUserStatusByEmail(
  email?: string,
  role?: UserRole
): "active" | "inactive" {
  const cleanEmail = (email || "").trim().toLowerCase();
  if (!cleanEmail) return "active";
  const list = getAdminUsers();
  const matched = list.find((u) => {
    const emailMatch = u.email.toLowerCase() === cleanEmail;
    if (!emailMatch) return false;
    return role ? u.role === role : true;
  });
  if (!matched) return "active";
  return matched.status === "Nonaktif" ? "inactive" : "active";
}

export function toggleUserStatus(id: string, newStatus: UserStatus, reason?: string): void {
  const list = getAdminUsers();
  const idx = list.findIndex(
    (u) =>
      u.id.toLowerCase() === id.toLowerCase() ||
      u.name.toLowerCase().includes(id.toLowerCase()) ||
      u.fullName.toLowerCase().includes(id.toLowerCase())
  );
  if (idx >= 0) {
    list[idx] = {
      ...list[idx],
      status: newStatus,
      activities: [
        {
          title: `Akun ${newStatus === "Nonaktif" ? "dinonaktifkan" : "diaktifkan kembali"}${
            reason ? `: ${reason}` : ""
          }`,
          time: "Baru saja oleh Admin InviteU",
        },
        ...list[idx].activities,
      ],
    };
    saveAdminUsers(list);
  }
}

export function addNewAdminUser(newUser: AdminUserItem): void {
  const list = getAdminUsers();
  list.unshift(newUser);
  saveAdminUsers(list);
}

const MONTHS_SHORT_ID = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

function formatIndonesianDateShort(date: Date): string {
  return `${date.getDate()} ${MONTHS_SHORT_ID[date.getMonth()]} ${date.getFullYear()}`;
}

export function upsertRegisteredAdminUser(params: {
  name: string;
  email: string;
  role: "partner" | "admin" | "designer";
  phone?: string;
  businessName?: string;
  authProvider?: "google" | "password";
}): void {
  const list = getAdminUsers();
  const cleanEmail = params.email.trim().toLowerCase();
  const roleLabel: UserRole =
    params.role === "admin"
      ? "Admin"
      : params.role === "designer"
      ? "Designer"
      : "Partner";

  const existingIdx = list.findIndex(
    (u) => u.email.toLowerCase() === cleanEmail && u.role === roleLabel
  );

  if (existingIdx >= 0) {
    const existing = list[existingIdx];
    list[existingIdx] = {
      ...existing,
      lastActive: "Hari ini, Baru saja",
      activities: [
        {
          title:
            params.authProvider === "google"
              ? `Login menggunakan Google (${roleLabel})`
              : `Login akun (${roleLabel})`,
          time: "Baru saja",
        },
        ...existing.activities,
      ],
    };
    saveAdminUsers(list);
    return;
  }

  const displayName =
    params.name.trim() ||
    cleanEmail
      .split("@")[0]
      .replace(/[._-]+/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase());

  const initials = displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("") || "US";

  const avatarPalette: Record<UserRole, string> = {
    Admin: "bg-[#24140b]",
    Designer: "bg-[#e3963e]",
    Partner: "bg-[#c29665]",
  };

  const todayStr = formatIndonesianDateShort(new Date());
  const methodDesc =
    params.authProvider === "google"
      ? `Registrasi akun ${roleLabel} via Google`
      : `Registrasi akun ${roleLabel}`;

  const newEntry: AdminUserItem = {
    id: `${params.role}-${Date.now()}`,
    name: displayName,
    fullName: displayName,
    email: cleanEmail,
    role: roleLabel,
    package: "-",
    lastActive: "Hari ini, Baru saja",
    createdAt: todayStr,
    status: "Aktif",
    initials,
    avatarBg: avatarPalette[roleLabel],
    totalPaid: "Rp 0",
    businessProfile: {
      businessName:
        roleLabel === "Partner"
          ? params.businessName?.trim() || displayName
          : roleLabel === "Admin"
          ? "InviteU Internal"
          : "Tim Desain InviteU",
      personInCharge: displayName,
      email: cleanEmail,
      phone: params.phone?.trim() || "-",
      city: "-",
      registeredDate: todayStr,
    },
    activePackage:
      roleLabel === "Partner"
        ? {
            name: "-",
            price: "Rp 0",
            quotaUsed: 0,
            quotaMax: 0,
            remainingText: "Belum berlangganan",
            purchaseDate: "-",
            tierTemplate: "-",
            addonText: "-",
          }
        : {
            name: roleLabel === "Admin" ? "Admin Internal" : "Designer Internal",
            price: "Rp 0",
            quotaUsed: 0,
            quotaMax: 999,
            remainingText: roleLabel === "Admin" ? "Akses Penuh" : "Akses Katalog & Aset",
            purchaseDate: todayStr,
            tierTemplate: "Semua Tier",
            addonText: roleLabel === "Admin" ? "Semua Add-on" : "-",
          },
    transactions: [],
    activities: [{ title: methodDesc, time: "Baru saja" }],
  };

  list.unshift(newEntry);
  saveAdminUsers(list);
}
