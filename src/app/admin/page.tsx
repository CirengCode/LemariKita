"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLemariKita } from "@/context/LemariKitaContext";
import { formatDate, formatDateTime, formatRupiah } from "@/lib/constants";
import { StatusBadge } from "@/components/StatusBadge";

export default function AdminDashboardPage() {
  const router = useRouter();
  const { state, currentUser } = useLemariKita();
  const [quickCode, setQuickCode] = useState("");

  if (!currentUser || currentUser.role !== "admin") {
    return (
      <div className="max-w-3xl mx-auto py-12 text-center flex flex-col items-center gap-3">
        <h1 className="font-headline text-headline-md text-light-on-surface">
          Panel Admin LemariKita
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant">
          Akses halaman ini dibatasi khusus untuk peran Admin.
        </p>
        <Link
          href="/auth"
          className="px-5 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg"
        >
          Masuk sebagai Admin
        </Link>
      </div>
    );
  }

  const stokTersedia = state.clothing_items.filter(
    (i) => i.status_stok === "tersedia" && !i.nonaktif
  ).length;
  const stokDipesan = state.clothing_items.filter(
    (i) => i.status_stok === "dipesan"
  ).length;
  const stokDialokasikan = state.clothing_items.filter(
    (i) => i.status_stok === "dialokasikan"
  ).length;

  const antrianDonasi = state.clothing_donations.filter(
    (d) =>
      d.status === "menunggu_penyerahan" || d.status === "sedang_diperiksa"
  );
  const pendingOrders = state.orders.filter(
    (o) => o.status === "menunggu_konfirmasi"
  ).length;
  const pendingAssistance = state.assistance_requests.filter(
    (r) =>
      r.status === "menunggu_pemeriksaan" ||
      r.status === "sedang_ditinjau" ||
      r.status === "disetujui"
  ).length;
  const pendingOrgs = state.organizations.filter(
    (o) => o.status_verifikasi === "menunggu_verifikasi"
  ).length;
  const pendingEvidences = state.distribution_evidences.filter(
    (e) => e.status_verifikasi === "menunggu_verifikasi"
  ).length;

  const totalKontribusi = state.orders
    .filter((o) => o.status !== "dibatalkan")
    .reduce((sum, o) => sum + o.total_kontribusi + o.tambahan_sukarela, 0);

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickCode.trim()) return;
    router.push(`/admin/donasi?kode=${encodeURIComponent(quickCode.trim())}`);
  };

  return (
    <div className="flex flex-col gap-6 sm:gap-gutter-xl">
      {/* Header + Quick Donation Code Search (ADM-1, INV-1) */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-md sm:text-headline-lg text-light-on-surface">
            Dashboard
          </h1>
        </div>

        <form onSubmit={handleQuickSearch} className="w-full md:w-80">
          <label className="flex flex-col gap-1">
            <span className="sr-only">Cari kode donasi</span>
            <div className="relative flex items-center">
              <span
                className="material-symbols-outlined absolute left-3 text-light-on-surface-variant text-[20px] pointer-events-none"
                aria-hidden="true"
              >
                search
              </span>
              <input
                type="search"
                value={quickCode}
                onChange={(e) => setQuickCode(e.target.value)}
                placeholder="Cari kode donasi (DON-2026-...)"
                className="w-full pl-10 pr-4 py-2.5 rounded bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface placeholder:text-light-on-surface-variant font-mono text-mono-md focus:border-light-primary focus:outline-none"
              />
            </div>
          </label>
        </form>
      </section>

      {/* Top Summary Metrics (ADM-1) */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-gutter-lg items-stretch">
        <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 sm:p-5 flex flex-col gap-1.5">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Stok Tersedia
          </span>
          <p className="font-headline text-headline-md text-light-on-surface tabular-nums">
            {stokTersedia} pcs
          </p>
          <span className="font-body text-label-md text-light-on-surface-variant">
            Pending: {stokDipesan} • Dialokasikan: {stokDialokasikan}
          </span>
        </article>

        <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 sm:p-5 flex flex-col gap-1.5">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Antrian Donasi
          </span>
          <p className="font-headline text-headline-md text-light-primary tabular-nums">
            {antrianDonasi.length} donasi
          </p>
          <span className="font-body text-label-md text-light-on-surface-variant">
            Total {state.clothing_donations.length} donasi tercatat
          </span>
        </article>

        <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 sm:p-5 flex flex-col gap-1.5">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Pesanan &amp; Bantuan
          </span>
          <p className="font-headline text-headline-md text-light-secondary tabular-nums">
            {pendingOrders + pendingAssistance} tugas
          </p>
          <span className="font-body text-label-md text-light-on-surface-variant">
            {pendingOrders} perlu diproses • {pendingAssistance} pengajuan
          </span>
        </article>

        <article className="h-full bg-light-surface-container-high border border-light-outline-variant rounded-md p-4 sm:p-5 flex flex-col gap-1.5">
          <span className="font-label text-label-md text-light-on-secondary-container">
            Total Kontribusi
          </span>
          <p className="font-headline text-headline-md text-light-on-secondary-container tabular-nums">
            {formatRupiah(totalKontribusi)}
          </p>
          <span className="font-body text-label-md text-light-on-surface-variant">
            {state.users.length} pengguna • {state.organizations.length} organisasi
          </span>
        </article>
      </section>

      {/* Priority Task Queue Cards (ADM-1) */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-gutter-lg items-stretch">
        <Link
          href="/admin/bantuan"
          className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex items-center justify-between gap-4 hover:border-light-primary transition-colors duration-state-change"
        >
          <div className="flex flex-col gap-1">
            <h2 className="font-title text-title-md text-light-on-surface">
              Verifikasi Organisasi Sosial
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {pendingOrgs} lembaga menunggu pemeriksaan dokumen pendukung.
            </p>
          </div>
          <span className="material-symbols-outlined text-light-primary text-[22px] shrink-0">
            arrow_forward
          </span>
        </Link>

        <Link
          href="/admin/bantuan"
          className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex items-center justify-between gap-4 hover:border-light-primary transition-colors duration-state-change"
        >
          <div className="flex flex-col gap-1">
            <h2 className="font-title text-title-md text-light-on-surface">
              Tinjau Bukti Penyaluran
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {pendingEvidences} laporan kegiatan bantuan menunggu verifikasi admin.
            </p>
          </div>
          <span className="material-symbols-outlined text-light-primary text-[22px] shrink-0">
            arrow_forward
          </span>
        </Link>
      </section>

      {/* Donation Inspection Queue */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 sm:p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Antrian Pemeriksaan Donasi
          </h2>
          <Link
            href="/admin/donasi"
            className="font-label text-label-md text-light-primary hover:underline"
          >
            Kelola Semua Donasi →
          </Link>
        </div>

        <div className="w-full overflow-x-auto border border-light-outline-variant rounded-md">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface-variant border-b border-light-outline-variant">
              <tr>
                <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                  Kode Donasi
                </th>
                <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                  Donatur
                </th>
                <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                  Batas Penyerahan
                </th>
                <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                  Status
                </th>
                <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant text-right">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant font-body text-body-md">
              {state.clothing_donations.slice(0, 5).map((don) => {
                const donor = state.users.find((u) => u.id === don.user_id);
                return (
                  <tr key={don.id}>
                    <td className="px-4 py-3 font-mono text-mono-md">
                      {don.kode_donasi}
                    </td>
                    <td className="px-4 py-3">{donor?.nama || don.user_id}</td>
                    <td className="px-4 py-3 font-mono text-mono-md">
                      {formatDate(don.batas_penyerahan)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={don.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/admin/donasi?kode=${don.kode_donasi}`}
                        className="font-label text-label-md text-light-primary hover:underline"
                      >
                        Periksa
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Immutable Stock Audit Log Preview (INV-4) */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 sm:p-6 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Audit Log Stok Terbaru
            </h2>
            <span className="font-label text-label-md text-light-on-surface-variant">
              Catatan permanen (tidak dapat diedit atau dihapus)
            </span>
          </div>
          <Link
            href="/admin/inventaris"
            className="font-label text-label-md text-light-primary hover:underline"
          >
            Lihat Semua Riwayat Stok →
          </Link>
        </div>

        <ul className="divide-y divide-light-outline-variant">
          {state.stock_movements.slice(0, 5).map((mov) => (
            <li
              key={mov.id}
              className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1"
            >
              <span className="font-body text-body-md text-light-on-surface">
                <strong className="font-mono text-mono-md">#{mov.clothing_item_id}</strong>{" "}
                ({mov.status_sebelum} → {mov.status_sesudah}) — {mov.alasan}
              </span>
              <span className="font-mono text-label-md text-light-on-surface-variant tabular-nums shrink-0">
                {mov.admin_nama} • {formatDateTime(mov.waktu)}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
