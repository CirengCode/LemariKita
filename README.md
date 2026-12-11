# LemariKita — Platform Pengelolaan & Penyaluran Pakaian Layak Pakai (Prototype v0.1)

Prototipe aplikasi web berbasis **Next.js (App Router) + TypeScript + Tailwind CSS** yang dirancang sesuai **PRD LemariKita v0.1** dan **LemariKita Design System (Blue × Sage Green)** untuk pengujian **Blackbox Testing** dan **System Usability Scale (SUS)**.

## Fitur Utama (Sesuai PRD)

- **Publik (`/`):** Beranda penjelasan layanan, cara kerja 4 langkah, dan halaman **Transparansi Dampak Publik** tanpa login (data agregat).
- **Autentikasi (`/auth`, `/auth/daftar`):** Login 3 peran, registrasi Masyarakat & Organisasi (status awal *Menunggu verifikasi*), reset kata sandi via email + nomor telepon, dan pembatasan transaksi bagi akun ditangguhkan.
- **Masyarakat (`/masyarakat/*`):**
  - Katalog pakaian layak pakai (1 pcs = 1 stok, kontribusi tetap `Rp10.000`, filter lengkap, label *Sudah dipesan*, detail pakaian).
  - Donasi pakaian multi-baris, kriteria kelayakan + checkbox wajib, kode donasi unik, pengingat hari ke-5, kedaluwarsa otomatis hari ke-7, ajukan ulang, dan cetak **Bukti Donasi**.
  - Keranjang & checkout pembayaran simulasi (ambil langsung / kirim tabel ongkir statis, tambahan sukarela opsional, pengecekan stok atomik).
  - Riwayat pesanan, pembatalan sebelum diproses admin, dan cetak **Invoice Kontribusi**.
- **Organisasi Sosial (`/organisasi/*`):**
  - Dashboard status verifikasi, pengajuan aktif, banner blokir otomatis jika ada bukti penyaluran tertunda, respons penyesuaian jumlah (*Terima/Tolak*).
  - Form pengajuan bantuan 3 langkah dalam satuan lusin (1 lusin = 12 pcs) dengan indikator ketersediaan stok (*Cukup*, *Terbatas*, *Habis*) dan tombol *Ajukan Lagi Seperti Sebelumnya*.
  - Riwayat, timeline status, konfirmasi penerimaan (catatan selisih wajib jika beda), unggah/revisi bukti penyaluran, dan cetak **Berita Acara Serah Terima (BAST)**.
- **Admin (`/admin/*`):**
  - Dashboard metrik ringkas, pencarian cepat kode donasi, antrian tugas, dan audit log stok permanen.
  - Pemeriksaan donasi per item & pemecahan otomatis 1 pcs = 1 baris inventaris (`ITM-xxxx`).
  - Inventaris pusat, publikasi katalog, koreksi stok manual (*Rusak/Hilang* dengan alasan wajib), dan audit log tidak dapat diedit/dihapus.
  - Verifikasi pembayaran pesanan, input kurir & nomor resi manual, pembatalan pesanan.
  - Verifikasi organisasi, peninjauan/penyesuaian bantuan, alokasi stok + BAST, dan verifikasi bukti penyaluran.
  - Manajemen akun pengguna, laporan di layar (filter periode & kategori), dan pengaturan sistem (tabel ongkir statis, lokasi & jam Hub, batas waktu donasi, alasan penolakan baku).

## Menjalankan di Lokal

```bash
npm install
npm run dev
```

Buka `http://localhost:3000`.

## Akun Uji Prototype (SYS-3)

| Peran | Email | Kata Sandi | Status |
| --- | --- | --- | --- |
| Admin | `admin@lemarikita.id` | `admin123` | Aktif |
| Masyarakat | `rina.kusuma@mail.id` | `123456` | Aktif |
| Masyarakat | `budi@lemarikita.id` | `123456` | Aktif |
| Masyarakat | `siti@lemarikita.id` | `123456` | Ditangguhkan |
| Organisasi | `relawan@pedulinusantara.org` | `123456` | Terverifikasi |
| Organisasi | `aksi@tanggapbencana.id` | `123456` | Menunggu Verifikasi |
| Organisasi | `kontak@relawanharapan.org` | `123456` | Ditangguhkan |
