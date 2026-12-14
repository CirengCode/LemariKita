import { ClothingCategory, ClothingCondition, ShippingRate } from "./types";

export const CONTRIBUTION_PER_PCS = 10000;
export const PCS_PER_DOZEN = 12;
export const SIMULATED_DAY_OFFSET_KEY = "lemarikita_sim_day_offset";

export function getSimulatedDayOffset(): number {
  if (typeof window === "undefined") return 0;
  try {
    const raw = sessionStorage.getItem(SIMULATED_DAY_OFFSET_KEY);
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? Math.trunc(parsed) : 0;
  } catch {
    return 0;
  }
}

export function getEffectiveTodayIso(offsetDays?: number): string {
  const offset = offsetDays ?? getSimulatedDayOffset();
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toISOString().slice(0, 10);
}
export const MAX_UPLOAD_BYTES = 2 * 1024 * 1024; // 2 MB (SYS-1)
export const ALLOWED_UPLOAD_TYPES = [
  "image/jpeg",
  "image/png",
  "application/pdf",
];

export const CLOTHING_CATEGORIES: ClothingCategory[] = [
  "Atasan & Kemeja",
  "Kaos",
  "Bawahan",
  "Jaket & Luaran",
  "Pakaian Anak",
  "Gamis & Terusan",
];

export const CLOTHING_SIZES = ["S", "M", "L", "XL", "All Size", "Anak"];

export const CLOTHING_CONDITIONS: ClothingCondition[] = [
  "Sangat baik",
  "Baik",
  "Cukup layak",
];

/**
 * Format Rupiah sesuai Design System: Rp10.000 (tanpa spasi setelah Rp, pemisah ribuan titik)
 */
export function formatRupiah(amount: number): string {
  const formatted = new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
  return `Rp${formatted}`;
}

export function formatDate(dateStr: string): string {
  try {
    return new Date(dateStr).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
}

export function formatDateTime(dateStr: string): string {
  try {
    return new Date(dateStr).toLocaleString("id-ID", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return dateStr;
  }
}

export function addDaysIso(isoDate: string, days: number): string {
  const d = new Date(isoDate);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export function daysBetween(fromIso: string, toIso: string): number {
  const a = new Date(fromIso).setHours(0, 0, 0, 0);
  const b = new Date(toIso).setHours(0, 0, 0, 0);
  return Math.floor((b - a) / (1000 * 60 * 60 * 24));
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return "LK";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export function validateUploadFile(
  file: File,
  allowPdf = true
): { ok: boolean; error?: string } {
  const allowed = allowPdf
    ? ALLOWED_UPLOAD_TYPES
    : ["image/jpeg", "image/png"];
  if (!allowed.includes(file.type)) {
    return {
      ok: false,
      error: allowPdf
        ? "Format berkas harus JPG, PNG, atau PDF."
        : "Format foto harus JPG atau PNG.",
    };
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return {
      ok: false,
      error: "Ukuran berkas melebihi batas maksimal 2 MB.",
    };
  }
  return { ok: true };
}

/**
 * Deteksi otomatis zona ongkos kirim berdasarkan teks alamat pengiriman.
 */
export function detectShippingRateByAddress(
  address: string,
  rates: ShippingRate[]
): { rate: ShippingRate | null; matched: boolean } {
  if (rates.length === 0) return { rate: null, matched: false };

  const normalized = address.trim().toLowerCase();
  const findZoneA = () =>
    rates.find((r) => r.id === "ZONA-A") ??
    rates.find((r) => r.zona.toLowerCase().includes("samarinda")) ??
    rates[0];
  const findZoneB = () =>
    rates.find((r) => r.id === "ZONA-B") ??
    rates.find((r) =>
      /balikpapan|kukar|bontang/.test(r.zona.toLowerCase())
    ) ??
    rates[Math.min(1, rates.length - 1)];
  const findZoneC = () =>
    rates.find((r) => r.id === "ZONA-C") ??
    rates.find((r) => r.zona.toLowerCase().includes("lainnya")) ??
    rates[rates.length - 1];

  if (!normalized) {
    return { rate: findZoneA(), matched: false };
  }

  // 1. Cek nama kota/kabupaten eksplisit terlebih dahulu
  if (/\bsamarinda\b/.test(normalized)) {
    return { rate: findZoneA(), matched: true };
  }
  if (
    /\b(balikpapan|bontang|kutai\s+kartanegara|kukar|tenggarong)\b/.test(
      normalized
    )
  ) {
    return { rate: findZoneB(), matched: true };
  }
  if (
    /\b(berau|tanjung\s+redeb|kutai\s+timur|kutim|sangatta|kutai\s+barat|kubar|sendawar|paser|tanah\s+grogot|penajam|ppu|mahakam\s+ulu|mahulu|ujoh\s+bilang|sepaku|ikn|nusantara)\b/.test(
      normalized
    )
  ) {
    return { rate: findZoneC(), matched: true };
  }

  // 2. Cek kecamatan/kelurahan/kode pos khas wilayah
  if (
    /\b(loa\s+janan\s+ilir|sungai\s+kunjang|sungai\s+pinang|palaran|sambutan|air\s+putih|air\s+hitam|temindung|sempaja|karang\s+asam|gunung\s+kelua|sidodadi|bugis)\b/.test(
      normalized
    ) ||
    /\b75(1\d{2}|2[0-5]\d)\b/.test(normalized)
  ) {
    return { rate: findZoneA(), matched: true };
  }
  if (
    /\b(loa\s+janan|loa\s+kulu|samboja|sanga-?sanga|muara\s+badak|marangkayu|sebulu|kota\s+bangun|anggana|klandasan|sepinggan|kariangau|loktuan|damai)\b/.test(
      normalized
    ) ||
    /\b(761\d{2}|753\d{2}|755\d{2})\b/.test(normalized)
  ) {
    return { rate: findZoneB(), matched: true };
  }

  // 3. Cek kecocokan zona kustom yang ditambahkan admin (di luar A/B/C)
  const customMatch = rates.find((r) => {
    if (["ZONA-A", "ZONA-B", "ZONA-C"].includes(r.id)) return false;
    const tokens = r.zona
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((t) => t.length >= 4 && !["zona", "wilayah", "kota", "lainnya", "dalam"].includes(t));
    return tokens.some((token) => normalized.includes(token));
  });
  if (customMatch) {
    return { rate: customMatch, matched: true };
  }

  if (
    /\b(kalimantan\s+timur|kaltim)\b/.test(normalized) ||
    /\b(756\d{2}|757\d{2}|762\d{2}|77\d{3})\b/.test(normalized)
  ) {
    return { rate: findZoneC(), matched: true };
  }

  // Fallback jika nama kota/kabupaten belum disebutkan
  return { rate: findZoneC(), matched: false };
}
