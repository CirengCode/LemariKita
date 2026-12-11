import { ClothingCategory } from "./types";

export const HERO_BANNER_IMAGE = "/images/landing/hero-banner.jpg";
export const ABOUT_SORTING_IMAGE = "/images/landing/about-sorting.jpg";
export const DEFAULT_EVIDENCE_IMAGE =
  "/images/dokumentasi/penyaluran-karang-asam.jpg";

const CATEGORY_PHOTOS: Record<ClothingCategory, string[]> = {
  "Atasan & Kemeja": [
    "/images/katalog/kemeja-flanel-biru-sage.jpg",
    "/images/katalog/kemeja-linen-putih.jpg",
  ],
  Kaos: [
    "/images/katalog/kaos-sage.jpg",
    "/images/katalog/polo-biru-muda.jpg",
    "/images/katalog/kaos-abu-muda.jpg",
    "/images/katalog/kaos-garis-panjang.jpg",
  ],
  Bawahan: [
    "/images/katalog/celana-chino-khaki.jpg",
    "/images/katalog/rok-midi-krem.jpg",
    "/images/katalog/celana-jeans-biru.jpg",
  ],
  "Jaket & Luaran": [
    "/images/katalog/jaket-denim-biru.jpg",
    "/images/katalog/sweater-rajut-navy.jpg",
    "/images/katalog/jaket-parka.jpg",
  ],
  "Pakaian Anak": [
    "/images/katalog/kaos-sage.jpg",
    "/images/katalog/kaos-garis-panjang.jpg",
    "/images/katalog/jaket-parka.jpg",
  ],
  "Gamis & Terusan": [
    "/images/katalog/gamis-motif-daun.jpg",
    "/images/katalog/kemeja-linen-putih.jpg",
  ],
};

function hashTitle(text: string): number {
  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
  }
  return hash;
}

export function getClothingImageUrl(
  category: ClothingCategory,
  title?: string
): string {
  const lower = (title || "").toLowerCase();

  // Pencocokan spesifik berdasarkan nama pakaian
  if (lower.includes("flanel")) {
    return "/images/katalog/kemeja-flanel-biru-sage.jpg";
  }
  if (
    lower.includes("linen putih") ||
    lower.includes("putih tulang") ||
    lower.includes("blus") ||
    lower.includes("koko")
  ) {
    return "/images/katalog/kemeja-linen-putih.jpg";
  }
  if (lower.includes("denim")) {
    return "/images/katalog/jaket-denim-biru.jpg";
  }
  if (
    lower.includes("sweater") ||
    lower.includes("rajut") ||
    lower.includes("cardigan") ||
    lower.includes("hoodie")
  ) {
    return "/images/katalog/sweater-rajut-navy.jpg";
  }
  if (
    lower.includes("parka") ||
    lower.includes("parasut") ||
    lower.includes("polar") ||
    lower.includes("hujan") ||
    lower.includes("jaket")
  ) {
    return "/images/katalog/jaket-parka.jpg";
  }
  if (lower.includes("polo")) {
    return "/images/katalog/polo-biru-muda.jpg";
  }
  if (lower.includes("garis")) {
    return "/images/katalog/kaos-garis-panjang.jpg";
  }
  if (category === "Kaos" && lower.includes("abu")) {
    return "/images/katalog/kaos-abu-muda.jpg";
  }
  if (category === "Kaos" && (lower.includes("sage") || lower.includes("combed"))) {
    return "/images/katalog/kaos-sage.jpg";
  }
  if (lower.includes("chino") || lower.includes("khaki")) {
    return "/images/katalog/celana-chino-khaki.jpg";
  }
  if (lower.includes("rok") || lower.includes("kulot")) {
    return "/images/katalog/rok-midi-krem.jpg";
  }
  if (lower.includes("jeans") || lower.includes("celana")) {
    return "/images/katalog/celana-jeans-biru.jpg";
  }
  if (lower.includes("gamis") || lower.includes("tunik")) {
    return "/images/katalog/gamis-motif-daun.jpg";
  }

  // Fallback deterministik sesuai kategori
  const pool = CATEGORY_PHOTOS[category] ?? CATEGORY_PHOTOS["Atasan & Kemeja"];
  return pool[hashTitle(title || category) % pool.length];
}

export function getClothingSvgDataUri(
  category: ClothingCategory,
  title?: string
): string {
  return getClothingImageUrl(category, title);
}

export function getEvidenceSvgDataUri(_title?: string, _subtitle?: string): string {
  return DEFAULT_EVIDENCE_IMAGE;
}

export function getHeroBannerSvgDataUri(): string {
  return HERO_BANNER_IMAGE;
}
