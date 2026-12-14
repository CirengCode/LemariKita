"use client";

import React, { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useLemariKita, InspectionItemInput } from "@/context/LemariKitaContext";
import { CLOTHING_CONDITIONS, formatDate } from "@/lib/constants";
import { ClothingCondition, ClothingDonation } from "@/lib/types";
import { StatusBadge } from "@/components/StatusBadge";

function AdminDonasiContent() {
  const searchParams = useSearchParams();
  const initialKode = searchParams.get("kode") || "";

  const { state, startDonationInspection, inspectDonation } = useLemariKita();

  const [searchKode, setSearchKode] = useState(initialKode);
  const [activeDonation, setActiveDonation] = useState<ClothingDonation | null>(
    () =>
      initialKode
        ? state.clothing_donations.find(
            (d) => d.kode_donasi.toLowerCase() === initialKode.toLowerCase()
          ) ?? null
        : null
  );
  const [itemForms, setItemForms] = useState<Record<string, InspectionItemInput>>(
    {}
  );
  const [feedback, setFeedback] = useState<string | null>(null);

  const filteredDonations = state.clothing_donations.filter((d) => {
    if (!searchKode.trim()) return true;
    const donor = state.users.find((u) => u.id === d.user_id);
    return `${d.kode_donasi} ${donor?.nama ?? ""}`
      .toLowerCase()
      .includes(searchKode.trim().toLowerCase());
  });

  const openInspection = (don: ClothingDonation) => {
    if (don.status === "menunggu_penyerahan") {
      startDonationInspection(don.id);
    }
    const items = state.donation_items.filter((i) => i.donation_id === don.id);
    const nextForms: Record<string, InspectionItemInput> = {};
    items.forEach((it) => {
      nextForms[it.id] = {
        itemId: it.id,
        jumlah_diterima: it.jumlah_diterima ?? it.jumlah_diajukan,
        label_kondisi_admin: it.label_kondisi_admin ?? it.kondisi_donatur,
        hasil_pemeriksaan: it.hasil_pemeriksaan ?? "diterima",
        alasan_penolakan: it.alasan_penolakan ?? "",
        catatan_admin: it.catatan_admin ?? "",
        nama_prefix: `${it.kategori} ${it.ukuran}`,
      };
    });
    setItemForms(nextForms);
    setActiveDonation(don);
    setFeedback(null);
  };

  const handleSaveInspection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDonation) return;
    const results = Object.values(itemForms);
    const res = inspectDonation(activeDonation.id, results);
    setActiveDonation(null);
    setFeedback(
      `Pemeriksaan ${activeDonation.kode_donasi} selesai! ${res.createdCount} baris inventaris baru (1 pcs = 1 stok) berhasil dicatat.`
    );
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-md sm:text-headline-lg text-light-on-surface">
            Periksa Donasi
          </h1>
        </div>

        <div className="group w-full md:w-80 relative flex items-center">
          <span
            className="material-symbols-outlined absolute left-3 text-light-on-surface-variant text-[20px] pointer-events-none transition-all duration-200 group-hover:text-light-primary/80 group-focus-within:text-light-primary group-focus-within:scale-110"
            aria-hidden="true"
          >
            search
          </span>
          <input
            type="text"
            value={searchKode}
            onChange={(e) => setSearchKode(e.target.value)}
            placeholder="Cari kode donasi atau nama donatur"
            className={`w-full pl-10 ${searchKode ? "pr-9" : "pr-4"} py-2.5 rounded border font-body text-body-md transition-all duration-200 hover:border-light-primary/60 focus:border-light-primary focus:ring-2 focus:ring-light-primary/15 focus:bg-light-surface-container-lowest focus:outline-none ${
              searchKode
                ? "bg-light-secondary-container/30 border-light-primary/60"
                : "bg-light-surface-container-lowest border-light-outline-variant"
            }`}
          />
          {searchKode && (
            <button
              type="button"
              onClick={() => setSearchKode("")}
              aria-label="Hapus pencarian"
              className="absolute right-2.5 p-0.5 rounded-full text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-variant transition-colors animate-scale-in"
            >
              <span className="material-symbols-outlined text-[16px] block" aria-hidden="true">
                close
              </span>
            </button>
          )}
        </div>
      </div>

      {feedback && (
        <div className="p-4 rounded-md bg-success-container text-on-success-container font-body text-body-md">
          {feedback}
        </div>
      )}

      {/* Inspection Form Panel (INV-1, INV-2) */}
      {activeDonation && (
        <form
          onSubmit={handleSaveInspection}
          className="bg-light-surface-container-lowest border-2 border-light-primary rounded-md p-5 sm:p-6 flex flex-col gap-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-light-outline-variant pb-3">
            <div>
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Pemeriksaan Fisik: {activeDonation.kode_donasi}
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Setiap pcs yang diterima akan otomatis dibuatkan ID unik (ITM-xxxx) di Inventaris Pusat.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveDonation(null)}
              className="px-3 py-1.5 rounded bg-light-surface-variant text-light-on-surface font-label text-label-md"
            >
              Tutup Form
            </button>
          </div>

          <div className="flex flex-col gap-4">
            {state.donation_items
              .filter((i) => i.donation_id === activeDonation.id)
              .map((it) => {
                const f = itemForms[it.id];
                if (!f) return null;
                return (
                  <div
                    key={it.id}
                    className="p-4 rounded bg-light-surface border border-light-outline-variant flex flex-col gap-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-title text-title-md text-light-on-surface">
                        {it.kategori} (Ukuran {it.ukuran}) — Diajukan{" "}
                        <strong className="font-mono">{it.jumlah_diajukan} pcs</strong>
                      </span>
                      <span className="font-body text-label-md text-light-on-surface-variant">
                        Kondisi donatur: {it.kondisi_donatur}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                      <label className="flex flex-col gap-1">
                        <span className="font-label text-label-md">Hasil</span>
                        <select
                          value={f.hasil_pemeriksaan}
                          onChange={(e) => {
                            const val = e.target.value as InspectionItemInput["hasil_pemeriksaan"];
                            setItemForms((prev) => ({
                              ...prev,
                              [it.id]: {
                                ...prev[it.id],
                                hasil_pemeriksaan: val,
                                jumlah_diterima:
                                  val === "ditolak"
                                    ? 0
                                    : val === "diterima"
                                    ? it.jumlah_diajukan
                                    : prev[it.id].jumlah_diterima,
                              },
                            }));
                          }}
                          className="px-3 py-2 rounded bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md"
                        >
                          <option value="diterima">Diterima Semua</option>
                          <option value="diterima_sebagian">Diterima Sebagian</option>
                          <option value="ditolak">Ditolak</option>
                        </select>
                      </label>

                      <label className="flex flex-col gap-1">
                        <span className="font-label text-label-md">
                          Jumlah Diterima (Pcs)
                        </span>
                        <input
                          type="number"
                          min={0}
                          max={it.jumlah_diajukan}
                          disabled={f.hasil_pemeriksaan === "ditolak"}
                          value={f.jumlah_diterima}
                          onChange={(e) =>
                            setItemForms((prev) => ({
                              ...prev,
                              [it.id]: {
                                ...prev[it.id],
                                jumlah_diterima: Math.min(
                                  it.jumlah_diajukan,
                                  Math.max(0, Number(e.target.value) || 0)
                                ),
                              },
                            }))
                          }
                          className="px-3 py-2 rounded bg-light-surface-container-lowest border border-light-outline-variant font-mono text-mono-md"
                        />
                      </label>

                      <label className="flex flex-col gap-1">
                        <span className="font-label text-label-md">
                          Label Kondisi Admin
                        </span>
                        <select
                          value={f.label_kondisi_admin}
                          onChange={(e) =>
                            setItemForms((prev) => ({
                              ...prev,
                              [it.id]: {
                                ...prev[it.id],
                                label_kondisi_admin: e.target
                                  .value as ClothingCondition,
                              },
                            }))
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

                      <label className="flex flex-col gap-1">
                        <span className="font-label text-label-md">
                          Nama Item di Inventaris
                        </span>
                        <input
                          type="text"
                          value={f.nama_prefix || ""}
                          onChange={(e) =>
                            setItemForms((prev) => ({
                              ...prev,
                              [it.id]: { ...prev[it.id], nama_prefix: e.target.value },
                            }))
                          }
                          className="px-3 py-2 rounded bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md"
                        />
                      </label>
                    </div>

                    {f.hasil_pemeriksaan !== "diterima" && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <label className="flex flex-col gap-1">
                          <span className="font-label text-label-md">
                            Alasan Penolakan (Daftar Baku)
                          </span>
                          <select
                            required
                            value={f.alasan_penolakan || ""}
                            onChange={(e) =>
                              setItemForms((prev) => ({
                                ...prev,
                                [it.id]: {
                                  ...prev[it.id],
                                  alasan_penolakan: e.target.value,
                                },
                              }))
                            }
                            className="px-3 py-2 rounded bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md"
                          >
                            <option value="">-- Pilih alasan baku --</option>
                            {state.settings.alasan_penolakan_baku.map((al) => (
                              <option key={al} value={al}>
                                {al}
                              </option>
                            ))}
                          </select>
                        </label>

                        <label className="flex flex-col gap-1">
                          <span className="font-label text-label-md">
                            Catatan Tambahan Pemeriksaan
                          </span>
                          <input
                            type="text"
                            value={f.catatan_admin || ""}
                            onChange={(e) =>
                              setItemForms((prev) => ({
                                ...prev,
                                [it.id]: {
                                  ...prev[it.id],
                                  catatan_admin: e.target.value,
                                },
                              }))
                            }
                            placeholder="Catatan pemeriksaan untuk donatur"
                            className="px-3 py-2 rounded bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md"
                          />
                        </label>
                      </div>
                    )}
                  </div>
                );
              })}
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setActiveDonation(null)}
              className="px-4 py-2 rounded bg-light-surface-variant text-light-on-surface font-label text-label-lg"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-lg"
            >
              Simpan Pemeriksaan &amp; Masukkan Inventaris
            </button>
          </div>
        </form>
      )}

      {/* Donations List */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
        <div className="w-full overflow-x-auto">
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
                  Tanggal &amp; Batas
                </th>
                <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                  Total Item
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
              {filteredDonations.map((don) => {
                const donor = state.users.find((u) => u.id === don.user_id);
                const items = state.donation_items.filter(
                  (i) => i.donation_id === don.id
                );
                const totalPcs = items.reduce((s, i) => s + i.jumlah_diajukan, 0);
                const canInspect =
                  don.status === "menunggu_penyerahan" ||
                  don.status === "sedang_diperiksa";

                return (
                  <tr key={don.id}>
                    <td className="px-4 py-3 font-mono text-mono-md font-semibold text-light-primary">
                      {don.kode_donasi}
                    </td>
                    <td className="px-4 py-3">{donor?.nama ?? don.user_id}</td>
                    <td className="px-4 py-3 font-mono text-label-md">
                      {formatDate(don.tanggal_donasi)} →{" "}
                      {formatDate(don.batas_penyerahan)}
                    </td>
                    <td className="px-4 py-3 font-mono">{totalPcs} pcs</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={don.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      {canInspect ? (
                        <button
                          type="button"
                          onClick={() => openInspection(don)}
                          className="px-3.5 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-label-md"
                        >
                          {don.status === "sedang_diperiksa"
                            ? "Lanjutkan Periksa"
                            : "Mulai Periksa"}
                        </button>
                      ) : (
                        <span className="font-label text-label-md text-light-on-surface-variant">
                          {don.diperiksa_oleh || "Selesai"}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default function AdminDonasiPage() {
  return (
    <Suspense fallback={<div className="p-6">Memuat daftar donasi...</div>}>
      <AdminDonasiContent />
    </Suspense>
  );
}
