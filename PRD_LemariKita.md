# PRODUCT REQUIREMENTS DOCUMENT (PRD)

## LemariKita

**STATUS: DRAFT SEMENTARA**

| | |
| --- | --- |
| **Nama Produk** | LemariKita — Platform Pengelolaan dan Penyaluran Pakaian Layak Pakai |
| **Versi Dokumen** | v0.1 (Draft Sementara) |
| **Disusun oleh** | [Nama pengembang belum diisi] (Pengembang) |
| **Untuk** | [Nama klien/pemangku kepentingan belum diisi] (Klien) |
| **Tanggal** | 4 Desember 2026 |
| **Dokumen Terkait** | Konsep dan Rancangan Fitur Sistem LemariKita (dokumen konsep awal) |

---

# 1. Ringkasan Produk (Overview)

Pakaian layak pakai yang berasal dari donasi masyarakat berpotensi tidak termanfaatkan secara optimal dan berakhir menjadi limbah tekstil, sementara di sisi lain terdapat masyarakat yang membutuhkan pakaian dengan biaya terjangkau serta komunitas atau organisasi sosial yang membutuhkan pakaian untuk membantu korban bencana atau musibah. Tanpa pengelolaan yang terpadu mulai dari pengumpulan, pemeriksaan kondisi, pencatatan stok, hingga penyaluran, transparansi pengelolaan donasi sulit dijaga.

LemariKita adalah platform web yang mengintegrasikan seluruh siklus tersebut dalam satu sistem. Pakaian yang didonasikan diperiksa secara fisik oleh admin, dicatat ke satu inventaris pusat, lalu dimanfaatkan melalui dua jalur: (1) masyarakat umum memperoleh pakaian dari katalog dengan memberikan kontribusi uang minimal Rp10.000 per pakaian, dan (2) organisasi sosial terverifikasi mengajukan bantuan pakaian secara gratis untuk disalurkan kepada masyarakat terdampak. Sistem memiliki tiga panel berdasarkan peran (Masyarakat Umum, Organisasi Sosial, dan Admin) dengan tujuan besar meningkatkan masa manfaat pakaian, memperluas akses pakaian layak pakai, dan memastikan penyaluran dapat dipertanggungjawabkan. Pada tahap ini sistem dikembangkan sebagai prototipe untuk kebutuhan pengembangan sistem dan penelitian.

# 2. Tujuan & Sasaran (Goals)

- Memfasilitasi masyarakat menyumbangkan pakaian yang masih layak digunakan melalui proses donasi yang tercatat.
- Memperpanjang masa manfaat pakaian dan mendukung pengurangan limbah tekstil melalui penggunaan kembali.
- Memudahkan masyarakat memperoleh pakaian layak pakai dengan kontribusi yang terjangkau.
- Memfasilitasi organisasi sosial terverifikasi dalam mengajukan bantuan pakaian sesuai kebutuhan penyaluran.
- Memusatkan pengelolaan stok pada satu inventaris sehingga stok yang sama tidak dipesan sekaligus dialokasikan.
- Memberikan transparansi pengelolaan donasi, stok, kontribusi, dan penyaluran melalui riwayat, status, dan bukti penyaluran.

# 3. Pengguna & Peran (Users & Roles)

- **Masyarakat Umum :** mendaftar dan mengelola akun, mendonasikan pakaian (donatur bukan peran tersendiri, melainkan aktivitas peran ini), memantau status dan riwayat donasi, menelusuri katalog, memesan pakaian dengan memberikan kontribusi uang, serta memantau riwayat pesanan.
- **Organisasi Sosial :** komunitas atau lembaga sosial yang telah diverifikasi admin. Mengajukan bantuan pakaian gratis melalui formulir, memantau status pengajuan, mengonfirmasi penerimaan pakaian, dan mengunggah bukti penyaluran.
- **Admin :** pengelola utama yang memverifikasi organisasi, memeriksa dan menerima donasi pakaian, mengelola inventaris dan katalog, memproses pesanan masyarakat, meninjau pengajuan bantuan organisasi, memverifikasi bukti penyaluran, serta mengelola laporan sistem.

# 4. Ruang Lingkup (Scope)

## 4.1 Termasuk (MVP)

- Registrasi dan login untuk tiga peran (Masyarakat Umum, Organisasi Sosial, Admin) beserta pengelolaan profil.
- Donasi pakaian oleh masyarakat, pemeriksaan fisik oleh admin, dan pencatatan ke inventaris.
- Pengelolaan inventaris pusat beserta riwayat perubahan stok.
- Katalog pakaian untuk masyarakat, keranjang, checkout, dan pencatatan kontribusi.
- Metode penerimaan pakaian: pengiriman ke alamat atau pengambilan langsung.
- Registrasi dan verifikasi organisasi sosial.
- Pengajuan bantuan pakaian dalam satuan lusin, persetujuan admin, alokasi dan pengurangan stok.
- Konfirmasi penerimaan dan bukti penyaluran oleh organisasi, serta verifikasinya oleh admin.
- Dashboard ringkas dan laporan dasar untuk admin.

## 4.2 Di Luar Lingkup Awal / Fase Lanjutan

Penerapan database, integrasi API ongkos kirim, payment gateway, pelacakan pengiriman, grafik dashboard, ekspor laporan, dan notifikasi otomatis ditunda ke fase lanjutan. Rincian dapat dilihat pada Bab 11.

# 5. Asumsi & Batasan (Assumptions & Constraints)

- Sistem dikembangkan sebagai **prototipe** untuk kebutuhan pengembangan sistem dan penelitian, bukan layanan operasional penuh.
- Lokasi pengelolaan pakaian dimiliki LemariKita sendiri, tetapi kantor fisiknya bersifat fiktif (alamat fiktif) dan hanya digunakan untuk kebutuhan pengembangan dan penelitian.
- Donasi pakaian hanya dapat dilakukan dengan donatur mengantarkan sendiri pakaian ke lokasi pengelolaan; tidak tersedia layanan penjemputan.
- Metode penerimaan pakaian (pengiriman ke alamat atau pengambilan langsung) berlaku sama bagi masyarakat umum maupun organisasi sosial.
- Pembayaran kontribusi pada prototipe cukup dilakukan dengan pengguna memasukkan nominal yang sesuai (minimal kontribusi minimum ditambah ongkir jika menggunakan jasa pengiriman). Pendekatan ini masih membutuhkan saran lebih lanjut.
- Kontribusi minimum Rp10.000 per pakaian bersifat ketentuan sementara dan dicatat sebagai kontribusi sosial, bukan harga jual komersial.
- Stok disimpan dalam satuan pcs. Permohonan organisasi diinput dalam lusin dan dikonversi otomatis (1 lusin = 12 pcs).
- Prototipe dibangun dengan **Next.js** sebagai teknologi utama (antarmuka web untuk ketiga peran).
- Prototipe **tidak menggunakan database**. Seluruh data (pengguna, pakaian, inventaris, pesanan, pengajuan, dan lainnya) berasal langsung dari kode sebagai data contoh (data statis) pada tahap ini.
- *(Asumsi pengembang)* Karena data berasal dari kode, perubahan data yang dilakukan saat prototipe dijalankan (misalnya donasi baru, pesanan, atau persetujuan) tidak dijamin tersimpan permanen dan dapat kembali ke data awal.
- *(Asumsi pengembang)* Foto dan dokumen pada prototipe memakai aset statis atau pratinjau lokal, bukan penyimpanan gambar permanen.
- *(Asumsi pengembang)* Sebelum integrasi API ongkos kirim tersedia, biaya pengiriman pada prototipe ditangani secara sederhana/simulasi. Mekanisme pastinya perlu diputuskan (lihat Bab 12).
- *(Asumsi pengembang)* Struktur data pada Bab 8 bersifat awal dan akan disesuaikan saat penyusunan ERD.
- Penerapan database dan penyimpanan permanen ditunda ke fase lanjutan (lihat Bab 11).
- Integrasi layanan pihak ketiga pada fase lanjutan dapat menimbulkan biaya tambahan (misalnya payment gateway atau API ongkos kirim); besarannya belum diketahui.

# 6. Kebutuhan Fungsional (Functional Requirements)

## 6.1 Semua Pengguna — Akun & Autentikasi

| **ID** | **Kebutuhan Fungsional** | **Prioritas** |
| --- | --- | --- |
| **AKUN-1** | Masyarakat dapat membuat akun menggunakan nama, email, nomor telepon, dan kata sandi. | **Wajib** |
| **AKUN-2** | Pengguna dari seluruh peran dapat login dan logout. | **Wajib** |
| **AKUN-3** | Sistem menampilkan menu dan membatasi hak akses sesuai peran (Masyarakat Umum, Organisasi Sosial, Admin). | **Wajib** |
| **AKUN-4** | Masyarakat dapat mengelola profil, kontak, dan alamat. | **Wajib** |
| **AKUN-5** | Sistem membatasi setiap masyarakat hanya memiliki satu akun yang dapat digunakan untuk donasi sekaligus pemesanan pakaian. | **Wajib** |

## 6.2 Masyarakat — Donasi Pakaian

| **ID** | **Kebutuhan Fungsional** | **Prioritas** |
| --- | --- | --- |
| **DON-1** | Masyarakat mengisi formulir donasi berisi kategori pakaian, ukuran, jumlah, kondisi, foto, dan catatan tambahan. | **Wajib** |
| **DON-2** | Satu pengajuan donasi dapat memuat beberapa rincian pakaian (jenis, ukuran, jumlah). | **Wajib** |
| **DON-3** | Sistem mencatat donasi dan menghasilkan ID donasi. | **Wajib** |
| **DON-4** | Masyarakat menyerahkan pakaian dengan mengantarkannya sendiri ke lokasi pengelolaan; sistem tidak menyediakan penjemputan. | **Wajib** |
| **DON-5** | Masyarakat melihat riwayat donasi berisi ID donasi, tanggal, jumlah pakaian, hasil pemeriksaan, dan status (menunggu pemeriksaan, menunggu penyerahan, sedang diperiksa, diterima, atau ditolak). | **Wajib** |

## 6.3 Masyarakat — Katalog & Keranjang

| **ID** | **Kebutuhan Fungsional** | **Prioritas** |
| --- | --- | --- |
| **KAT-1** | Sistem menampilkan katalog pakaian beserta foto, jenis, kategori, ukuran, kondisi, kontribusi minimum, dan ketersediaan. | **Wajib** |
| **KAT-2** | Masyarakat dapat mencari dan menyaring katalog berdasarkan kategori, ukuran, kondisi, dan ketersediaan. | **Penting** |
| **KAT-3** | Masyarakat dapat melihat detail pakaian. | **Wajib** |
| **KAT-4** | Masyarakat dapat menambahkan pakaian ke keranjang, serta mengubah atau menghapus pilihan sebelum checkout. | **Wajib** |
| **KAT-5** | Sistem hanya mengizinkan pakaian dipesan apabila stok tersedia. | **Wajib** |

## 6.4 Masyarakat — Checkout & Pesanan

| **ID** | **Kebutuhan Fungsional** | **Prioritas** |
| --- | --- | --- |
| **PSN-1** | Masyarakat memilih metode penerimaan saat checkout: pengiriman ke alamat atau pengambilan langsung di lokasi pengelolaan. | **Wajib** |
| **PSN-2** | Sistem menampilkan rincian checkout yang memisahkan jumlah pakaian, kontribusi, biaya pengiriman, dan total pembayaran. | **Wajib** |
| **PSN-3** | Sistem menetapkan kontribusi minimum sementara Rp10.000 per pakaian dan mengizinkan masyarakat memberi kontribusi lebih besar. | **Wajib** |
| **PSN-4** | Masyarakat memasukkan nominal pembayaran; sistem memvalidasi nominal minimal sebesar kontribusi minimum ditambah ongkir (jika pengiriman) dan mencatatnya sebagai kontribusi sosial. | **Wajib** |
| **PSN-5** | Sistem tidak mengenakan biaya pengiriman pada pesanan dengan pengambilan langsung. | **Wajib** |
| **PSN-6** | Sistem menahan stok pakaian yang dipesan (status stok "Dipesan") sehingga tidak dapat digunakan untuk transaksi atau pengajuan lain. | **Wajib** |
| **PSN-7** | Masyarakat melihat riwayat pesanan berisi ID pesanan, tanggal, daftar pakaian, kontribusi, ongkir, metode penerimaan, status, dan bukti pembayaran jika tersedia. | **Wajib** |

## 6.5 Organisasi — Registrasi & Verifikasi

| **ID** | **Kebutuhan Fungsional** | **Prioritas** |
| --- | --- | --- |
| **ORG-1** | Organisasi mendaftar dengan mengisi nama organisasi, alamat, kontak resmi, penanggung jawab, email, deskripsi atau tujuan organisasi, dan dokumen pendukung. | **Wajib** |
| **ORG-2** | Organisasi dapat melihat status verifikasinya (menunggu verifikasi, terverifikasi, ditolak, atau ditangguhkan). | **Wajib** |
| **ORG-3** | Sistem hanya mengizinkan organisasi berstatus terverifikasi untuk mengajukan bantuan. | **Wajib** |
| **ORG-4** | Organisasi dapat melihat dan mengelola profil organisasinya. | **Penting** |

## 6.6 Organisasi — Pengajuan Bantuan

| **ID** | **Kebutuhan Fungsional** | **Prioritas** |
| --- | --- | --- |
| **BAN-1** | Organisasi mengisi formulir pengajuan berisi jenis musibah, lokasi kejadian, jumlah korban atau keluarga yang dibantu, kategori pakaian, ukuran, jumlah kebutuhan dalam lusin, alasan pengajuan, dan dokumentasi pendukung. | **Wajib** |
| **BAN-2** | Sistem mengonversi jumlah lusin menjadi pcs secara otomatis (1 lusin = 12 pcs). | **Wajib** |
| **BAN-3** | Organisasi mengajukan kebutuhan melalui formulir tanpa katalog pakaian khusus; ketersediaan diperiksa admin berdasarkan stok. | **Wajib** |
| **BAN-4** | Organisasi memilih metode penerimaan bantuan: diambil sendiri atau dikirim melalui jasa pengiriman. | **Wajib** |
| **BAN-5** | Organisasi melihat status pengajuan (menunggu pemeriksaan, sedang ditinjau, disetujui, disetujui sebagian/disesuaikan, ditolak, menunggu penyerahan, telah diserahkan, menunggu bukti penyaluran, atau selesai). | **Wajib** |
| **BAN-6** | Organisasi melihat penyesuaian jumlah bantuan beserta alasan dari admin. | **Wajib** |
| **BAN-7** | Organisasi melihat riwayat seluruh pengajuan, jumlah pakaian yang diterima, dan status pelaporan penyaluran. | **Penting** |

## 6.7 Organisasi — Penerimaan & Penyaluran

| **ID** | **Kebutuhan Fungsional** | **Prioritas** |
| --- | --- | --- |
| **SAL-1** | Organisasi mengonfirmasi penerimaan pakaian dengan mencatat ID pengajuan, tanggal penyerahan, jumlah pakaian yang diterima, penanggung jawab penerima, dan dokumentasi serah terima jika diperlukan. | **Wajib** |
| **SAL-2** | Organisasi mengunggah bukti penyaluran berupa foto kegiatan dan jumlah pakaian yang disalurkan (wajib), beserta tanggal, lokasi, dan laporan singkat. | **Wajib** |
| **SAL-3** | Organisasi melihat permintaan perbaikan bukti penyaluran dari admin dan mengunggah ulang bukti yang diperbaiki. | **Wajib** |

## 6.8 Admin — Manajemen Pengguna & Verifikasi Organisasi

| **ID** | **Kebutuhan Fungsional** | **Prioritas** |
| --- | --- | --- |
| **USR-1** | Admin melihat daftar masyarakat dan organisasi beserta detail dan status akun. | **Wajib** |
| **USR-2** | Admin memeriksa dokumen dan profil organisasi, lalu menyetujui atau menolak pendaftaran dengan alasan penolakan. | **Wajib** |
| **USR-3** | Admin dapat menangguhkan akun jika terjadi penyalahgunaan. | **Penting** |

## 6.9 Admin — Manajemen Donasi Pakaian

| **ID** | **Kebutuhan Fungsional** | **Prioritas** |
| --- | --- | --- |
| **DNA-1** | Admin melihat daftar donasi masuk beserta detail dan foto pakaian. | **Wajib** |
| **DNA-2** | Admin memperbarui status pemeriksaan donasi dan mencatat penerimaan fisik pakaian dari donatur. | **Wajib** |
| **DNA-3** | Admin mencatat hasil pemeriksaan fisik, menerima atau menolak pakaian, dan mencatat jumlah aktual yang diterima. | **Wajib** |
| **DNA-4** | Sistem mencatat pakaian yang lolos pemeriksaan ke inventaris; pakaian yang tidak memenuhi standar kelayakan tidak masuk inventaris, katalog, maupun alokasi bantuan. | **Wajib** |

## 6.10 Admin — Manajemen Inventaris

| **ID** | **Kebutuhan Fungsional** | **Prioritas** |
| --- | --- | --- |
| **INV-1** | Admin mengelola data inventaris berisi ID pakaian atau kelompok stok, kategori, ukuran, kondisi, jumlah, tanggal penerimaan, asal donasi, dan status ketersediaan. | **Wajib** |
| **INV-2** | Admin melihat jumlah stok per status: tersedia, dipesan, dialokasikan, dan dikeluarkan. | **Wajib** |
| **INV-3** | Sistem mencatat setiap perubahan stok (penerimaan, pemesanan, pembatalan, alokasi, penyerahan) sehingga riwayat inventaris dapat ditelusuri. | **Wajib** |
| **INV-4** | Sistem mencegah stok yang sama dipesan masyarakat sekaligus dialokasikan untuk organisasi. | **Wajib** |

## 6.11 Admin — Manajemen Katalog & Pesanan Masyarakat

| **ID** | **Kebutuhan Fungsional** | **Prioritas** |
| --- | --- | --- |
| **KPS-1** | Admin menambahkan pakaian ke katalog serta mengubah informasi dan fotonya. | **Wajib** |
| **KPS-2** | Admin menentukan kontribusi minimum, mengatur ketersediaan, dan menonaktifkan pakaian yang stoknya habis. | **Wajib** |
| **KPS-3** | Admin melihat daftar pesanan dan memeriksa pembayaran atau kontribusi. | **Wajib** |
| **KPS-4** | Admin memproses pesanan, memperbarui status, serta mencatat pengemasan dan penyerahan pakaian. | **Wajib** |
| **KPS-5** | Admin mengelola pengiriman atau pengambilan langsung sesuai metode yang dipilih pengguna. | **Wajib** |

## 6.12 Admin — Pengajuan Bantuan & Penyaluran

| **ID** | **Kebutuhan Fungsional** | **Prioritas** |
| --- | --- | --- |
| **APB-1** | Admin memeriksa pengajuan bantuan berdasarkan informasi bencana, dokumentasi, kebutuhan, dan ketersediaan stok. | **Wajib** |
| **APB-2** | Admin menyetujui, menolak, atau menyesuaikan jumlah bantuan sesuai stok tersedia dan memberikan alasan penyesuaian. | **Wajib** |
| **APB-3** | Admin mengalokasikan stok untuk pengajuan yang disetujui dan mencatat penyerahan pakaian (stok menjadi "Dikeluarkan"). | **Wajib** |
| **APB-4** | Admin memeriksa bukti penyaluran (dokumentasi, jumlah, lokasi, tanggal) lalu menerima bukti atau meminta perbaikan. | **Wajib** |
| **APB-5** | Sistem menyatakan pengajuan "selesai" hanya setelah bukti penyaluran diterima admin. | **Wajib** |

## 6.13 Admin — Dashboard & Laporan

| **ID** | **Kebutuhan Fungsional** | **Prioritas** |
| --- | --- | --- |
| **LAP-1** | Dashboard menampilkan jumlah pengguna, organisasi terdaftar dan terverifikasi, pengajuan donasi, pakaian diterima, stok tersedia, pesanan, kontribusi, pengajuan bantuan, dan pakaian yang telah disalurkan. | **Penting** |
| **LAP-2** | Admin menghasilkan laporan donasi, penerimaan pakaian, inventaris, pesanan, kontribusi uang, pengajuan bantuan, distribusi, dan aktivitas organisasi. | **Penting** |
| **LAP-3** | Laporan dapat difilter berdasarkan periode dan kategori. | **Penting** |

# 7. Alur Pengguna Utama (Key User Flows)

## 7.1 Alur Donasi Pakaian

1. Masyarakat mengajukan donasi dengan mengisi data pakaian dan mengunggah foto.
2. Sistem mencatat donasi dan menghasilkan ID donasi dengan status "Menunggu Pemeriksaan".
3. Admin memeriksa data awal pengajuan, lalu status berubah menjadi "Menunggu Penyerahan".
4. Masyarakat mengantarkan pakaian ke lokasi pengelolaan.
5. Admin menerima pakaian dan memeriksa kondisinya secara fisik; status menjadi "Sedang Diperiksa".
6. Admin mencatat hasil pemeriksaan dan jumlah aktual yang diterima.
7. Pakaian yang lolos dicatat ke inventaris dan donasi berstatus "Diterima"; pakaian yang tidak lolos ditolak dengan status "Ditolak".
8. Pakaian yang masuk inventaris tersedia untuk katalog masyarakat atau pengajuan organisasi.

## 7.2 Alur Pemesanan Pakaian oleh Masyarakat

1. Masyarakat membuka katalog dan melihat pakaian yang tersedia.
2. Masyarakat memilih pakaian dan memasukkannya ke keranjang.
3. Masyarakat melakukan checkout, memilih metode penerimaan (pengiriman atau pengambilan langsung), dan memasukkan nominal kontribusi minimal sesuai ketentuan.
4. Sistem mencatat pesanan dan menahan stok dengan status "Dipesan".
5. Admin memeriksa pembayaran atau kontribusi dan memproses pesanan.
6. Admin menyiapkan pakaian dan memperbarui status pesanan.
7. Masyarakat menerima pakaian melalui pengiriman atau mengambilnya langsung di lokasi pengelolaan; stok menjadi "Dikeluarkan".

## 7.3 Alur Bantuan Organisasi Sosial

1. Organisasi mendaftar dan melengkapi profil serta dokumen pendukung; status "Menunggu Verifikasi".
2. Admin memverifikasi organisasi; status menjadi "Terverifikasi" (atau "Ditolak" dengan alasan).
3. Organisasi terverifikasi mengajukan kebutuhan pakaian dalam satuan lusin dan memilih metode penerimaan; status pengajuan "Menunggu Pemeriksaan".
4. Admin meninjau jenis musibah, lokasi, jumlah penerima, kebutuhan, dokumentasi, dan ketersediaan stok; status "Sedang Ditinjau".
5. Admin menyetujui, menolak, atau menyesuaikan jumlah bantuan.
6. Admin mengalokasikan stok (status stok "Dialokasikan") dan status pengajuan menjadi "Menunggu Penyerahan".
7. Admin mencatat penyerahan pakaian (diambil atau dikirim); status menjadi "Telah Diserahkan" dan stok "Dikeluarkan".
8. Organisasi mengonfirmasi penerimaan dan menyalurkan pakaian; status "Menunggu Bukti Penyaluran".
9. Organisasi mengunggah bukti penyaluran (foto kegiatan dan jumlah pakaian) untuk diperiksa admin.
10. Setelah bukti diterima admin, pengajuan berstatus "Selesai".

## 7.4 Alur Pengecualian — Penyesuaian Pengajuan dan Perbaikan Bukti Penyaluran

1. Admin menemukan stok tidak mencukupi jumlah yang diajukan organisasi.
2. Admin menyesuaikan jumlah bantuan dan menuliskan alasan penyesuaian; status pengajuan "Disetujui Sebagian/Disesuaikan".
3. Organisasi melihat jumlah dan alasan penyesuaian pada halaman status pengajuan.
4. Setelah penyerahan, organisasi mengunggah bukti penyaluran.
5. Jika bukti belum memadai, admin meminta perbaikan; pengajuan tetap belum "Selesai".
6. Organisasi mengunggah ulang bukti yang diperbaiki hingga diterima admin.

# 8. Model Data (High-Level)

| **Entitas** | **Field Utama** | **Keterangan** |
| --- | --- | --- |
| **users** | id, nama, email, nomor_telepon, kata_sandi, role, status_akun | Akun masyarakat, organisasi, dan admin beserta peran. |
| **organizations** | id, user_id, nama_organisasi, alamat, kontak_resmi, penanggung_jawab, email, deskripsi, status_verifikasi, alasan_penolakan | Profil dan status verifikasi organisasi. |
| **organization_documents** | id, organization_id, jenis_dokumen, file_dokumen | Dokumen pendukung verifikasi organisasi. |
| **clothing_donations** | id, user_id, tanggal, status, catatan | Pengajuan donasi pakaian (ID donasi). |
| **donation_items** | id, donation_id, kategori, ukuran, jumlah, kondisi, foto, jumlah_diterima, hasil_pemeriksaan | Rincian jenis, ukuran, dan jumlah pakaian dalam satu donasi. |
| **clothing_items** | id, donation_id, kategori, ukuran, kondisi, jumlah, tanggal_penerimaan, status_ketersediaan, kontribusi_minimum, foto, status_katalog | Inventaris pakaian yang telah diterima dan data katalog. |
| **stock_movements** | id, clothing_item_id, jenis_perubahan, jumlah, referensi, tanggal | Riwayat stok masuk, reservasi, pembatalan, alokasi, dan keluar. |
| **orders** | id, user_id, tanggal, metode_penerimaan, total_kontribusi, ongkir, total_bayar, status | Transaksi pemesanan masyarakat. |
| **order_details** | id, order_id, clothing_item_id, jumlah, kontribusi | Rincian pakaian dalam setiap pesanan. |
| **payments** | id, order_id, nominal, jenis (kontribusi/ongkir), bukti_pembayaran, status, [referensi_payment_gateway] | Pencatatan pembayaran kontribusi dan biaya pengiriman. |
| **shipments** | id, order_id/request_id, alamat_tujuan, kurir, ongkir, status, [nomor_resi] | Informasi kurir, ongkir, dan pengiriman. |
| **assistance_requests** | id, organization_id, jenis_musibah, lokasi, jumlah_korban, alasan, dokumentasi, metode_penerimaan, status, alasan_penyesuaian | Pengajuan bantuan dari organisasi. |
| **assistance_details** | id, request_id, kategori, ukuran, jumlah_lusin, jumlah_pcs, jumlah_disetujui | Rincian kebutuhan per kategori dan ukuran (lusin dan pcs). |
| **distributions** | id, request_id, tanggal_penyerahan, jumlah_diterima, penanggung_jawab_penerima, dokumentasi_serah_terima | Penyerahan pakaian kepada organisasi. |
| **distribution_evidences** | id, distribution_id, foto_kegiatan, tanggal, lokasi, jumlah_disalurkan, laporan, status_verifikasi, catatan_perbaikan | Bukti dan laporan penyaluran. |

**Catatan:** field dalam [tanda kurung siku] merupakan bagian dari fitur usulan/Fase Lanjutan (Bab 11).

**Catatan:** pada prototipe tidak ada database; entitas di atas diwakili oleh struktur data contoh di dalam kode Next.js. Nama entitas mengikuti rancangan tabel awal agar mudah dimigrasikan ke database di fase lanjutan.

# 9. Kebutuhan Non-Fungsional (Non-Functional Requirements)

- **Hak Akses :** setiap peran hanya dapat mengakses menu dan data sesuai matriks hak akses; admin memiliki akses penuh pada pengelolaan, sedangkan masyarakat dan organisasi hanya melihat riwayat miliknya sendiri.
- **Integritas Stok :** stok yang telah dipesan atau dialokasikan tidak boleh digunakan untuk transaksi atau pengajuan lain, dan setiap perubahan stok wajib tercatat.
- **Keterlacakan (Audit) :** setiap penyerahan pakaian harus memiliki catatan transaksi atau bukti serah terima agar dapat dipertanggungjawabkan.
- **Privasi Data :** data pribadi pengguna serta dokumen verifikasi organisasi hanya dapat diakses oleh pemilik data dan admin.
- **Sumber Data :** pada prototipe, seluruh data bersumber dari kode (tanpa database) sehingga struktur datanya perlu konsisten dengan Bab 8 agar mudah dimigrasikan ke database kelak.
- **Antarmuka :** sistem berbasis web dengan antarmuka terpisah untuk masyarakat, organisasi, dan admin.

# 10. Integrasi Pihak Ketiga

| **Layanan** | **Fungsi** | **Catatan** |
| --- | --- | --- |
| **API Ongkos Kirim** | Menghitung estimasi biaya pengiriman berdasarkan asal, tujuan, dan berat. | Fase Lanjutan. API dan kurir belum ditentukan. |
| **Payment Gateway** | Memproses pembayaran kontribusi secara daring. | Fase Lanjutan. Pada prototipe pembayaran disimulasikan dengan memasukkan nominal. |
| **Pelacakan Pengiriman / Pemesanan Kurir** | Pemesanan kurir, nomor resi, dan pelacakan otomatis. | Fase Lanjutan. |
| **Layanan Email / Notifikasi** | Pengiriman notifikasi otomatis kepada pengguna. | Fase Lanjutan. Saluran (email atau aplikasi) belum ditentukan. |
| **Penyimpanan Gambar** | Menyimpan foto pakaian dan dokumen pendukung secara permanen. | Fase Lanjutan. Pada prototipe memakai aset statis. Penyedia layanan belum ditentukan. |

# 11. Fitur Usulan / Fase Lanjutan

- **Database dan Penyimpanan Permanen.** Menggantikan data dari kode dengan database relasional (sesuai rancangan entitas Bab 8) dan penyimpanan gambar, sehingga donasi, pesanan, stok, dan pengajuan bantuan tersimpan permanen. Berdampak pada seluruh modul di Bab 6.
- **Integrasi API Ongkos Kirim.** Menghitung estimasi ongkir otomatis berdasarkan asal, tujuan, dan berat pada saat checkout. Terkait dengan metode penerimaan pengiriman (PSN-1, PSN-2) dan pengiriman bantuan organisasi (BAN-4).
- **Payment Gateway.** Menggantikan simulasi pembayaran dengan pembayaran daring sehingga kontribusi dan ongkir dapat diverifikasi otomatis. Terkait dengan PSN-4 dan KPS-3.
- **Pelacakan Pengiriman.** Pemesanan kurir, pencatatan nomor resi, dan pelacakan status pengiriman otomatis. Terkait dengan KPS-5.
- **Grafik Dashboard.** Visualisasi perkembangan donasi, kontribusi, dan penyaluran pada dashboard admin. Melengkapi LAP-1.
- **Ekspor Laporan.** Mengekspor laporan ke berkas agar dapat dibagikan atau diarsipkan. Melengkapi LAP-2 dan LAP-3.
- **Notifikasi Otomatis.** Pemberitahuan perubahan status donasi, pesanan, verifikasi organisasi, dan pengajuan bantuan melalui email atau aplikasi.

# 12. Pertanyaan Terbuka / TBD

- Siapa nama pengembang dan pihak klien/pemangku kepentingan yang tercantum pada dokumen ini?
- Apa kriteria kelayakan pakaian yang digunakan admin saat pemeriksaan fisik (kondisi yang diterima dan ditolak)?
- Metode pembayaran kontribusi pada prototipe: apakah cukup memasukkan nominal tanpa bukti, atau perlu unggah bukti pembayaran/konfirmasi manual? (membutuhkan saran)
- API ongkos kirim dan kurir apa yang akan digunakan? Bagaimana ongkir dihitung pada MVP sebelum API terintegrasi, dan data berat pakaian apa yang diperlukan?
- Bagaimana kebijakan pembatalan pesanan dan pengembalian stok yang sudah dipesan ke inventaris (termasuk batas waktu penahanan stok)?
- Apa saja nama status pesanan masyarakat yang akan digunakan?
- Untuk bantuan organisasi yang dikirim lewat jasa pengiriman, siapa yang menanggung ongkirnya (organisasi atau LemariKita)?
- Berapa kontribusi minimum final dan apakah ada batas jumlah pakaian per pesanan?
- Apa konsekuensi bagi organisasi yang tidak mengunggah bukti penyaluran (misalnya penangguhan akun)?
- Database dan penyimpanan gambar apa yang akan digunakan saat prototipe dikembangkan lebih lanjut, dan kapan penerapannya direncanakan?
- Untuk fitur yang mengubah data (donasi, pesanan, persetujuan), apakah prototipe cukup menyimulasikan perubahan selama sesi berjalan, atau data awal dari kode cukup ditampilkan saja?
- Bagaimana timeline pengembangan prototipe?

# 13. Glosarium

- **Donatur :** masyarakat umum yang menyumbangkan pakaian; bukan peran akun tersendiri.
- **Kontribusi :** sejumlah uang yang diberikan masyarakat untuk memperoleh pakaian dari katalog; dicatat sebagai kontribusi sosial, bukan harga jual komersial.
- **Organisasi Terverifikasi :** komunitas atau lembaga sosial yang identitas, dokumen, dan aktivitasnya telah diperiksa dan disetujui admin.
- **Inventaris Pusat :** satu basis data stok pakaian yang digunakan bersama oleh jalur katalog masyarakat dan bantuan organisasi.
- **Status Stok :** kondisi stok pakaian: Tersedia, Dipesan, Dialokasikan, atau Dikeluarkan.
- **Lusin :** satuan kebutuhan pada pengajuan organisasi; 1 lusin = 12 pcs.
- **Pcs :** satuan stok pakaian per buah.
- **Bukti Penyaluran :** foto kegiatan dan laporan jumlah pakaian yang diunggah organisasi setelah pakaian disalurkan.
- **Data Statis (Data Contoh) :** data yang ditulis langsung di dalam kode untuk keperluan prototipe, tanpa database.
- **Next.js :** kerangka kerja web berbasis React yang digunakan untuk membangun prototipe.
- **Prototipe :** versi awal sistem untuk kebutuhan pengembangan dan penelitian.
- **MVP :** cakupan minimum fitur yang harus ada pada rilis awal.

---

*Dokumen ini merupakan draft sementara dan dapat berubah seiring pembahasan lebih lanjut dengan klien.*
