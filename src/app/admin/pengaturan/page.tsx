"use client";

import React, { useState } from "react";
import { useLemariKita } from "@/context/LemariKitaContext";
import { ShippingRate, SystemSettings } from "@/lib/types";
import { ConfirmModal } from "@/components/ConfirmModal";

export default function AdminPengaturanPage() {
  const { state, updateSettings, saveShippingRates, resetDemoData } =
    useLemariKita();

  const [rates, setRates] = useState<ShippingRate[]>(state.shipping_rates);
  const [settings, setSettings] = useState<SystemSettings>(state.settings);
  const [newReason, setNewReason] = useState("");
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSaveRates = () => {
    saveShippingRates(rates);
    setSavedMsg("Tabel ongkos kirim statis berhasil disimpan.");
    setTimeout(() => setSavedMsg(null), 3000);
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(settings);
    setSavedMsg("Pengaturan Hub, batas donasi, dan kriteria berhasil disimpan.");
    setTimeout(() => setSavedMsg(null), 3000);
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-headline text-headline-md sm:text-headline-lg text-light-on-surface">
          Pengaturan &amp; Ongkir
        </h1>
      </div>

      {savedMsg && (
        <div className="p-4 rounded-md bg-success-container text-on-success-container font-body text-body-md">
          {savedMsg}
        </div>
      )}

      {/* Static Shipping Rates Table (SET-1) */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 sm:p-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Tabel Ongkir Statis
          </h2>
          <button
            type="button"
            onClick={() =>
              setRates((prev) => [
                ...prev,
                {
                  id: `ZONA-${prev.length + 1}`,
                  zona: "Zona Baru",
                  rentang_berat: "0 – 2 kg",
                  tarif: 25000,
                },
              ])
            }
            className="px-4 py-2 rounded bg-light-secondary-container text-light-on-secondary-container border border-light-outline-variant font-label text-label-md"
          >
            + Tambah Zona
          </button>
        </div>

        <div className="w-full overflow-x-auto border border-light-outline-variant rounded-md">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface-variant border-b border-light-outline-variant">
              <tr>
                <th className="px-4 py-3 font-label text-label-md">Zona Pengiriman</th>
                <th className="px-4 py-3 font-label text-label-md">Rentang Berat</th>
                <th className="px-4 py-3 font-label text-label-md">Tarif (Rp)</th>
                <th className="px-4 py-3 font-label text-label-md text-right">Hapus</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {rates.map((r, idx) => (
                <tr key={r.id}>
                  <td className="px-3 py-2">
                    <input
                      type="text"
                      value={r.zona}
                      onChange={(e) =>
                        setRates((prev) =>
                          prev.map((x, i) =>
                            i === idx ? { ...x, zona: e.target.value } : x
                          )
                        )
                      }
                      className="w-full px-2.5 py-1.5 rounded bg-light-surface border border-light-outline-variant font-body text-body-md"
                    />
                  </td>
                  <td className="px-3 py-2">
                    <input
                      type="text"
                      value={r.rentang_berat}
                      onChange={(e) =>
                        setRates((prev) =>
                          prev.map((x, i) =>
                            i === idx
                              ? { ...x, rentang_berat: e.target.value }
                              : x
                          )
                        )
                      }
                      className="w-full px-2.5 py-1.5 rounded bg-light-surface border border-light-outline-variant font-mono text-mono-md"
                    />
                  </td>
                  <td className="px-3 py-2">
                    <input
                      type="number"
                      min={0}
                      step={1000}
                      value={r.tarif}
                      onChange={(e) =>
                        setRates((prev) =>
                          prev.map((x, i) =>
                            i === idx
                              ? { ...x, tarif: Math.max(0, Number(e.target.value) || 0) }
                              : x
                          )
                        )
                      }
                      className="w-32 px-2.5 py-1.5 rounded bg-light-surface border border-light-outline-variant font-mono text-mono-md tabular-nums"
                    />
                  </td>
                  <td className="px-3 py-2 text-right">
                    {rates.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setRates((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="text-error font-label text-label-md hover:underline"
                      >
                        Hapus
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleSaveRates}
            className="px-5 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-lg"
          >
            Simpan Tabel Ongkir
          </button>
        </div>
      </section>

      {/* Hub, Donation Rules, & Rejection Reasons */}
      <form
        onSubmit={handleSaveSettings}
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 sm:p-6 flex flex-col gap-5"
      >
        <h2 className="font-headline text-headline-md text-light-on-surface">
          Lokasi Hub, Parameter Donasi &amp; Alasan Penolakan Baku
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md">Lokasi Pengelolaan (Fiktif)</span>
            <input
              type="text"
              required
              value={settings.lokasi_hub}
              onChange={(e) =>
                setSettings((s) => ({ ...s, lokasi_hub: e.target.value }))
              }
              className="px-3.5 py-2.5 rounded bg-light-surface border border-light-outline-variant font-body text-body-md"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md">Jam Operasional</span>
            <input
              type="text"
              required
              value={settings.jam_operasional}
              onChange={(e) =>
                setSettings((s) => ({ ...s, jam_operasional: e.target.value }))
              }
              className="px-3.5 py-2.5 rounded bg-light-surface border border-light-outline-variant font-body text-body-md"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md">
              Batas Penyerahan Donasi (Hari)
            </span>
            <input
              type="number"
              min={1}
              required
              value={settings.batas_penyerahan_hari}
              onChange={(e) =>
                setSettings((s) => ({
                  ...s,
                  batas_penyerahan_hari: Math.max(1, Number(e.target.value) || 7),
                }))
              }
              className="px-3.5 py-2.5 rounded bg-light-surface border border-light-outline-variant font-mono text-mono-md"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md">
              Hari Pengingat Otomatis
            </span>
            <input
              type="number"
              min={1}
              required
              value={settings.hari_pengingat}
              onChange={(e) =>
                setSettings((s) => ({
                  ...s,
                  hari_pengingat: Math.max(1, Number(e.target.value) || 5),
                }))
              }
              className="px-3.5 py-2.5 rounded bg-light-surface border border-light-outline-variant font-mono text-mono-md"
            />
          </label>
        </div>

        {/* Standardized Rejection Reasons */}
        <div className="flex flex-col gap-2 pt-2 border-t border-light-outline-variant">
          <span className="font-label text-label-md text-light-on-surface">
            Daftar Alasan Penolakan Baku (Pemeriksaan Donasi)
          </span>
          <div className="flex flex-wrap gap-2">
            {settings.alasan_penolakan_baku.map((al, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-surface border border-light-outline-variant font-body text-label-md"
              >
                {al}
                <button
                  type="button"
                  onClick={() =>
                    setSettings((s) => ({
                      ...s,
                      alasan_penolakan_baku: s.alasan_penolakan_baku.filter(
                        (_, i) => i !== idx
                      ),
                    }))
                  }
                  className="text-error font-bold"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={newReason}
              onChange={(e) => setNewReason(e.target.value)}
              placeholder="Tambah alasan penolakan baku..."
              className="flex-1 px-3 py-2 rounded bg-light-surface border border-light-outline-variant font-body text-body-md"
            />
            <button
              type="button"
              onClick={() => {
                if (!newReason.trim()) return;
                setSettings((s) => ({
                  ...s,
                  alasan_penolakan_baku: [
                    ...s.alasan_penolakan_baku,
                    newReason.trim(),
                  ],
                }));
                setNewReason("");
              }}
              className="px-4 py-2 rounded bg-light-secondary-container text-light-on-secondary-container font-label text-label-md"
            >
              Tambah
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-light-outline-variant">
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="px-4 py-2 rounded bg-error-container text-on-error-container font-label text-label-md"
          >
            Reset Data Uji Prototype
          </button>
          <button
            type="submit"
            className="px-5 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-lg"
          >
            Simpan Pengaturan
          </button>
        </div>
      </form>

      <ConfirmModal
        open={confirmReset}
        title="Reset Seluruh Data Uji Prototype?"
        description="Semua perubahan lokal di browser akan dikembalikan ke data awal (seed data SYS-3)."
        confirmLabel="Ya, Reset Data"
        variant="danger"
        onConfirm={() => {
          resetDemoData();
          setConfirmReset(false);
          setSavedMsg("Data uji prototype berhasil dikembalikan ke kondisi awal.");
        }}
        onCancel={() => setConfirmReset(false)}
      />
    </div>
  );
}
