export interface RevenuePoint {
  date: string;
  tooltipLabel?: string;
  packageVal: number; // in thousands (rb), e.g., 2000 = Rp 2 jt
  addonVal: number; // in thousands (rb), e.g., 250 = Rp 250 rb
}

export interface RecentTransactionRow {
  id: string;
  partner: string;
  item: string;
  nominal: string;
  status: "Berhasil" | "Menunggu" | "Gagal";
}

export interface DashboardDataset {
  partnerAktif: number;
  partnerNonaktif: number;
  transaksiBerhasil: number;
  totalTransaksi: number;
  pendapatanTercatat: string;
  yMax: number; // in thousands (rb)
  yTicks: { value: number; label: string }[];
  defaultPointIndex: number;
  revenuePoints: RevenuePoint[];
  quotaPct: number;
  quotaUsed: number;
  quotaTotal: number;
  quotaPublished: number;
  quotaExpired: number;
  partnerCompareLabel: string;
  partnerPerPackage: {
    basicCount: number;
    basicPct: number;
    mediumCount: number;
    mediumPct: number;
    proCount: number;
    proPct: number;
  };
  statusTransaksi: {
    dibuat: number;
    berhasil: number;
    menunggu: number;
    gagal: number;
  };
  penjualanPackage: {
    total: number;
    basicCount: number;
    basicPct: number;
    mediumCount: number;
    mediumPct: number;
    proCount: number;
    proPct: number;
    addonCount: number;
  };
  sumberPendapatan: {
    totalLabel: string;
    basicPct: number;
    mediumPct: number;
    proPct: number;
    videoGreetingPct: number;
  };
  recentTransactions: RecentTransactionRow[];
}

export type FilterMode = "date" | "month" | "year";

export interface DateRangeSelection {
  mode: FilterMode;
  start: Date;
  end: Date;
}

export const MONTHS_SHORT = [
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

export const MONTHS_FULL = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

export const DEFAULT_RANGE: DateRangeSelection = {
  mode: "date",
  start: new Date(2026, 9, 13), // 13 Okt 2026
  end: new Date(2026, 10, 9), // 9 Nov 2026
};

export function formatRupiahShort(valInThousands: number): string {
  if (valInThousands >= 1000000) {
    const m = valInThousands / 1000000;
    const formatted = Number.isInteger(m)
      ? m.toString()
      : m.toFixed(1).replace(".", ",");
    return `Rp ${formatted} M`;
  }
  if (valInThousands >= 1000) {
    const jt = valInThousands / 1000;
    const formatted = Number.isInteger(jt)
      ? jt.toString()
      : jt.toFixed(1).replace(".", ",");
    return `Rp ${formatted} jt`;
  }
  return `Rp ${Math.round(valInThousands)} rb`;
}

export function formatDateShort(d: Date, includeYear = true): string {
  const day = d.getDate();
  const mon = MONTHS_SHORT[d.getMonth()];
  return includeYear ? `${day} ${mon} ${d.getFullYear()}` : `${day} ${mon}`;
}

export function formatSelectionLabel(sel: DateRangeSelection): string {
  const { mode, start, end } = sel;
  const sameYear = start.getFullYear() === end.getFullYear();
  const sameMonth = sameYear && start.getMonth() === end.getMonth();
  const sameDay = sameMonth && start.getDate() === end.getDate();

  if (mode === "year") {
    return sameYear
      ? `Tahun ${start.getFullYear()}`
      : `${start.getFullYear()} - ${end.getFullYear()}`;
  }

  if (mode === "month") {
    if (sameMonth) {
      return `${MONTHS_FULL[start.getMonth()]} ${start.getFullYear()}`;
    }
    if (sameYear) {
      return `${MONTHS_SHORT[start.getMonth()]} - ${MONTHS_SHORT[end.getMonth()]} ${start.getFullYear()}`;
    }
    return `${MONTHS_SHORT[start.getMonth()]} ${start.getFullYear()} - ${MONTHS_SHORT[end.getMonth()]} ${end.getFullYear()}`;
  }

  // mode === "date"
  if (sameDay) {
    return formatDateShort(start, true);
  }
  if (sameYear) {
    return `${formatDateShort(start, false)} - ${formatDateShort(end, true)}`;
  }
  return `${formatDateShort(start, true)} - ${formatDateShort(end, true)}`;
}

// Deterministic pseudo-random generator seeded by date range
function createSeededRng(seedStr: string) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h += 0x6d2b79f5;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function niceYMax(rawMax: number): number {
  if (rawMax <= 500) return 500;
  if (rawMax <= 1000) return 1000;
  if (rawMax <= 2000) return 2000;
  if (rawMax <= 4000) return 4000;
  if (rawMax <= 6000) return 6000;
  if (rawMax <= 10000) return 10000;
  if (rawMax <= 20000) return 20000;
  if (rawMax <= 40000) return 40000;
  if (rawMax <= 80000) return 80000;
  if (rawMax <= 160000) return 160000;
  return Math.ceil(rawMax / 50000) * 50000;
}

function formatTickValue(valInThousands: number): string {
  if (valInThousands === 0) return "0";
  if (valInThousands >= 1000000) {
    const m = valInThousands / 1000000;
    return `${Number.isInteger(m) ? m : m.toFixed(1).replace(".", ",")} M`;
  }
  if (valInThousands >= 1000) {
    const jt = valInThousands / 1000;
    return `${Number.isInteger(jt) ? jt : jt.toFixed(1).replace(".", ",")} jt`;
  }
  return `${Math.round(valInThousands)} rb`;
}

function buildYTicks(yMax: number): { value: number; label: string }[] {
  return [1, 0.75, 0.5, 0.25, 0].map((ratio) => {
    const val = Math.round(yMax * ratio);
    return { value: val, label: formatTickValue(val) };
  });
}

const PARTNER_NAMES = [
  "Internship Team",
  "Kumtura Digital Solutions",
  "Bali Web Agency",
  "Undiksha Team",
  "Lumina Photography",
  "Pikago Studio",
  "Medispro Event",
  "Elevenrent Studio",
  "Dewata Wedding Org",
  "Nusa Creative",
];

const ITEMS_POOL = [
  { item: "Package Pro", nominal: "Rp 500.000" },
  { item: "Package Medium", nominal: "Rp 250.000" },
  { item: "Package Basic", nominal: "Rp 150.000" },
  { item: "Video Greeting", nominal: "Rp 100.000" },
];

const DEFAULT_BASELINE_DATA: DashboardDataset = {
  partnerAktif: 20,
  partnerNonaktif: 5,
  transaksiBerhasil: 65,
  totalTransaksi: 70,
  pendapatanTercatat: "Rp 15 jt",
  yMax: 2000,
  yTicks: [
    { value: 2000, label: "2 jt" },
    { value: 1500, label: "1,5 jt" },
    { value: 1000, label: "1 jt" },
    { value: 500, label: "500 rb" },
    { value: 0, label: "0" },
  ],
  defaultPointIndex: 7,
  revenuePoints: [
    { date: "13 Okt", tooltipLabel: "13 Okt 2026", packageVal: 700, addonVal: 150 },
    { date: "16 Okt", tooltipLabel: "16 Okt 2026", packageVal: 1100, addonVal: 220 },
    { date: "19 Okt", tooltipLabel: "19 Okt 2026", packageVal: 950, addonVal: 160 },
    { date: "22 Okt", tooltipLabel: "22 Okt 2026", packageVal: 1300, addonVal: 210 },
    { date: "25 Okt", tooltipLabel: "25 Okt 2026", packageVal: 1120, addonVal: 180 },
    { date: "28 Okt", tooltipLabel: "28 Okt 2026", packageVal: 1680, addonVal: 250 },
    { date: "31 Okt", tooltipLabel: "31 Okt 2026", packageVal: 1420, addonVal: 220 },
    { date: "3 Nov", tooltipLabel: "3 Nov 2026", packageVal: 2000, addonVal: 260 },
    { date: "6 Nov", tooltipLabel: "6 Nov 2026", packageVal: 1650, addonVal: 230 },
    { date: "9 Nov", tooltipLabel: "9 Nov 2026", packageVal: 1450, addonVal: 210 },
  ],
  quotaPct: 75,
  quotaUsed: 155,
  quotaTotal: 215,
  quotaPublished: 155,
  quotaExpired: 60,
  partnerCompareLabel: "vs bulan lalu",
  partnerPerPackage: {
    basicCount: 15,
    basicPct: 45,
    mediumCount: 10,
    mediumPct: 35,
    proCount: 5,
    proPct: 25,
  },
  statusTransaksi: {
    dibuat: 70,
    berhasil: 65,
    menunggu: 4,
    gagal: 2,
  },
  penjualanPackage: {
    total: 50,
    basicCount: 5,
    basicPct: 45,
    mediumCount: 15,
    mediumPct: 30,
    proCount: 10,
    proPct: 25,
    addonCount: 15,
  },
  sumberPendapatan: {
    totalLabel: "Rp 15 jt",
    basicPct: 25,
    mediumPct: 25,
    proPct: 40,
    videoGreetingPct: 15,
  },
  recentTransactions: [
    { id: "ORD-0053", partner: "Internship Team", item: "Package Pro", nominal: "Rp 500.000", status: "Menunggu" },
    { id: "ORD-0052", partner: "Kumtura Digital Solutions", item: "Package Pro", nominal: "Rp 500.000", status: "Berhasil" },
    { id: "ORD-0051", partner: "Bali Web Agency", item: "Video Greeting", nominal: "Rp 100.000", status: "Berhasil" },
    { id: "ORD-0050", partner: "Undiksha Team", item: "Package Basic", nominal: "Rp 150.000", status: "Menunggu" },
  ],
};

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function generateDashboardDataForRange(
  selection: DateRangeSelection
): DashboardDataset {
  // Keep exact classic numbers for initial default 13 Okt 2026 - 9 Nov 2026
  if (
    selection.mode === "date" &&
    isSameDay(selection.start, DEFAULT_RANGE.start) &&
    isSameDay(selection.end, DEFAULT_RANGE.end)
  ) {
    return DEFAULT_BASELINE_DATA;
  }

  const startMs = new Date(
    selection.start.getFullYear(),
    selection.start.getMonth(),
    selection.start.getDate()
  ).getTime();
  const endMs = new Date(
    selection.end.getFullYear(),
    selection.end.getMonth(),
    selection.end.getDate()
  ).getTime();

  const minMs = Math.min(startMs, endMs);
  const maxMs = Math.max(startMs, endMs);
  const startDate = new Date(minMs);
  const endDate = new Date(maxMs);

  const daySpan = Math.max(1, Math.round((maxMs - minMs) / 86400000) + 1);
  const seedKey = `${selection.mode}|${startDate.toISOString().slice(0, 10)}|${endDate.toISOString().slice(0, 10)}`;
  const rand = createSeededRng(seedKey);

  // Build X-axis points adaptively according to range span & mode
  const revenuePoints: RevenuePoint[] = [];

  if (daySpan === 1) {
    // Single date -> 8 time slots across the day
    const hours = ["08:00", "10:00", "12:00", "14:00", "16:00", "18:00", "20:00", "22:00"];
    const dateLabel = formatDateShort(startDate, true);
    hours.forEach((hr) => {
      const pkg = Math.round((150 + rand() * 500) / 50) * 50;
      const addon = Math.round((50 + rand() * 150) / 50) * 50;
      revenuePoints.push({
        date: hr,
        tooltipLabel: `${dateLabel}, ${hr}`,
        packageVal: pkg,
        addonVal: addon,
      });
    });
  } else if (daySpan <= 12) {
    // Every single day in range
    const crossYear = startDate.getFullYear() !== endDate.getFullYear();
    for (let i = 0; i < daySpan; i++) {
      const d = new Date(minMs + i * 86400000);
      const pkg = Math.round((350 + rand() * 950) / 50) * 50;
      const addon = Math.round((80 + rand() * 220) / 20) * 20;
      revenuePoints.push({
        date: crossYear
          ? `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]} '${String(d.getFullYear()).slice(2)}`
          : `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}`,
        tooltipLabel: formatDateShort(d, true),
        packageVal: pkg,
        addonVal: addon,
      });
    }
  } else if (daySpan <= 62 && selection.mode !== "year") {
    // 13 - 62 days (e.g. 1 month or ~2 months): sample 9-10 evenly spaced dates
    const count = 10;
    const crossYear = startDate.getFullYear() !== endDate.getFullYear();
    const scalePerPoint = Math.max(1, daySpan / count);
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      const d = new Date(minMs + Math.round(t * (daySpan - 1)) * 86400000);
      const pkg = Math.round(((400 + rand() * 1100) * Math.sqrt(scalePerPoint)) / 50) * 50;
      const addon = Math.round(((90 + rand() * 210) * Math.sqrt(scalePerPoint)) / 20) * 20;
      revenuePoints.push({
        date: crossYear
          ? `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]} '${String(d.getFullYear()).slice(2)}`
          : `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}`,
        tooltipLabel: formatDateShort(d, true),
        packageVal: pkg,
        addonVal: addon,
      });
    }
  } else {
    // Multi-month or multi-year range
    const totalMonths =
      (endDate.getFullYear() - startDate.getFullYear()) * 12 +
      (endDate.getMonth() - startDate.getMonth()) +
      1;

    if (totalMonths <= 12) {
      // Every month in range
      const crossYear = startDate.getFullYear() !== endDate.getFullYear();
      for (let i = 0; i < totalMonths; i++) {
        const d = new Date(startDate.getFullYear(), startDate.getMonth() + i, 1);
        const yrShort = String(d.getFullYear()).slice(2);
        const label = crossYear
          ? `${MONTHS_SHORT[d.getMonth()]} '${yrShort}`
          : MONTHS_SHORT[d.getMonth()];
        const pkg = Math.round((5500 + rand() * 12500) / 100) * 100;
        const addon = Math.round((1000 + rand() * 2800) / 100) * 100;
        revenuePoints.push({
          date: label,
          tooltipLabel: `${MONTHS_FULL[d.getMonth()]} ${d.getFullYear()}`,
          packageVal: pkg,
          addonVal: addon,
        });
      }
    } else if (totalMonths <= 36) {
      // 13 - 36 months: sample ~10 evenly spaced months
      const count = 10;
      for (let i = 0; i < count; i++) {
        const mOffset = Math.round((i / (count - 1)) * (totalMonths - 1));
        const d = new Date(startDate.getFullYear(), startDate.getMonth() + mOffset, 1);
        const yrShort = String(d.getFullYear()).slice(2);
        const pkg = Math.round((8000 + rand() * 16000) / 200) * 200;
        const addon = Math.round((1600 + rand() * 3400) / 100) * 100;
        revenuePoints.push({
          date: `${MONTHS_SHORT[d.getMonth()]} '${yrShort}`,
          tooltipLabel: `${MONTHS_FULL[d.getMonth()]} ${d.getFullYear()}`,
          packageVal: pkg,
          addonVal: addon,
        });
      }
    } else {
      // > 3 years: yearly points (or up to 10 sampled years)
      const startY = startDate.getFullYear();
      const endY = endDate.getFullYear();
      const totalYears = Math.max(2, endY - startY + 1);
      const count = Math.min(totalYears, 10);
      for (let i = 0; i < count; i++) {
        const y = startY + Math.round((i / (count - 1)) * (endY - startY));
        const pkg = Math.round((65000 + rand() * 115000) / 1000) * 1000;
        const addon = Math.round((12000 + rand() * 24000) / 500) * 500;
        revenuePoints.push({
          date: String(y),
          tooltipLabel: `Tahun ${y}`,
          packageVal: pkg,
          addonVal: addon,
        });
      }
    }
  }

  // Find peak point as default focused node
  let peakIdx = 0;
  let peakVal = -1;
  revenuePoints.forEach((pt, idx) => {
    if (pt.packageVal > peakVal) {
      peakVal = pt.packageVal;
      peakIdx = idx;
    }
  });

  const yMax = niceYMax(peakVal * 1.12);
  const yTicks = buildYTicks(yMax);

  // Sum total revenue for period
  const totalRevenueThousands = revenuePoints.reduce(
    (acc, pt) => acc + pt.packageVal + pt.addonVal,
    0
  );
  const pendapatanTercatat = formatRupiahShort(totalRevenueThousands);

  // Scale KPIs smoothly with range duration
  const scaleFactor = Math.max(0.15, Math.min(35, daySpan / 30));
  const totalTransaksi = Math.max(4, Math.round((55 + rand() * 30) * scaleFactor));
  const gagal = Math.max(1, Math.round(totalTransaksi * (0.02 + rand() * 0.025)));
  const menunggu = Math.max(1, Math.round(totalTransaksi * (0.04 + rand() * 0.04)));
  const transaksiBerhasil = Math.max(1, totalTransaksi - gagal - menunggu);

  const partnerAktif = Math.max(
    8,
    Math.round(16 + Math.log2(daySpan + 1) * 3.5 + rand() * 5)
  );
  const partnerNonaktif = Math.max(2, Math.round(3 + rand() * 4));

  const quotaPct = Math.min(94, Math.max(52, Math.round(62 + rand() * 28)));
  const quotaTotal = Math.max(60, Math.round(160 * Math.pow(scaleFactor, 0.65) + rand() * 40));
  const quotaPublished = Math.round((quotaPct / 100) * quotaTotal);
  const quotaExpired = Math.max(5, quotaTotal - quotaPublished);

  // Partner per package distribution
  const pBasicPct = Math.round(36 + rand() * 14);
  const pMediumPct = Math.round(28 + rand() * 10);
  const pProPct = Math.max(12, 100 - pBasicPct - pMediumPct);
  const pBasicCount = Math.max(1, Math.round((pBasicPct / 100) * partnerAktif));
  const pMediumCount = Math.max(1, Math.round((pMediumPct / 100) * partnerAktif));
  const pProCount = Math.max(1, partnerAktif - pBasicCount - pMediumCount);

  // Package sales donut
  const totalPkgSold = Math.max(3, Math.round(transaksiBerhasil * 0.78));
  const sBasicPct = Math.round(32 + rand() * 14);
  const sMediumPct = Math.round(28 + rand() * 10);
  const sProPct = Math.max(15, 100 - sBasicPct - sMediumPct);
  const sBasicCount = Math.max(1, Math.round((sBasicPct / 100) * totalPkgSold));
  const sMediumCount = Math.max(1, Math.round((sMediumPct / 100) * totalPkgSold));
  const sProCount = Math.max(1, totalPkgSold - sBasicCount - sMediumCount);
  const addonCount = Math.max(1, Math.round(transaksiBerhasil * 0.22));

  // Revenue source breakdown (sums to 100%)
  const rBasic = Math.round(18 + rand() * 8);
  const rMedium = Math.round(23 + rand() * 7);
  const rVideo = Math.round(10 + rand() * 7);
  const rPro = Math.max(25, 100 - rBasic - rMedium - rVideo);

  // 4 Recent transactions seeded for the chosen range
  const baseOrd = 50 + Math.floor(rand() * 400);
  const recentTransactions: RecentTransactionRow[] = [0, 1, 2, 3].map((i) => {
    const pName = PARTNER_NAMES[Math.floor(rand() * PARTNER_NAMES.length)];
    const chosenItem = ITEMS_POOL[Math.floor(rand() * ITEMS_POOL.length)];
    const rStat = rand();
    const status: "Berhasil" | "Menunggu" | "Gagal" =
      rStat < 0.65 ? "Berhasil" : rStat < 0.9 ? "Menunggu" : "Gagal";
    return {
      id: `ORD-${String(baseOrd - i).padStart(4, "0")}`,
      partner: pName,
      item: chosenItem.item,
      nominal: chosenItem.nominal,
      status,
    };
  });

  const partnerCompareLabel =
    selection.mode === "year"
      ? "periode tahun terpilih"
      : selection.mode === "month"
      ? "periode bulan terpilih"
      : "periode tanggal terpilih";

  return {
    partnerAktif,
    partnerNonaktif,
    transaksiBerhasil,
    totalTransaksi,
    pendapatanTercatat,
    yMax,
    yTicks,
    defaultPointIndex: peakIdx,
    revenuePoints,
    quotaPct,
    quotaUsed: quotaPublished,
    quotaTotal,
    quotaPublished,
    quotaExpired,
    partnerCompareLabel,
    partnerPerPackage: {
      basicCount: pBasicCount,
      basicPct: pBasicPct,
      mediumCount: pMediumCount,
      mediumPct: pMediumPct,
      proCount: pProCount,
      proPct: pProPct,
    },
    statusTransaksi: {
      dibuat: totalTransaksi,
      berhasil: transaksiBerhasil,
      menunggu,
      gagal,
    },
    penjualanPackage: {
      total: totalPkgSold,
      basicCount: sBasicCount,
      basicPct: sBasicPct,
      mediumCount: sMediumCount,
      mediumPct: sMediumPct,
      proCount: sProCount,
      proPct: sProPct,
      addonCount,
    },
    sumberPendapatan: {
      totalLabel: pendapatanTercatat,
      basicPct: rBasic,
      mediumPct: rMedium,
      proPct: rPro,
      videoGreetingPct: rVideo,
    },
    recentTransactions,
  };
}
