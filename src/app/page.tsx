"use client";

import React from "react";
import Link from "next/link";
import { useLemariKita } from "@/context/LemariKitaContext";
import { formatRupiah } from "@/lib/constants";
import {
  ABOUT_SORTING_IMAGE,
  HERO_BANNER_IMAGE,
} from "@/lib/clothing-visuals";

export default function HomePage() {
  const { state, currentUser } = useLemariKita();

  // PUB-2: Real-time aggregate metrics without personal data
  const totalPakaianDiterima = state.clothing_items.length;
  const totalTersalurMasyarakat = state.order_details.filter((od) => {
    const order = state.orders.find((o) => o.id === od.order_id);
    return order && order.status === "selesai";
  }).length;
  const totalBantuanOrganisasi = state.distributions.reduce(
    (sum, d) => sum + d.jumlah_diterima,
    0
  );
  const orgTerverifikasi = state.organizations.filter(
    (o) => o.status_verifikasi === "terverifikasi"
  ).length;
  const totalKontribusi = state.orders
    .filter((o) => o.status !== "dibatalkan")
    .reduce((sum, o) => sum + o.total_kontribusi + o.tambahan_sukarela, 0);

  return (
    <div id="beranda" className="flex flex-col">
      {/* Hero Section (PUB-1) */}
      <section className="max-w-7xl mx-auto w-full px-4 sm:px-gutter-lg py-8 sm:py-section">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-gutter-xl items-center">
          <div className="lg:col-span-6 flex flex-col gap-5 sm:gap-gutter-lg">
            <div>
              <span
                role="status"
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-success-container text-on-success-container"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  eco
                </span>
                <span className="font-label text-label-md">Selaras SDGs 1, 10 &amp; 12</span>
              </span>
            </div>

            <h1 className="font-display text-display-lg-mobile sm:text-display-lg text-light-on-surface text-balance">
              Salurkan pakaian layak pakai, wujudkan dampak nyata!
            </h1>

            <p className="font-body text-body-md sm:text-body-lg text-light-on-surface-variant max-w-prose">
              LemariKita adalah cara baru agar baju yang tak lagi kamu pakai tidak berakhir jadi limbah, tetapi justru bermanfaat bagi masyarakat dan korban bencana.
            </p>

            <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 sm:gap-gutter-md">
              <Link
                href={currentUser?.role === "masyarakat" ? "/masyarakat/donasi" : "/auth"}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  volunteer_activism
                </span>
                <span className="font-label text-label-lg">Donasikan Pakaian</span>
              </Link>

              <Link
                href="/masyarakat/katalog"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-light-secondary-container text-light-on-secondary-container border border-light-outline-variant hover:bg-light-surface-container-highest transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  storefront
                </span>
                <span className="font-label text-label-lg">Jelajahi Katalog</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-lg overflow-hidden border border-light-outline-variant bg-light-surface-container-lowest p-2">
              <img
                src={HERO_BANNER_IMAGE}
                alt="Pusat pengelolaan dan kurasi pakaian layak pakai LemariKita"
                className="w-full aspect-[16/10] object-cover rounded-md"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Tentang Kami & LemariKita dalam Angka (#tentang-kami) */}
      <section
        id="tentang-kami"
        className="scroll-mt-20 py-10 sm:py-section"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-gutter-lg flex flex-col gap-12 sm:gap-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-gutter-xl items-center">
            <div className="lg:col-span-5">
              <div className="rounded-lg overflow-hidden border border-light-outline-variant bg-light-surface-container-lowest p-2">
                <img
                  src={ABOUT_SORTING_IMAGE}
                  alt="Relawan LemariKita memeriksa dan menyortir pakaian donasi layak pakai"
                  className="w-full aspect-[4/3] object-cover rounded-md"
                />
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col gap-5">
              <div className="flex flex-col gap-2">
                <h2 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-light-on-surface text-balance">
                  Dari lemari yang penuh, menuju harapan yang tepat sasaran
                </h2>
                <p className="font-body text-body-md sm:text-body-lg text-light-on-surface-variant">
                  Banyak pakaian layak pakai berakhir menjadi limbah tekstil, sementara sebagian masyarakat membutuhkan akses sandang terjangkau dan organisasi sosial memerlukan jalur resmi untuk menyalurkan bantuan bagi korban bencana.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-1.5">
                  <span className="font-title text-title-md text-light-primary">
                    Kontribusi Sosial Mulai Rp10.000
                  </span>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Setiap pakaian dalam katalog dapat diperoleh dengan memberikan kontribusi sosial mulai dari Rp10.000 per item. Kontribusi ini merupakan bentuk dukungan terhadap kegiatan donasi LemariKita, bukan harga jual pakaian.
                  </p>
                </div>
                <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-1.5">
                  <span className="font-title text-title-md text-light-secondary">
                    Bantuan Pakaian Gratis untuk Organisasi
                  </span>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Organisasi sosial yang telah terverifikasi dapat mengajukan bantuan pakaian secara gratis sebanyak 1 lusin (12 potong). Setiap penyaluran bantuan disertai berita acara dan bukti penyaluran.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* LemariKita dalam Angka (PUB-2) */}
          <div className="flex flex-col gap-6 sm:gap-gutter-xl">
            <div className="flex flex-col gap-1.5">
              <h2 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-light-on-surface">
                LemariKita dalam Angka
              </h2>
              <p className="font-body text-body-md sm:text-body-lg text-light-on-surface-variant max-w-prose">
                Ketahui berapa banyak pakaian yang telah terkumpul dan disalurkan melalui LemariKita. Kami memastikan setiap pakaian tercatat dengan baik, dari proses pemeriksaan hingga sampai kepada penerima.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-gutter-lg items-stretch">
              <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 sm:p-6 flex flex-col justify-between gap-3">
                <header className="flex items-center justify-between gap-2">
                  <h3 className="font-title text-title-md text-light-on-surface-variant">
                    Pakaian Diterima
                  </h3>
                  <span className="material-symbols-outlined text-light-primary text-[22px]" aria-hidden="true">
                    inventory_2
                  </span>
                </header>
                <div className="flex flex-col gap-1">
                  <p className="font-headline text-headline-md sm:text-headline-lg text-light-on-surface tabular-nums">
                    {totalPakaianDiterima.toLocaleString("id-ID")} pcs
                  </p>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Lolos pemeriksaan kualitas admin
                  </p>
                </div>
              </article>

              <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 sm:p-6 flex flex-col justify-between gap-3">
                <header className="flex items-center justify-between gap-2">
                  <h3 className="font-title text-title-md text-light-on-surface-variant">
                    Tersalurkan Masyarakat
                  </h3>
                  <span className="material-symbols-outlined text-light-primary text-[22px]" aria-hidden="true">
                    shopping_bag
                  </span>
                </header>
                <div className="flex flex-col gap-1">
                  <p className="font-headline text-headline-md sm:text-headline-lg text-light-on-surface tabular-nums">
                    {totalTersalurMasyarakat.toLocaleString("id-ID")} pcs
                  </p>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Kontribusi mulai dari Rp10.000/pcs
                  </p>
                </div>
              </article>

              <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 sm:p-6 flex flex-col justify-between gap-3">
                <header className="flex items-center justify-between gap-2">
                  <h3 className="font-title text-title-md text-light-on-surface-variant">
                    Bantuan Organisasi
                  </h3>
                  <span className="material-symbols-outlined text-light-secondary text-[22px]" aria-hidden="true">
                    diversity_3
                  </span>
                </header>
                <div className="flex flex-col gap-1">
                  <p className="font-headline text-headline-md sm:text-headline-lg text-light-on-surface tabular-nums">
                    {totalBantuanOrganisasi.toLocaleString("id-ID")} pcs
                  </p>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    {orgTerverifikasi} organisasi sosial terverifikasi
                  </p>
                </div>
              </article>

              <article className="h-full bg-light-surface-container-high border border-light-outline-variant rounded-md p-5 sm:p-6 flex flex-col justify-between gap-3">
                <header className="flex items-center justify-between gap-2">
                  <h3 className="font-title text-title-md text-light-on-secondary-container">
                    Kontribusi Terkumpul
                  </h3>
                  <span className="material-symbols-outlined text-light-secondary text-[22px]" aria-hidden="true">
                    payments
                  </span>
                </header>
                <div className="flex flex-col gap-1">
                  <p className="font-headline text-headline-md sm:text-headline-lg text-light-on-secondary-container tabular-nums">
                    {formatRupiah(totalKontribusi)}
                  </p>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Mendukung operasional penyaluran
                  </p>
                </div>
              </article>
            </div>
          </div>
        </div>
      </section>

      {/* Cara Kerja (#cara-kerja) */}
      <section id="cara-kerja" className="scroll-mt-20 py-10 sm:py-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-gutter-lg flex flex-col gap-6 sm:gap-gutter-xl">
          <div className="flex flex-col gap-1.5">
            <h2 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-light-on-surface">
              Mau Donasi Baju? Ikuti 4 Langkah Ini
            </h2>
            <p className="font-body text-body-md sm:text-body-lg text-light-on-surface-variant max-w-prose">
              Proses donasi sederhana dan transparan agar pakaian layak pakai dari lemarimu kembali bermanfaat.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-gutter-lg">
            {[
              {
                step: "01",
                icon: "edit_document",
                title: "Isi Form Donasi",
                desc: "Isi daftar pakaian yang ingin kamu donasikan, lalu setujui kriteria kelayakannya.",
              },
              {
                step: "02",
                icon: "qr_code_2",
                title: "Antar dengan Kode Donasi",
                desc: "Kamu akan mendapat kode donasi. Bawa kode itu saat mengantar pakaian ke Hub dalam 7 hari.",
              },
              {
                step: "03",
                icon: "fact_check",
                title: "Pemeriksaan Fisik",
                desc: "Admin memeriksa pakaianmu satu per satu dan menilai kondisinya.",
              },
              {
                step: "04",
                icon: "verified",
                title: "Hasil dan Bukti Donasi",
                desc: "Hasil pemeriksaan dan bukti donasi bisa kamu lihat di riwayat donasi. Pakaian yang lolos kemudian dimanfaatkan oleh masyarakat dan korban bencana.",
              },
            ].map((item) => (
              <article
                key={item.step}
                className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex flex-col gap-3 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-mono-md text-light-primary font-semibold">
                    LANGKAH {item.step}
                  </span>
                  <span className="material-symbols-outlined text-light-secondary text-[22px]" aria-hidden="true">
                    {item.icon}
                  </span>
                </div>
                <h3 className="font-title text-title-md text-light-on-surface">
                  {item.title}
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {item.desc}
                </p>
              </article>
            ))}
          </div>

          {/* CTA Banner */}
          <div className="bg-light-secondary-container border border-light-outline-variant rounded-lg p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-col gap-1">
              <h3 className="font-headline text-headline-md text-light-on-secondary-container">
                Siap berpartisipasi bersama LemariKita?
              </h3>
              <p className="font-body text-body-md text-light-on-secondary-container">
                Masuk ke akun atau daftarkan akun baru untuk mulai berdonasi dan mengakses layanan.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                href="/auth"
                className="px-5 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-lg transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0"
              >
                Masuk
              </Link>
              <Link
                href="/auth/daftar"
                className="px-5 py-2.5 rounded bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface font-label text-label-lg transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0"
              >
                Daftar Akun
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
