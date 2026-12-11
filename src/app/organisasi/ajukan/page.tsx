"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useLemariKita, NewAssistanceItemInput } from "@/context/LemariKitaContext";
import {
  CLOTHING_CATEGORIES,
  CLOTHING_SIZES,
  formatRupiah,
  PCS_PER_DOZEN,
  validateUploadFile,
} from "@/lib/constants";
import { ClothingCategory, DeliveryMethod } from "@/lib/types";

function AjukanBantuanContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const copyId = searchParams.get("copy");

  const { state, currentUser, currentOrg, getOrgBlockReason, submitAssistanceRequest } =
    useLemariKita();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [jenisMusibah, setJenisMusibah] = useState("");
  const [lokasi, setLokasi] = useState("");
  const [tanggalKejadian, setTanggalKejadian] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [jumlahKorban, setJumlahKorban] = useState(50);

  const [items, setItems] = useState<NewAssistanceItemInput[]>([
    { kategori: "Kaos", ukuran: "L", jumlah_diminta_lusin: 1 },
    { kategori: "Jaket & Luaran", ukuran: "L", jumlah_diminta_lusin: 1 },
  ]);

  const [alasan, setAlasan] = useState("");
  const [dokumentasi, setDokumentasi] = useState("surat_posko_kejadian.pdf");
  const [metode, setMetode] = useState<DeliveryMethod>("ambil_langsung");
  const [alamatPengiriman, setAlamatPengiriman] = useState(currentOrg?.alamat || "");
  const [zonaId, setZonaId] = useState(state.shipping_rates[0]?.id || "ZONA-A");
  const [nominalOngkir, setNominalOngkir] = useState("");
  const [buktiOngkir, setBuktiOngkir] = useState("");
  const [error, setError] = useState("");

  // ORG-9: Copy from previous request
  useEffect(() => {
    if (!copyId) return;
    const oldReq = state.assistance_requests.find((r) => r.id === copyId);
    if (!oldReq) return;
    setJenisMusibah(oldReq.jenis_musibah);
    setLokasi(oldReq.lokasi);
    setJumlahKorban(oldReq.jumlah_korban);
    setAlasan(oldReq.alasan);
    setMetode(oldReq.metode_penerimaan);
    const oldDetails = state.assistance_details.filter(
      (d) => d.request_id === copyId
    );
    if (oldDetails.length > 0) {
      setItems(
        oldDetails.map((d) => ({
          kategori: d.kategori,
          ukuran: d.ukuran,
          jumlah_diminta_lusin: d.jumlah_diminta_lusin,
        }))
      );
    }
  }, [copyId, state.assistance_requests, state.assistance_details]);

  if (!currentUser || currentUser.role !== "organisasi" || !currentOrg) {
    return (
      <div className="py-12 text-center">
        <p className="font-body text-body-md text-light-on-surface-variant">
          Silakan masuk sebagai Organisasi Sosial terlebih dahulu.
        </p>
      </div>
    );
  }

  const blockReason = getOrgBlockReason(currentOrg.id);
  const selectedRate =
    metode === "kirim"
      ? state.shipping_rates.find((r) => r.id === zonaId) ??
        state.shipping_rates[0]
      : null;
  const ongkir = selectedRate ? selectedRate.tarif : 0;

  const getStockCount = (kat: ClothingCategory, uk: string) => {
    return state.clothing_items.filter(
      (i) =>
        i.status_stok === "tersedia" &&
        !i.nonaktif &&
        i.kategori === kat &&
        (i.ukuran === uk || uk === "All Size")
    ).length;
  };

  const getStockIndicator = (available: number, requestedPcs: number) => {
    if (available === 0) {
      return {
        label: `Habis (0 pcs)`,
        className: "bg-error-container text-on-error-container",
      };
    }
    if (available < requestedPcs) {
      return {
        label: `Terbatas (${available} pcs)`,
        className: "bg-warning-container text-on-warning-container",
      };
    }
    return {
      label: `Cukup (${available} pcs)`,
      className: "bg-success-container text-on-success-container",
    };
  };

  const handleDocUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: (v: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const check = validateUploadFile(file, true);
    if (!check.ok) {
      setError(check.error || "Berkas tidak valid.");
      return;
    }
    setError("");
    setter(file.name);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const res = submitAssistanceRequest({
      jenis_musibah: jenisMusibah,
      lokasi,
      tanggal_kejadian: tanggalKejadian,
      jumlah_korban: jumlahKorban,
      alasan,
      dokumentasi,
      metode_penerimaan: metode,
      alamat_pengiriman: metode === "kirim" ? alamatPengiriman : undefined,
      zona_ongkir_id: selectedRate?.id,
      nominal_ongkir_bayar:
        metode === "kirim" ? Number(nominalOngkir.replace(/\D/g, "")) : 0,
      bukti_bayar_ongkir: buktiOngkir,
      items,
    });
    if (!res.ok) {
      setError(res.error || "Gagal mengirim pengajuan bantuan.");
      return;
    }
    router.push(`/organisasi/riwayat?created=${res.requestId}`);
  };

  const totalRequestedPcs = items.reduce(
    (s, i) => s + i.jumlah_diminta_lusin * PCS_PER_DOZEN,
    0
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-headline text-headline-md sm:text-headline-lg text-light-on-surface">
          Ajukan Bantuan
        </h1>
      </div>

      {/* ORG-3 Pending Banner */}
      {blockReason && (
        <div className="bg-warning-container border border-light-outline-variant rounded-md p-5 flex flex-col gap-3">
          <div className="flex items-start gap-3">
            <span className="material-symbols-outlined text-on-warning-container text-[22px]">
              schedule
            </span>
            <div>
              <h2 className="font-title text-title-md text-on-warning-container">
                Pengajuan Baru Pending
              </h2>
              <p className="font-body text-body-md text-on-warning-container mt-0.5">
                {blockReason}
              </p>
            </div>
          </div>
          <Link
            href="/organisasi/riwayat"
            className="w-fit px-4 py-2 rounded bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-label text-label-md"
          >
            Buka Riwayat &amp; Bukti Penyaluran
          </Link>
        </div>
      )}

      {/* Stepper Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { num: 1 as const, label: "1. Info Kejadian" },
          { num: 2 as const, label: "2. Kebutuhan Lusin" },
          { num: 3 as const, label: "3. Dokumentasi & Kirim" },
        ].map((s) => (
          <button
            key={s.num}
            type="button"
            onClick={() => setStep(s.num)}
            className={`px-3.5 py-1.5 rounded-full font-label text-label-md transition-colors ${
              step === s.num
                ? "bg-light-primary text-light-on-primary"
                : step > s.num
                ? "bg-success-container text-on-success-container"
                : "bg-light-surface-variant text-light-on-surface-variant"
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="p-4 rounded bg-error-container text-on-error-container font-body text-body-md">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 sm:p-6 flex flex-col gap-6"
      >
        {/* STEP 1: Info Kejadian */}
        {step === 1 && (
          <div className="flex flex-col gap-4">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Langkah 1: Informasi Kejadian / Musibah
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">
                  Jenis Musibah / Bencana
                </span>
                <input
                  type="text"
                  required
                  value={jenisMusibah}
                  onChange={(e) => setJenisMusibah(e.target.value)}
                  placeholder="Contoh: Banjir Bandang, Kebakaran, Longsor"
                  className="px-3.5 py-2.5 rounded bg-light-surface border border-light-outline-variant font-body text-body-md"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">
                  Lokasi Kejadian
                </span>
                <input
                  type="text"
                  required
                  value={lokasi}
                  onChange={(e) => setLokasi(e.target.value)}
                  placeholder="Kecamatan, Kabupaten/Kota"
                  className="px-3.5 py-2.5 rounded bg-light-surface border border-light-outline-variant font-body text-body-md"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">
                  Tanggal Kejadian
                </span>
                <input
                  type="date"
                  required
                  value={tanggalKejadian}
                  onChange={(e) => setTanggalKejadian(e.target.value)}
                  className="px-3.5 py-2.5 rounded bg-light-surface border border-light-outline-variant font-mono text-mono-md"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">
                  Perkiraan Jumlah Korban / Keluarga
                </span>
                <input
                  type="number"
                  min={1}
                  required
                  value={jumlahKorban}
                  onChange={(e) =>
                    setJumlahKorban(Math.max(1, Number(e.target.value) || 1))
                  }
                  className="px-3.5 py-2.5 rounded bg-light-surface border border-light-outline-variant font-mono text-mono-md tabular-nums"
                />
              </label>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-5 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg"
              >
                Lanjut ke Kebutuhan Lusin →
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: Kebutuhan Lusin */}
        {step === 2 && (
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Langkah 2: Kebutuhan Pakaian (Satuan Lusin)
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  1 lusin = 12 pcs. Indikator stok diperbarui otomatis dari inventaris pusat.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setItems((prev) => [
                    ...prev,
                    { kategori: "Atasan & Kemeja", ukuran: "M", jumlah_diminta_lusin: 1 },
                  ])
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-light-secondary-container text-light-on-secondary-container border border-light-outline-variant font-label text-label-md"
              >
                <span className="material-symbols-outlined text-[16px]">add</span>
                <span>Tambah Baris</span>
              </button>
            </div>

            <div className="flex flex-col gap-3">
              {items.map((row, idx) => {
                const pcs = row.jumlah_diminta_lusin * PCS_PER_DOZEN;
                const avail = getStockCount(row.kategori, row.ukuran);
                const indicator = getStockIndicator(avail, pcs);

                return (
                  <div
                    key={idx}
                    className="p-4 rounded bg-light-surface border border-light-outline-variant grid grid-cols-1 sm:grid-cols-12 gap-3 items-center"
                  >
                    <div className="sm:col-span-4">
                      <label className="flex flex-col gap-1">
                        <span className="font-label text-label-sm text-light-on-surface-variant">
                          Kategori
                        </span>
                        <select
                          value={row.kategori}
                          onChange={(e) =>
                            setItems((prev) =>
                              prev.map((it, i) =>
                                i === idx
                                  ? { ...it, kategori: e.target.value as ClothingCategory }
                                  : it
                              )
                            )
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
                    </div>

                    <div className="sm:col-span-2">
                      <label className="flex flex-col gap-1">
                        <span className="font-label text-label-sm text-light-on-surface-variant">
                          Ukuran
                        </span>
                        <select
                          value={row.ukuran}
                          onChange={(e) =>
                            setItems((prev) =>
                              prev.map((it, i) =>
                                i === idx ? { ...it, ukuran: e.target.value } : it
                              )
                            )
                          }
                          className="px-3 py-2 rounded bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md"
                        >
                          {CLOTHING_SIZES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="flex flex-col gap-1">
                        <span className="font-label text-label-sm text-light-on-surface-variant">
                          Lusin
                        </span>
                        <input
                          type="number"
                          min={1}
                          max={20}
                          value={row.jumlah_diminta_lusin}
                          onChange={(e) =>
                            setItems((prev) =>
                              prev.map((it, i) =>
                                i === idx
                                  ? {
                                      ...it,
                                      jumlah_diminta_lusin: Math.max(
                                        1,
                                        Number(e.target.value) || 1
                                      ),
                                    }
                                  : it
                              )
                            )
                          }
                          className="px-3 py-2 rounded bg-light-surface-container-lowest border border-light-outline-variant font-mono text-mono-md tabular-nums"
                        />
                      </label>
                    </div>

                    <div className="sm:col-span-3 flex flex-col gap-1">
                      <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                        = {pcs} pcs
                      </span>
                      <span
                        className={`w-fit px-2.5 py-0.5 rounded-full font-label text-label-sm ${indicator.className}`}
                      >
                        {indicator.label}
                      </span>
                    </div>

                    <div className="sm:col-span-1 flex justify-end">
                      {items.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setItems((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="p-2 text-light-on-surface-variant hover:text-error"
                        >
                          <span className="material-symbols-outlined text-[18px]">
                            delete
                          </span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-4 py-2 rounded bg-light-surface-variant text-light-on-surface font-label text-label-lg"
              >
                ← Kembali
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="px-5 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg"
              >
                Lanjut ke Dokumentasi ({totalRequestedPcs} pcs) →
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: Dokumentasi, Metode Penerimaan, & Tinjau */}
        {step === 3 && (
          <div className="flex flex-col gap-4">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Langkah 3: Dokumentasi, Metode Penerimaan &amp; Kirim
            </h2>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">
                Alasan &amp; Keterangan Kebutuhan
              </span>
              <textarea
                rows={3}
                required
                value={alasan}
                onChange={(e) => setAlasan(e.target.value)}
                placeholder="Jelaskan kondisi lapangan dan rencana penyaluran kepada korban..."
                className="px-3.5 py-2.5 rounded bg-light-surface border border-light-outline-variant font-body text-body-md"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">
                Unggah Dokumentasi Kejadian / Surat Posko (JPG/PNG/PDF, maks 2 MB)
              </span>
              <input
                type="file"
                accept=".jpg,.jpeg,.png,.pdf"
                onChange={(e) => handleDocUpload(e, setDokumentasi)}
                className="px-3 py-2 rounded bg-light-surface border border-dashed border-light-outline-variant font-body text-label-md"
              />
              <span className="font-mono text-label-sm text-light-on-surface-variant">
                Berkas terpilih: {dokumentasi}
              </span>
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <label
                className={`p-3.5 rounded border cursor-pointer flex items-start gap-2.5 ${
                  metode === "ambil_langsung"
                    ? "border-light-primary bg-light-secondary-container"
                    : "border-light-outline-variant bg-light-surface"
                }`}
              >
                <input
                  type="radio"
                  name="org_metode"
                  checked={metode === "ambil_langsung"}
                  onChange={() => setMetode("ambil_langsung")}
                  className="mt-0.5"
                />
                <div>
                  <span className="font-label text-label-lg block">
                    Ambil Langsung di Hub
                  </span>
                  <span className="font-body text-label-md text-light-on-surface-variant">
                    Gratis biaya (Rp0)
                  </span>
                </div>
              </label>

              <label
                className={`p-3.5 rounded border cursor-pointer flex items-start gap-2.5 ${
                  metode === "kirim"
                    ? "border-light-primary bg-light-secondary-container"
                    : "border-light-outline-variant bg-light-surface"
                }`}
              >
                <input
                  type="radio"
                  name="org_metode"
                  checked={metode === "kirim"}
                  onChange={() => setMetode("kirim")}
                  className="mt-0.5"
                />
                <div>
                  <span className="font-label text-label-lg block">
                    Dikirim ke Alamat Posko
                  </span>
                  <span className="font-body text-label-md text-light-on-surface-variant">
                    Pakaian gratis, organisasi menanggung ongkir saja
                  </span>
                </div>
              </label>
            </div>

            {metode === "kirim" && (
              <div className="p-4 rounded bg-light-surface border border-light-outline-variant flex flex-col gap-3">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md">Zona Ongkir Statis</span>
                  <select
                    value={zonaId}
                    onChange={(e) => setZonaId(e.target.value)}
                    className="px-3 py-2 rounded bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md"
                  >
                    {state.shipping_rates.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.zona} — {formatRupiah(r.tarif)}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md">Alamat Pengiriman</span>
                  <input
                    type="text"
                    required
                    value={alamatPengiriman}
                    onChange={(e) => setAlamatPengiriman(e.target.value)}
                    className="px-3 py-2 rounded bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <div className="flex justify-between">
                    <span className="font-label text-label-md">
                      Pembayaran Ongkir ({formatRupiah(ongkir)})
                    </span>
                    <button
                      type="button"
                      onClick={() => setNominalOngkir(String(ongkir))}
                      className="font-label text-label-sm text-light-primary hover:underline"
                    >
                      Isi Nominal Pas
                    </button>
                  </div>
                  <input
                    type="text"
                    required
                    value={nominalOngkir}
                    onChange={(e) => setNominalOngkir(e.target.value)}
                    placeholder={String(ongkir)}
                    className="px-3 py-2 rounded bg-light-surface-container-lowest border border-light-outline-variant font-mono text-mono-md"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md">
                    Bukti Bayar Ongkir
                  </span>
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.pdf"
                    onChange={(e) => handleDocUpload(e, setBuktiOngkir)}
                    className="px-3 py-1.5 rounded bg-light-surface-container-lowest border border-dashed border-light-outline-variant font-body text-label-md"
                  />
                </label>
              </div>
            )}

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-4 py-2 rounded bg-light-surface-variant text-light-on-surface font-label text-label-lg"
              >
                ← Kembali
              </button>
              <button
                type="submit"
                disabled={Boolean(blockReason)}
                className="px-6 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-lg disabled:opacity-50"
              >
                Kirim Pengajuan Bantuan
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}

export default function AjukanBantuanPage() {
  return (
    <Suspense fallback={<div className="p-6 font-body text-body-md">Memuat formulir...</div>}>
      <AjukanBantuanContent />
    </Suspense>
  );
}
