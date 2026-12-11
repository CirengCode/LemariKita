"use client";

import React, { useMemo, useState } from "react";
import { useLemariKita } from "@/context/LemariKitaContext";
import { CLOTHING_CATEGORIES, formatRupiah } from "@/lib/constants";

export default function AdminLaporanPage() {
  const { state } = useLemariKita();

  const [fromDate, setFromDate] = useState("2026-11-01");
  const [toDate, setToDate] = useState("2026-12-31");
  const [catFilter, setCatFilter] = useState("ALL");

  const report = useMemo(() => {
    const inPeriod = (dateStr: string) =>
      (!fromDate || dateStr >= fromDate) && (!toDate || dateStr <= toDate);

    const donations = state.clothing_donations.filter((d) =>
      inPeriod(d.tanggal_donasi)
    );
    const items = state.clothing_items.filter(
      (i) =>
        inPeriod(i.tanggal_terima) &&
        (catFilter === "ALL" || i.kategori === catFilter)
    );
    const orders = state.orders.filter(
      (o) => inPeriod(o.tanggal) && o.status !== "dibatalkan"
    );
    const requests = state.assistance_requests.filter((r) =>
      inPeriod(r.tanggal)
    );
    const dists = state.distributions.filter((d) =>
      inPeriod(d.tanggal_penyerahan)
    );

    const totalKontribusi = orders.reduce(
      (s, o) => s + o.total_kontribusi + o.tambahan_sukarela,
      0
    );
    const totalOngkir = orders.reduce((s, o) => s + o.ongkir, 0);
    const totalDisalurkanOrg = dists.reduce((s, d) => s + d.jumlah_diterima, 0);

    const perCategory = CLOTHING_CATEGORIES.map((kat) => {
      const catItems = items.filter((i) => i.kategori === kat);
      return {
        kategori: kat,
        total: catItems.length,
        tersedia: catItems.filter((i) => i.status_stok === "tersedia").length,
        dipesan: catItems.filter((i) => i.status_stok === "dipesan").length,
        dialokasikan: catItems.filter((i) => i.status_stok === "dialokasikan")
          .length,
        dikeluarkan: catItems.filter((i) => i.status_stok === "dikeluarkan")
          .length,
      };
    });

    return {
      donationsCount: donations.length,
      itemsCount: items.length,
      ordersCount: orders.length,
      totalKontribusi,
      totalOngkir,
      requestsCount: requests.length,
      totalDisalurkanOrg,
      perCategory,
    };
  }, [state, fromDate, toDate, catFilter]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-headline text-headline-md sm:text-headline-lg text-light-on-surface">
          Laporan Sistem
        </h1>
      </div>

      {/* Period & Category Filter */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <label className="flex flex-col gap-1">
          <span className="font-label text-label-md">Dari Tanggal</span>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="px-3 py-2 rounded bg-light-surface border border-light-outline-variant font-mono text-mono-md"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="font-label text-label-md">Sampai Tanggal</span>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="px-3 py-2 rounded bg-light-surface border border-light-outline-variant font-mono text-mono-md"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="font-label text-label-md">Kategori Pakaian</span>
          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            className="px-3 py-2 rounded bg-light-surface border border-light-outline-variant font-body text-body-md"
          >
            <option value="ALL">Semua Kategori</option>
            {CLOTHING_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
      </section>

      {/* Summary Cards */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Donasi &amp; Penerimaan
          </span>
          <p className="font-headline text-headline-md text-light-on-surface tabular-nums">
            {report.donationsCount} donasi
          </p>
          <span className="font-body text-label-md text-light-on-surface-variant">
            {report.itemsCount} pcs masuk inventaris
          </span>
        </article>

        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Pesanan Aktif/Selesai
          </span>
          <p className="font-headline text-headline-md text-light-primary tabular-nums">
            {report.ordersCount} pesanan
          </p>
          <span className="font-body text-label-md text-light-on-surface-variant">
            Ongkir tercatat: {formatRupiah(report.totalOngkir)}
          </span>
        </article>

        <article className="bg-light-surface-container-high border border-light-outline-variant rounded-md p-4">
          <span className="font-label text-label-md text-light-on-secondary-container">
            Total Kontribusi Sosial
          </span>
          <p className="font-headline text-headline-md text-light-on-secondary-container tabular-nums">
            {formatRupiah(report.totalKontribusi)}
          </p>
          <span className="font-body text-label-md text-light-on-surface-variant">
            Kontribusi dasar + sukarela
          </span>
        </article>

        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Bantuan &amp; Distribusi
          </span>
          <p className="font-headline text-headline-md text-light-secondary tabular-nums">
            {report.totalDisalurkanOrg} pcs
          </p>
          <span className="font-body text-label-md text-light-on-surface-variant">
            Dari {report.requestsCount} pengajuan bantuan
          </span>
        </article>
      </section>

      {/* Inventory Breakdown Table by Category */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 sm:p-6 flex flex-col gap-4">
        <h2 className="font-headline text-headline-md text-light-on-surface">
          Rekapitulasi Inventaris per Kategori
        </h2>
        <div className="w-full overflow-x-auto border border-light-outline-variant rounded-md">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface-variant border-b border-light-outline-variant">
              <tr>
                <th className="px-4 py-3 font-label text-label-md">Kategori</th>
                <th className="px-4 py-3 font-label text-label-md text-right">Total</th>
                <th className="px-4 py-3 font-label text-label-md text-right">Tersedia</th>
                <th className="px-4 py-3 font-label text-label-md text-right">Dipesan</th>
                <th className="px-4 py-3 font-label text-label-md text-right">Dialokasikan</th>
                <th className="px-4 py-3 font-label text-label-md text-right">Dikeluarkan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant font-body text-body-md">
              {report.perCategory.map((row) => (
                <tr key={row.kategori}>
                  <td className="px-4 py-3 font-medium">{row.kategori}</td>
                  <td className="px-4 py-3 font-mono text-right tabular-nums">
                    {row.total}
                  </td>
                  <td className="px-4 py-3 font-mono text-right text-success tabular-nums">
                    {row.tersedia}
                  </td>
                  <td className="px-4 py-3 font-mono text-right text-warning tabular-nums">
                    {row.dipesan}
                  </td>
                  <td className="px-4 py-3 font-mono text-right text-light-primary tabular-nums">
                    {row.dialokasikan}
                  </td>
                  <td className="px-4 py-3 font-mono text-right tabular-nums">
                    {row.dikeluarkan}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
