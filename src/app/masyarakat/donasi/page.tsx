"use client";

import React, { useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useLemariKita, NewDonationItemInput } from "@/context/LemariKitaContext";
import {
  CLOTHING_CATEGORIES,
  CLOTHING_CONDITIONS,
  CLOTHING_SIZES,
  daysBetween,
  formatDate,
  validateUploadFile,
} from "@/lib/constants";
import { ClothingCategory, ClothingCondition, ClothingDonation } from "@/lib/types";
import { StatusBadge } from "@/components/StatusBadge";

const EMPTY_ROW: NewDonationItemInput = {
  kategori: "Atasan & Kemeja",
  ukuran: "M",
  jumlah_diajukan: 2,
  kondisi_donatur: "Sangat baik",
  catatan_item: "",
};

export default function DonasiSayaPage() {
  const { state, currentToday, currentUser, submitDonation, resubmitExpiredDonation } =
    useLemariKita();

  const [rows, setRows] = useState<NewDonationItemInput[]>([{ ...EMPTY_ROW }]);
  const [catatan, setCatatan] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(
    null
  );
  const [receiptDonation, setReceiptDonation] =
    useState<ClothingDonation | null>(null);

  if (!currentUser || currentUser.role !== "masyarakat") {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 text-center flex flex-col items-center gap-3">
        <h1 className="font-headline text-headline-md text-light-on-surface">
          Masuk sebagai Masyarakat Umum
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant">
          Silakan masuk menggunakan akun Masyarakat Umum untuk mendonasikan pakaian dan melihat riwayat donasi Anda.
        </p>
        <Link
          href="/auth"
          className="px-5 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg"
        >
          Masuk ke Akun
        </Link>
      </div>
    );
  }

  const myDonations = state.clothing_donations.filter(
    (d) => d.user_id === currentUser.id
  );
  const today = currentToday;

  // DON-4: Active donation approaching day-5 reminder
  const reminderDonation = myDonations.find((d) => {
    if (d.status !== "menunggu_penyerahan") return false;
    const elapsed = daysBetween(d.tanggal_donasi, today);
    return elapsed >= state.settings.hari_pengingat;
  });

  const updateRow = (idx: number, patch: Partial<NewDonationItemInput>) => {
    setRows((prev) => prev.map((r, i) => (i === idx ? { ...r, ...patch } : r)));
  };

  const handlePhotoSelect = (idx: number, file?: File) => {
    if (!file) return;
    const check = validateUploadFile(file, false);
    if (!check.ok) {
      setFeedback({ ok: false, msg: check.error || "Foto tidak valid." });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      updateRow(idx, { foto: String(reader.result) });
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (!agreed) {
      setFeedback({
        ok: false,
        msg: "Anda wajib mencentang persetujuan kriteria kelayakan pakaian sebelum mengirim (DON-2).",
      });
      return;
    }
    const res = submitDonation(catatan, rows);
    if (!res.ok) {
      setFeedback({ ok: false, msg: res.error || "Gagal mengirim donasi." });
      return;
    }
    setFeedback({
      ok: true,
      msg: `Donasi berhasil diajukan! Kode Donasi Anda: ${res.kode_donasi}. Harap antar ke Hub dalam ${state.settings.batas_penyerahan_hari} hari.`,
    });
    setRows([{ ...EMPTY_ROW }]);
    setCatatan("");
    setAgreed(false);
  };

  const handleResubmit = (donationId: string) => {
    const res = resubmitExpiredDonation(donationId);
    if (res.ok) {
      setFeedback({
        ok: true,
        msg: `Donasi diajukan ulang dengan kode baru: ${res.kode_donasi}.`,
      });
    } else {
      setFeedback({ ok: false, msg: res.error || "Gagal mengajukan ulang." });
    }
  };

  return (
    <div className="max-w-7xl w-full mx-auto px-4 sm:px-gutter-lg py-5 sm:py-gutter-xl flex flex-col gap-6 sm:gap-gutter-xl">
      {/* Header */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-md sm:text-headline-lg text-light-on-surface">
            Donasi Pakaian &amp; Riwayat
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Ajukan daftar pakaian layak pakai untuk diantar ke lokasi pengelolaan dalam batas waktu {state.settings.batas_penyerahan_hari} hari (tanpa penjemputan).
          </p>
        </div>
        <span className="font-mono text-mono-md text-light-on-surface-variant">
          {state.settings.lokasi_hub} • {state.settings.jam_operasional}
        </span>
      </section>

      {/* Day-5 Reminder Banner (DON-3, DON-4) */}
      {reminderDonation && (
        <section className="bg-warning-container border border-light-outline-variant rounded-md p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <span
              className="material-symbols-outlined text-on-warning-container text-[22px] mt-0.5 shrink-0"
              aria-hidden="true"
            >
              schedule
            </span>
            <div className="flex flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-title text-title-md text-on-warning-container">
                  Pengingat Hari ke-{state.settings.hari_pengingat}: Kode Donasi{" "}
                  {reminderDonation.kode_donasi}
                </h2>
                <StatusBadge status={reminderDonation.status} />
              </div>
              <p className="font-body text-body-md text-on-warning-container">
                Silakan antar pakaian ke {state.settings.lokasi_hub} sebelum{" "}
                <strong>{formatDate(reminderDonation.batas_penyerahan)}</strong>{" "}
                agar tidak otomatis berstatus Kedaluwarsa.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setReceiptDonation(reminderDonation)}
            className="shrink-0 inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface font-label text-label-lg"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              qr_code_2
            </span>
            <span>Lihat Kode &amp; Bukti</span>
          </button>
        </section>
      )}

      {feedback && (
        <div
          className={`p-4 rounded-md font-body text-body-md ${
            feedback.ok
              ? "bg-success-container text-on-success-container"
              : "bg-error-container text-on-error-container"
          }`}
        >
          {feedback.msg}
        </div>
      )}

      {/* Form + Criteria (DON-1, DON-2) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-gutter-xl items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-8 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 sm:p-6 flex flex-col gap-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-light-outline-variant pb-3">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Form Pengajuan Donasi Baru
            </h2>
            <button
              type="button"
              onClick={() => setRows((prev) => [...prev, { ...EMPTY_ROW }])}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded bg-light-secondary-container text-light-on-secondary-container border border-light-outline-variant font-label text-label-md hover:bg-light-surface-container-highest"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                add
              </span>
              <span>Tambah Baris Item</span>
            </button>
          </div>

          {rows.map((row, idx) => (
            <div
              key={idx}
              className="p-4 rounded bg-light-surface border border-light-outline-variant flex flex-col gap-3"
            >
              <div className="flex items-center justify-between">
                <span className="font-label text-label-md text-light-primary">
                  Baris Item #{idx + 1}
                </span>
                {rows.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      setRows((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="font-label text-label-md text-light-on-surface-variant hover:text-error"
                  >
                    Hapus
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md text-light-on-surface">
                    Kategori
                  </span>
                  <select
                    value={row.kategori}
                    onChange={(e) =>
                      updateRow(idx, {
                        kategori: e.target.value as ClothingCategory,
                      })
                    }
                    className="px-3 py-2 rounded bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md"
                  >
                    {CLOTHING_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md text-light-on-surface">
                    Ukuran
                  </span>
                  <select
                    value={row.ukuran}
                    onChange={(e) => updateRow(idx, { ukuran: e.target.value })}
                    className="px-3 py-2 rounded bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md"
                  >
                    {CLOTHING_SIZES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md text-light-on-surface">
                    Jumlah (Pcs)
                  </span>
                  <input
                    type="number"
                    min={1}
                    max={50}
                    required
                    value={row.jumlah_diajukan}
                    onChange={(e) =>
                      updateRow(idx, {
                        jumlah_diajukan: Math.max(1, Number(e.target.value) || 1),
                      })
                    }
                    className="px-3 py-2 rounded bg-light-surface-container-lowest border border-light-outline-variant font-mono text-mono-md tabular-nums"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md text-light-on-surface">
                    Kondisi (Donatur)
                  </span>
                  <select
                    value={row.kondisi_donatur}
                    onChange={(e) =>
                      updateRow(idx, {
                        kondisi_donatur: e.target.value as ClothingCondition,
                      })
                    }
                    className="px-3 py-2 rounded bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md"
                  >
                    {CLOTHING_CONDITIONS.map((k) => (
                      <option key={k} value={k}>
                        {k}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md text-light-on-surface">
                    Foto Pakaian (JPG/PNG, maks 2 MB)
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png"
                    onChange={(e) =>
                      handlePhotoSelect(idx, e.target.files?.[0])
                    }
                    className="px-3 py-1.5 rounded bg-light-surface-container-lowest border border-dashed border-light-outline-variant font-body text-label-md"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md text-light-on-surface">
                    Catatan Item
                  </span>
                  <input
                    type="text"
                    value={row.catatan_item || ""}
                    onChange={(e) =>
                      updateRow(idx, { catatan_item: e.target.value })
                    }
                    placeholder="Keterangan tambahan pakaian (opsional)"
                    className="px-3 py-2 rounded bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md"
                  />
                </label>
              </div>
            </div>
          ))}

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface">
              Catatan Umum Donasi (Opsional)
            </span>
            <input
              type="text"
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
              placeholder="Catatan pengiriman atau jadwal antar (opsional)"
              className="px-3.5 py-2.5 rounded bg-light-surface border border-light-outline-variant font-body text-body-md"
            />
          </label>

          {/* Mandatory Eligibility Agreement (DON-2) */}
          <label className="flex items-start gap-2.5 pt-2 cursor-pointer">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-1 rounded text-light-primary focus:ring-light-primary"
            />
            <span className="font-body text-body-md text-light-on-surface">
              Saya menyatakan seluruh pakaian yang didonasikan memenuhi kriteria kelayakan LemariKita dan bersedia mengantarkan ke Hub dalam waktu {state.settings.batas_penyerahan_hari} hari.
            </span>
          </label>

          <button
            type="submit"
            disabled={currentUser.status_akun === "ditangguhkan"}
            className="w-full sm:w-fit inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-lg disabled:opacity-50 transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              send
            </span>
            <span>Kirim Donasi &amp; Terbitkan Kode</span>
          </button>
        </form>

        {/* Criteria Sidebar (DON-2) */}
        <aside className="lg:col-span-4 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex flex-col gap-4">
          <h2 className="font-headline text-headline-md text-light-on-surface border-b border-light-outline-variant pb-3">
            Kriteria Kelayakan Pakaian
          </h2>

          <div className="flex flex-col gap-2">
            <span className="font-label text-label-lg text-success flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[18px]">check_circle</span>
              <span>Diterima</span>
            </span>
            <ul className="list-disc pl-5 space-y-1 font-body text-body-md text-light-on-surface-variant">
              {state.settings.kriteria_diterima.map((k, i) => (
                <li key={i}>{k}</li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col gap-2 pt-3 border-t border-light-outline-variant">
            <span className="font-label text-label-lg text-error flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[18px]">cancel</span>
              <span>Ditolak</span>
            </span>
            <ul className="list-disc pl-5 space-y-1 font-body text-body-md text-light-on-surface-variant">
              {state.settings.kriteria_ditolak.map((k, i) => (
                <li key={i}>{k}</li>
              ))}
            </ul>
          </div>
        </aside>
      </div>

      {/* Donation History (DON-5, DON-6) */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 sm:p-6 flex flex-col gap-4">
        <h2 className="font-headline text-headline-md text-light-on-surface">
          Riwayat Donasi Saya
        </h2>

        {myDonations.length === 0 ? (
          <p className="font-body text-body-md text-light-on-surface-variant py-6 text-center">
            Anda belum memiliki riwayat donasi pakaian.
          </p>
        ) : (
          <div className="flex flex-col gap-4">
            {myDonations.map((don) => {
              const items = state.donation_items.filter(
                (i) => i.donation_id === don.id
              );
              const totalPcs = items.reduce(
                (s, i) => s + i.jumlah_diajukan,
                0
              );

              return (
                <article
                  key={don.id}
                  className="p-4 rounded-md bg-light-surface border border-light-outline-variant flex flex-col gap-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono text-title-md text-light-primary font-semibold">
                        {don.kode_donasi}
                      </span>
                      <StatusBadge status={don.status} />
                    </div>
                    <div className="flex items-center gap-2">
                      {don.status === "kedaluwarsa" && (
                        <button
                          type="button"
                          onClick={() => handleResubmit(don.id)}
                          className="px-3 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-label-md"
                        >
                          Ajukan Ulang
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setReceiptDonation(don)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:border-light-primary font-label text-label-md"
                      >
                        <span className="material-symbols-outlined text-[16px]">print</span>
                        <span>Bukti Donasi</span>
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-x-5 gap-y-1 font-body text-body-md text-light-on-surface-variant">
                    <span>Tanggal: {formatDate(don.tanggal_donasi)}</span>
                    <span>
                      Batas Penyerahan:{" "}
                      <strong className="font-mono text-light-on-surface">
                        {formatDate(don.batas_penyerahan)}
                      </strong>
                    </span>
                    <span>Total Diajukan: {totalPcs} pcs</span>
                  </div>

                  {/* Per-item inspection results */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-light-outline-variant">
                    {items.map((it) => (
                      <div
                        key={it.id}
                        className="p-3 rounded bg-light-surface-container-lowest border border-light-outline-variant flex items-start justify-between gap-2"
                      >
                        <div className="flex flex-col gap-0.5">
                          <span className="font-label text-label-lg text-light-on-surface">
                            {it.kategori} ({it.ukuran}) — {it.jumlah_diajukan} pcs
                          </span>
                          <span className="font-body text-label-md text-light-on-surface-variant">
                            Kondisi donatur: {it.kondisi_donatur}
                          </span>
                          {it.hasil_pemeriksaan && (
                            <span className="font-body text-label-md text-light-on-surface">
                              Diterima:{" "}
                              <strong>{it.jumlah_diterima ?? 0} pcs</strong>
                              {it.label_kondisi_admin
                                ? ` • Label: ${it.label_kondisi_admin}`
                                : ""}
                            </span>
                          )}
                          {it.alasan_penolakan && (
                            <span className="font-body text-label-md text-error">
                              Alasan penolakan: {it.alasan_penolakan}
                              {it.catatan_admin ? ` (${it.catatan_admin})` : ""}
                            </span>
                          )}
                        </div>
                        {it.hasil_pemeriksaan && (
                          <StatusBadge status={it.hasil_pemeriksaan} />
                        )}
                      </div>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Printable Bukti Donasi Modal (DON-6) */}
      {typeof document !== "undefined" &&
        receiptDonation &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-[2px] p-4 animate-fade-in"
            role="dialog"
            aria-modal="true"
          >
            <div className="w-full max-w-xl rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col gap-4 max-h-[90vh] overflow-y-auto shadow-lg animate-scale-in">
            <div className="flex items-start justify-between gap-3 border-b border-light-outline-variant pb-4">
              <div className="flex items-center gap-2.5">
                <img src="/logo-lemarikita.svg" alt="LemariKita" className="w-9 h-9" />
                <div>
                  <h3 className="font-headline text-headline-md text-light-on-surface">
                    Bukti Tanda Terima Donasi
                  </h3>
                  <p className="font-mono text-mono-md text-light-primary">
                    {receiptDonation.kode_donasi}
                  </p>
                </div>
              </div>
              <StatusBadge status={receiptDonation.status} />
            </div>

            <dl className="grid grid-cols-2 gap-3 font-body text-body-md">
              <div>
                <dt className="text-light-on-surface-variant text-label-md">Nama Donatur</dt>
                <dd className="font-medium text-light-on-surface">{currentUser.nama}</dd>
              </div>
              <div>
                <dt className="text-light-on-surface-variant text-label-md">Tanggal Pengajuan</dt>
                <dd className="font-mono">{formatDate(receiptDonation.tanggal_donasi)}</dd>
              </div>
              <div>
                <dt className="text-light-on-surface-variant text-label-md">Batas Penyerahan</dt>
                <dd className="font-mono">{formatDate(receiptDonation.batas_penyerahan)}</dd>
              </div>
              <div>
                <dt className="text-light-on-surface-variant text-label-md">Lokasi Penyerahan</dt>
                <dd className="text-light-on-surface">{state.settings.lokasi_hub}</dd>
              </div>
            </dl>

            <div className="border border-light-outline-variant rounded-md overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-light-surface-variant border-b border-light-outline-variant">
                  <tr>
                    <th className="px-3 py-2 font-label text-label-md">Item</th>
                    <th className="px-3 py-2 font-label text-label-md">Diajukan</th>
                    <th className="px-3 py-2 font-label text-label-md">Diterima</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant font-body text-body-md">
                  {state.donation_items
                    .filter((i) => i.donation_id === receiptDonation.id)
                    .map((i) => (
                      <tr key={i.id}>
                        <td className="px-3 py-2">
                          {i.kategori} ({i.ukuran})
                        </td>
                        <td className="px-3 py-2 font-mono">{i.jumlah_diajukan} pcs</td>
                        <td className="px-3 py-2 font-mono">
                          {i.jumlah_diterima !== undefined
                            ? `${i.jumlah_diterima} pcs`
                            : "Menunggu periksa"}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2 no-print">
              <button
                type="button"
                onClick={() => setReceiptDonation(null)}
                className="px-4 py-2 rounded bg-light-surface-variant text-light-on-surface font-label text-label-lg"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-lg"
              >
                <span className="material-symbols-outlined text-[18px]">print</span>
                <span>Cetak Bukti Donasi</span>
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
