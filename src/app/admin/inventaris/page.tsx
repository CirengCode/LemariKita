"use client";

import React, { useMemo, useState } from "react";
import { useLemariKita } from "@/context/LemariKitaContext";
import {
  CLOTHING_CATEGORIES,
  CLOTHING_CONDITIONS,
  CLOTHING_SIZES,
  formatDateTime,
} from "@/lib/constants";
import { ClothingItem } from "@/lib/types";
import { StatusBadge } from "@/components/StatusBadge";
import { ConfirmModal } from "@/components/ConfirmModal";

export default function AdminInventarisPage() {
  const { state, updateClothingItem, correctStockItem } = useLemariKita();

  const [statusFilter, setStatusFilter] = useState("ALL");
  const [catFilter, setCatFilter] = useState("ALL");
  const [sizeFilter, setSizeFilter] = useState("ALL");
  const [condFilter, setCondFilter] = useState("ALL");
  const [search, setSearch] = useState("");

  const [correctionTarget, setCorrectionTarget] = useState<{
    item: ClothingItem;
    jenis: "koreksi_rusak" | "koreksi_hilang";
  } | null>(null);
  const [correctionReason, setCorrectionReason] = useState("");
  const [catalogToggleTarget, setCatalogToggleTarget] =
    useState<ClothingItem | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const counts = useMemo(() => {
    return {
      tersedia: state.clothing_items.filter(
        (i) => i.status_stok === "tersedia" && !i.nonaktif
      ).length,
      dipesan: state.clothing_items.filter((i) => i.status_stok === "dipesan")
        .length,
      dialokasikan: state.clothing_items.filter(
        (i) => i.status_stok === "dialokasikan"
      ).length,
      dikeluarkan: state.clothing_items.filter(
        (i) => i.status_stok === "dikeluarkan"
      ).length,
    };
  }, [state.clothing_items]);

  const filtered = useMemo(() => {
    return state.clothing_items.filter((i) => {
      if (statusFilter !== "ALL" && i.status_stok !== statusFilter) return false;
      if (catFilter !== "ALL" && i.kategori !== catFilter) return false;
      if (sizeFilter !== "ALL" && i.ukuran !== sizeFilter) return false;
      if (condFilter !== "ALL" && i.label_kondisi !== condFilter) return false;
      if (
        search.trim() &&
        !`${i.id} ${i.nama} ${i.kategori}`
          .toLowerCase()
          .includes(search.trim().toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [state.clothing_items, statusFilter, catFilter, sizeFilter, condFilter, search]);

  const handleConfirmCorrection = () => {
    if (!correctionTarget) return;
    const res = correctStockItem(
      correctionTarget.item.id,
      correctionTarget.jenis,
      correctionReason
    );
    if (res.ok) {
      setFeedback(
        `Koreksi stok manual untuk #${correctionTarget.item.id} berhasil dicatat di Audit Log.`
      );
    }
    setCorrectionTarget(null);
    setCorrectionReason("");
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-headline text-headline-md sm:text-headline-lg text-light-on-surface">
          Inventaris Donasi
        </h1>
      </div>

      {/* Summary per Status (INV-3) */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Tersedia
          </span>
          <p className="font-headline text-headline-md text-success tabular-nums">
            {counts.tersedia} pcs
          </p>
        </div>
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Pending
          </span>
          <p className="font-headline text-headline-md text-warning tabular-nums">
            {counts.dipesan} pcs
          </p>
        </div>
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Dialokasikan
          </span>
          <p className="font-headline text-headline-md text-light-primary tabular-nums">
            {counts.dialokasikan} pcs
          </p>
        </div>
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Habis
          </span>
          <p className="font-headline text-headline-md text-light-on-surface-variant tabular-nums">
            {counts.dikeluarkan} pcs
          </p>
        </div>
      </section>

      {feedback && (
        <div className="p-4 rounded-md bg-success-container text-on-success-container font-body text-body-md">
          {feedback}
        </div>
      )}

      {/* Filter Bar */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari ID (ITM-...) atau nama..."
          className="px-3 py-2 rounded bg-light-surface border border-light-outline-variant font-body text-body-md"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded bg-light-surface border border-light-outline-variant font-body text-body-md"
        >
          <option value="ALL">Semua Status Stok</option>
          <option value="tersedia">Tersedia</option>
          <option value="dipesan">Pending</option>
          <option value="dialokasikan">Dialokasikan</option>
          <option value="dikeluarkan">Habis</option>
        </select>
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
        <select
          value={sizeFilter}
          onChange={(e) => setSizeFilter(e.target.value)}
          className="px-3 py-2 rounded bg-light-surface border border-light-outline-variant font-body text-body-md"
        >
          <option value="ALL">Semua Ukuran</option>
          {CLOTHING_SIZES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <select
          value={condFilter}
          onChange={(e) => setCondFilter(e.target.value)}
          className="px-3 py-2 rounded bg-light-surface border border-light-outline-variant font-body text-body-md"
        >
          <option value="ALL">Semua Kondisi</option>
          {CLOTHING_CONDITIONS.map((k) => (
            <option key={k} value={k}>
              {k}
            </option>
          ))}
        </select>
      </section>

      {/* Inventory Table (INV-3, PSN-1) */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
        <div className="w-full overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface-variant border-b border-light-outline-variant">
              <tr>
                <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                  ID Pcs
                </th>
                <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                  Nama &amp; Kategori
                </th>
                <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                  Kondisi
                </th>
                <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                  Status Stok
                </th>
                <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                  Katalog Rp10.000
                </th>
                <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant text-right">
                  Koreksi Manual
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant font-body text-body-md">
              {filtered.map((item) => (
                <tr key={item.id}>
                  <td className="px-4 py-3 font-mono text-mono-md font-semibold">
                    {item.id}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={item.foto}
                        alt={item.nama}
                        className="w-10 h-10 rounded object-cover border border-light-outline-variant shrink-0"
                      />
                      <div>
                        <p className="font-title text-label-lg text-light-on-surface">
                          {item.nama}
                        </p>
                        <p className="text-label-md text-light-on-surface-variant">
                          {item.kategori} • Ukuran {item.ukuran}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={item.label_kondisi} />
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge
                      status={item.nonaktif ? "ditolak" : item.status_stok}
                      customLabel={item.nonaktif ? "Rusak / Hilang" : undefined}
                    />
                  </td>
                  <td className="px-4 py-3">
                    {item.status_stok === "tersedia" ? (
                      <button
                        type="button"
                        onClick={() => setCatalogToggleTarget(item)}
                        className={`px-3 py-1 rounded font-label text-label-md transition-opacity hover:opacity-85 ${
                          item.tampil_di_katalog
                            ? "bg-success-container text-on-success-container"
                            : "bg-light-surface-variant text-light-on-surface-variant"
                        }`}
                      >
                        {item.tampil_di_katalog ? "Terbit" : "Tersembunyi"}
                      </button>
                    ) : (
                      <span className="text-label-md text-light-on-surface-variant">
                        —
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {item.status_stok === "tersedia" ? (
                      <div className="inline-flex gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setCorrectionTarget({ item, jenis: "koreksi_rusak" })
                          }
                          className="px-2.5 py-1 rounded bg-warning-container text-on-warning-container font-label text-label-sm"
                        >
                          Rusak
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setCorrectionTarget({ item, jenis: "koreksi_hilang" })
                          }
                          className="px-2.5 py-1 rounded bg-error-container text-on-error-container font-label text-label-sm"
                        >
                          Hilang
                        </button>
                      </div>
                    ) : (
                      <span className="text-label-sm text-light-on-surface-variant">
                        {item.catatan || "—"}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Full Immutable Audit Log (INV-4) */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 sm:p-6 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Riwayat Perubahan Stok (Audit Log Permanen)
          </h2>
          <span className="font-label text-label-md text-light-on-surface-variant">
            {state.stock_movements.length} catatan • Tidak dapat diubah/dihapus
          </span>
        </div>
        <div className="w-full overflow-x-auto border border-light-outline-variant rounded-md">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface-variant border-b border-light-outline-variant">
              <tr>
                <th className="px-3 py-2.5 font-label text-label-md">Waktu</th>
                <th className="px-3 py-2.5 font-label text-label-md">Admin / Pelaku</th>
                <th className="px-3 py-2.5 font-label text-label-md">Item</th>
                <th className="px-3 py-2.5 font-label text-label-md">Perubahan</th>
                <th className="px-3 py-2.5 font-label text-label-md">Alasan &amp; Ref</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant font-body text-label-md">
              {state.stock_movements.map((m) => (
                <tr key={m.id}>
                  <td className="px-3 py-2.5 font-mono whitespace-nowrap">
                    {formatDateTime(m.waktu)}
                  </td>
                  <td className="px-3 py-2.5">{m.admin_nama}</td>
                  <td className="px-3 py-2.5 font-mono font-semibold">
                    {m.clothing_item_id}
                  </td>
                  <td className="px-3 py-2.5 font-mono">
                    {m.status_sebelum} → {m.status_sesudah}
                  </td>
                  <td className="px-3 py-2.5">
                    {m.alasan}{" "}
                    <span className="font-mono text-light-primary">
                      ({m.referensi})
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <ConfirmModal
        open={Boolean(catalogToggleTarget)}
        title={
          catalogToggleTarget?.tampil_di_katalog
            ? "Arsipkan / Sembunyikan dari Katalog?"
            : "Terbitkan Kembali ke Katalog?"
        }
        description={
          catalogToggleTarget?.tampil_di_katalog
            ? `Pakaian "${catalogToggleTarget.nama}" (#${catalogToggleTarget.id}) akan disembunyikan dari katalog publik, namun stoknya tetap tersimpan di inventaris pusat.`
            : `Pakaian "${catalogToggleTarget?.nama}" (#${catalogToggleTarget?.id}) akan kembali tampil di katalog publik agar dapat dipesan masyarakat.`
        }
        confirmLabel={
          catalogToggleTarget?.tampil_di_katalog
            ? "Ya, Sembunyikan"
            : "Ya, Terbitkan"
        }
        variant={catalogToggleTarget?.tampil_di_katalog ? "danger" : "primary"}
        onConfirm={() => {
          if (!catalogToggleTarget) return;
          const nextState = !catalogToggleTarget.tampil_di_katalog;
          updateClothingItem(catalogToggleTarget.id, {
            tampil_di_katalog: nextState,
          });
          setFeedback(
            nextState
              ? `Pakaian #${catalogToggleTarget.id} berhasil diterbitkan ke katalog publik.`
              : `Pakaian #${catalogToggleTarget.id} berhasil diarsipkan/disembunyikan dari katalog publik.`
          );
          setCatalogToggleTarget(null);
        }}
        onCancel={() => setCatalogToggleTarget(null)}
      />

      <ConfirmModal
        open={Boolean(correctionTarget)}
        title={`Koreksi Stok Manual (${
          correctionTarget?.jenis === "koreksi_rusak" ? "Rusak" : "Hilang"
        })`}
        description={`Item #${correctionTarget?.item.id} (${correctionTarget?.item.nama}) akan dikeluarkan dari stok tersedia dan dicatat permanen di Audit Log.`}
        confirmLabel="Catat Koreksi Stok"
        variant="danger"
        requireReason
        reasonValue={correctionReason}
        onReasonChange={setCorrectionReason}
        reasonPlaceholder="Tuliskan alasan koreksi stok (wajib)..."
        onConfirm={handleConfirmCorrection}
        onCancel={() => {
          setCorrectionTarget(null);
          setCorrectionReason("");
        }}
      />
    </div>
  );
}
