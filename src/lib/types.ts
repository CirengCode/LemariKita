export type UserRole = "masyarakat" | "organisasi" | "admin";
export type AccountStatus = "aktif" | "ditangguhkan";

export interface User {
  id: string;
  nama: string;
  email: string;
  nomor_telepon: string;
  kata_sandi: string;
  role: UserRole;
  status_akun: AccountStatus;
  alamat?: string;
  kota?: string;
  kode_pos?: string;
  jenis_kelamin?: "Laki-laki" | "Perempuan" | "";
  tanggal_lahir?: string;
  foto_profil?: string;
  alasan_penangguhan?: string;
}

export type VerificationStatus =
  | "menunggu_verifikasi"
  | "terverifikasi"
  | "ditolak"
  | "ditangguhkan";

export interface Organization {
  id: string;
  user_id: string;
  nama_organisasi: string;
  alamat: string;
  kontak_resmi: string;
  penanggung_jawab: string;
  email: string;
  deskripsi: string;
  status_verifikasi: VerificationStatus;
  alasan_penolakan?: string;
}

export interface OrganizationDocument {
  id: string;
  organization_id: string;
  jenis_dokumen: string;
  file_dokumen: string;
}

export type DonationStatus =
  | "menunggu_penyerahan"
  | "sedang_diperiksa"
  | "diterima"
  | "diterima_sebagian"
  | "ditolak"
  | "kedaluwarsa";

export interface ClothingDonation {
  id: string;
  kode_donasi: string;
  user_id: string;
  tanggal_donasi: string;
  batas_penyerahan: string;
  status: DonationStatus;
  catatan: string;
  diperiksa_oleh?: string;
  tanggal_pemeriksaan?: string;
}

export type ClothingCondition = "Sangat baik" | "Baik" | "Cukup layak";

export type ClothingCategory =
  | "Atasan & Kemeja"
  | "Kaos"
  | "Bawahan"
  | "Jaket & Luaran"
  | "Pakaian Anak"
  | "Gamis & Terusan";

export interface DonationItem {
  id: string;
  donation_id: string;
  kategori: ClothingCategory;
  ukuran: string;
  jumlah_diajukan: number;
  kondisi_donatur: ClothingCondition;
  foto: string;
  catatan_item?: string;
  jumlah_diterima?: number;
  label_kondisi_admin?: ClothingCondition;
  hasil_pemeriksaan?: "diterima" | "diterima_sebagian" | "ditolak";
  alasan_penolakan?: string;
  catatan_admin?: string;
}

export type StockStatus =
  | "tersedia"
  | "dipesan"
  | "dialokasikan"
  | "dikeluarkan";

/**
 * Inventaris per pcs: 1 baris = 1 pcs = 1 stok (PRD INV-2)
 */
export interface ClothingItem {
  id: string;
  donation_id: string;
  donation_item_id?: string;
  nama: string;
  kategori: ClothingCategory;
  ukuran: string;
  label_kondisi: ClothingCondition;
  foto: string;
  status_stok: StockStatus;
  tanggal_terima: string;
  tampil_di_katalog: boolean;
  nonaktif?: boolean;
  catatan?: string;
}

export type StockMovementType =
  | "masuk"
  | "dipesan"
  | "dibatalkan"
  | "dialokasikan"
  | "dikeluarkan"
  | "koreksi_rusak"
  | "koreksi_hilang";

export interface StockMovement {
  id: string;
  clothing_item_id: string;
  admin_id: string;
  admin_nama: string;
  jenis_perubahan: StockMovementType;
  status_sebelum: StockStatus | "-";
  status_sesudah: StockStatus;
  alasan: string;
  referensi: string;
  waktu: string;
}

export type DeliveryMethod = "ambil_langsung" | "kirim";

export type OrderStatus =
  | "menunggu_konfirmasi"
  | "diproses"
  | "siap_diambil"
  | "dikirim"
  | "selesai"
  | "dibatalkan";

export interface Order {
  id: string;
  nomor_invoice: string;
  user_id: string;
  tanggal: string;
  metode_penerimaan: DeliveryMethod;
  alamat_tujuan?: string;
  zona_ongkir_id?: string;
  total_kontribusi: number;
  tambahan_sukarela: number;
  ongkir: number;
  total_bayar: number;
  status: OrderStatus;
  alasan_batal?: string;
  dikonfirmasi_oleh?: string;
}

export interface OrderDetail {
  id: string;
  order_id: string;
  clothing_item_id: string;
  kontribusi: number;
}

export interface Payment {
  id: string;
  order_id?: string;
  request_id?: string;
  nominal_kontribusi: number;
  tambahan_sukarela: number;
  ongkir: number;
  total_dibayar: number;
  bukti_bayar?: string;
  status_konfirmasi: "menunggu_verifikasi" | "terverifikasi" | "ditolak";
  alasan_penolakan?: string;
}

export interface Shipment {
  id: string;
  order_id?: string;
  request_id?: string;
  alamat: string;
  zona: string;
  ongkir: number;
  kurir?: string;
  nomor_resi?: string;
  status: "menunggu_pengiriman" | "dikirim" | "diterima";
}

export type AssistanceStatus =
  | "menunggu_pemeriksaan"
  | "sedang_ditinjau"
  | "disetujui"
  | "disetujui_dengan_penyesuaian"
  | "ditolak"
  | "dibatalkan_organisasi"
  | "menunggu_penyerahan"
  | "telah_diserahkan"
  | "menunggu_bukti_penyaluran"
  | "perlu_perbaikan"
  | "selesai";

export interface AssistanceRequest {
  id: string;
  organization_id: string;
  tanggal: string;
  jenis_musibah: string;
  lokasi: string;
  tanggal_kejadian: string;
  jumlah_korban: number;
  alasan: string;
  dokumentasi: string;
  metode_penerimaan: DeliveryMethod;
  alamat_pengiriman?: string;
  zona_ongkir_id?: string;
  ongkir: number;
  status: AssistanceStatus;
  alasan_admin?: string;
  berita_acara_nomor?: string;
  tanggal_diserahkan?: string;
  kurir?: string;
  nomor_resi?: string;
}

export interface AssistanceDetail {
  id: string;
  request_id: string;
  kategori: ClothingCategory;
  ukuran: string;
  jumlah_diminta_lusin: number;
  jumlah_diminta_pcs: number;
  jumlah_disetujui_pcs?: number;
  allocated_item_ids?: string[];
}

export interface Distribution {
  id: string;
  request_id: string;
  tanggal_penyerahan: string;
  jumlah_dialokasikan: number;
  jumlah_diterima: number;
  penerima: string;
  catatan_selisih?: string;
  dokumentasi?: string;
  berita_acara: string;
}

export interface DistributionEvidence {
  id: string;
  distribution_id: string;
  request_id: string;
  foto_kegiatan: string;
  tanggal: string;
  lokasi: string;
  jumlah_disalurkan: number;
  laporan: string;
  status_verifikasi: "menunggu_verifikasi" | "diterima" | "perlu_perbaikan";
  catatan_admin?: string;
}

export interface ShippingRate {
  id: string;
  zona: string;
  rentang_berat: string;
  tarif: number;
}

export interface SystemSettings {
  lokasi_hub: string;
  jam_operasional: string;
  batas_penyerahan_hari: number;
  hari_pengingat: number;
  kriteria_diterima: string[];
  kriteria_ditolak: string[];
  alasan_penolakan_baku: string[];
}

export interface CartItem {
  clothing_item_id: string;
  kontribusi?: number;
  added_at: string;
}

export interface LemariKitaState {
  currentUserId: string | null;
  users: User[];
  organizations: Organization[];
  organization_documents: OrganizationDocument[];
  clothing_donations: ClothingDonation[];
  donation_items: DonationItem[];
  clothing_items: ClothingItem[];
  stock_movements: StockMovement[];
  orders: Order[];
  order_details: OrderDetail[];
  payments: Payment[];
  shipments: Shipment[];
  assistance_requests: AssistanceRequest[];
  assistance_details: AssistanceDetail[];
  distributions: Distribution[];
  distribution_evidences: DistributionEvidence[];
  shipping_rates: ShippingRate[];
  settings: SystemSettings;
  cart: CartItem[];
}
