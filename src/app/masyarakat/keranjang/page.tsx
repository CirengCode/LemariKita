"use client";

import React, { useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLemariKita } from "@/context/LemariKitaContext";
import {
  CONTRIBUTION_PER_PCS,
  detectShippingRateByAddress,
  formatRupiah,
  validateUploadFile,
} from "@/lib/constants";
import { ClothingItem, DeliveryMethod } from "@/lib/types";
import { StatusBadge } from "@/components/StatusBadge";

export default function KeranjangCheckoutPage() {
  const router = useRouter();
  const {
    state,
    currentUser,
    updateCartItemContribution,
    removeFromCart,
    checkoutOrder,
  } = useLemariKita();

  const [metode, setMetode] = useState<DeliveryMethod>("kirim");
  const [useCustomAddress, setUseCustomAddress] = useState(false);
  const [customAlamat, setCustomAlamat] = useState("");
  const [buktiBayar, setBuktiBayar] = useState("");
  const [error, setError] = useState("");
  const [conflictItems, setConflictItems] = useState<ClothingItem[]>([]);

  if (!currentUser || currentUser.role !== "masyarakat") {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 text-center flex flex-col items-center gap-3">
        <h1 className="font-headline text-headline-md text-light-on-surface">
          Keranjang &amp; Checkout
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant">
          Silakan masuk sebagai Masyarakat Umum untuk melanjutkan checkout.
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

  const profileAddress = [
    currentUser.alamat?.trim(),
    currentUser.kota?.trim() &&
    !currentUser.alamat?.toLowerCase().includes(currentUser.kota.trim().toLowerCase())
      ? currentUser.kota.trim()
      : "",
    currentUser.kode_pos?.trim() &&
    !currentUser.alamat?.includes(currentUser.kode_pos.trim())
      ? currentUser.kode_pos.trim()
      : "",
  ]
    .filter(Boolean)
    .join(", ");

  const usingProfileAddress = !useCustomAddress && Boolean(profileAddress);
  const effectiveAlamat = usingProfileAddress ? profileAddress : customAlamat;

  const cartDetailed = state.cart
    .map((c) => {
      const item = state.clothing_items.find((i) => i.id === c.clothing_item_id);
      if (!item) return null;
      return {
        item,
        kontribusi: Math.round(c.kontribusi ?? CONTRIBUTION_PER_PCS),
      };
    })
    .filter(
      (entry): entry is { item: ClothingItem; kontribusi: number } =>
        Boolean(entry)
    );

  const unavailableInCart = cartDetailed
    .map((e) => e.item)
    .filter((i) => i.status_stok !== "tersedia" || i.nonaktif);

  const hasInvalidContribution = cartDetailed.some(
    (e) => e.kontribusi < CONTRIBUTION_PER_PCS
  );

  const detectedShipping = detectShippingRateByAddress(
    effectiveAlamat,
    state.shipping_rates
  );

  const selectedRate = metode === "kirim" ? detectedShipping.rate : null;

  const totalContribution = cartDetailed.reduce(
    (sum, e) => sum + e.kontribusi,
    0
  );
  const ongkir = selectedRate ? selectedRate.tarif : 0;
  const totalBayar = totalContribution + ongkir;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const check = validateUploadFile(file, true);
    if (!check.ok) {
      setError(check.error || "File bukti bayar tidak valid.");
      return;
    }
    setError("");
    setBuktiBayar(file.name);
  };

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (unavailableInCart.length > 0) {
      setConflictItems(unavailableInCart);
      return;
    }

    if (hasInvalidContribution) {
      setError("Nominal kontribusi untuk setiap pakaian minimal Rp10.000.");
      return;
    }

    if (metode === "kirim" && !effectiveAlamat.trim()) {
      setError("Alamat pengiriman wajib diisi.");
      return;
    }

    const res = checkoutOrder({
      metode_penerimaan: metode,
      alamat_tujuan: metode === "kirim" ? effectiveAlamat.trim() : undefined,
      zona_ongkir_id: selectedRate?.id,
      tambahan_sukarela: 0,
      nominal_bayar: totalBayar,
      bukti_bayar: buktiBayar,
    });

    if (!res.ok) {
      if (res.unavailableItems && res.unavailableItems.length > 0) {
        setConflictItems(res.unavailableItems);
      } else {
        setError(res.error || "Gagal memproses pembayaran.");
      }
      return;
    }

    router.push(`/masyarakat/pesanan?created=${res.orderId}`);
  };

  return (
    <div className="max-w-7xl w-full mx-auto px-4 sm:px-gutter-lg py-5 sm:py-gutter-xl flex flex-col gap-6 sm:gap-gutter-xl">
      {/* Contextual Back Link & Title */}
      <section className="flex flex-col gap-2.5">
        <Link
          href="/masyarakat/katalog"
          className="inline-flex items-center gap-1.5 font-label text-label-lg text-light-primary hover:underline w-fit"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            arrow_back
          </span>
          <span>Kembali ke Katalog Pakaian</span>
        </Link>
        <h1 className="font-headline text-headline-md sm:text-headline-lg text-light-on-surface">
          Keranjang &amp; Pembayaran
        </h1>
      </section>

      {cartDetailed.length === 0 ? (
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-10 text-center flex flex-col items-center gap-3">
          <span className="material-symbols-outlined text-[40px] text-light-on-surface-variant">
            shopping_bag
          </span>
          <h2 className="font-title text-title-lg text-light-on-surface">
            Keranjang Anda masih kosong
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Jelajahi katalog pakaian layak pakai dengan kontribusi sosial mulai dari Rp10.000 per pakaian.
          </p>
          <Link
            href="/masyarakat/katalog"
            className="px-5 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg"
          >
            Buka Katalog
          </Link>
        </div>
      ) : (
        <form
          onSubmit={handleCheckout}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-gutter-xl items-start"
        >
          {/* Left Column (7 cols) */}
          <div className="lg:col-span-7 flex flex-col gap-5 sm:gap-gutter-lg">
            {/* Out-of-stock Notice */}
            {unavailableInCart.length > 0 && (
              <div className="bg-warning-container text-on-warning-container border border-light-outline-variant rounded-md px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span
                    className="material-symbols-outlined text-[20px] mt-0.5 shrink-0"
                    aria-hidden="true"
                  >
                    warning
                  </span>
                  <p className="font-body text-body-md">
                    Ada {unavailableInCart.length} pakaian di keranjang yang sudah habis dan tidak lagi tersedia. Hapus item tersebut agar dapat melanjutkan pembayaran.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => unavailableInCart.forEach((i) => removeFromCart(i.id))}
                  className="px-3.5 py-1.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-md shrink-0 self-end sm:self-center transition-colors"
                >
                  Hapus Item Habis
                </button>
              </div>
            )}

            {/* Cart Items List */}
            <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 sm:p-6 flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2 border-b border-light-outline-variant pb-3">
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Daftar Pakaian di Keranjang
                </h2>
                <span className="font-mono text-mono-md text-light-primary tabular-nums">
                  {cartDetailed.length} item
                </span>
              </div>

              <ul className="divide-y divide-light-outline-variant">
                {cartDetailed.map(({ item, kontribusi }) => {
                  const unavailable = item.status_stok !== "tersedia" || item.nonaktif;
                  const belowMin = kontribusi < CONTRIBUTION_PER_PCS;
                  return (
                    <li
                      key={item.id}
                      className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="flex items-start gap-3.5 min-w-0">
                        <img
                          src={item.foto}
                          alt={item.nama}
                          className="w-16 h-14 sm:w-20 sm:h-16 object-cover rounded border border-light-outline-variant shrink-0"
                        />
                        <div className="flex flex-col gap-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-title text-title-md text-light-on-surface truncate">
                              {item.nama}
                            </h3>
                            {unavailable && <StatusBadge status="dipesan" customLabel="Habis" />}
                          </div>
                          <p className="font-body text-label-md sm:text-body-md text-light-on-surface-variant">
                            {item.kategori} • Ukuran {item.ukuran} • {item.label_kondisi} • #{item.id}
                          </p>
                          <div className="flex flex-col gap-1 pt-1">
                            <div
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-light-surface border w-44 ${
                                belowMin
                                  ? "border-error ring-1 ring-error"
                                  : "border-light-outline-variant focus-within:border-light-primary"
                              }`}
                            >
                              <span className="font-label text-label-md text-light-on-surface-variant">
                                Rp
                              </span>
                              <input
                                type="text"
                                inputMode="numeric"
                                value={kontribusi === 0 ? "" : String(kontribusi)}
                                onChange={(e) =>
                                  updateCartItemContribution(
                                    item.id,
                                    Number(e.target.value.replace(/\D/g, "") || "0")
                                  )
                                }
                                aria-label={`Nominal kontribusi untuk ${item.nama}`}
                                className="w-full bg-transparent font-mono text-mono-md text-light-primary focus:outline-none tabular-nums"
                              />
                            </div>
                            {belowMin && (
                              <span className="font-body text-label-sm text-error">
                                Minimal Rp10.000 agar bisa dibayar.
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        aria-label={`Hapus ${item.nama}`}
                        className="p-2 rounded text-light-on-surface-variant hover:text-error hover:bg-light-surface-variant transition-colors shrink-0 self-end sm:self-center"
                      >
                        <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                          delete
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>

            {/* Delivery Method & Voluntary Contribution (ORD-4) */}
            <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 sm:p-6 flex flex-col gap-4">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Metode Penerimaan &amp; Alamat
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label
                  className={`flex items-start gap-3 p-4 rounded-md border cursor-pointer transition-colors ${
                    metode === "ambil_langsung"
                      ? "border-light-primary bg-light-secondary-container"
                      : "border-light-outline-variant bg-light-surface hover:border-light-primary/50"
                  }`}
                >
                  <input
                    type="radio"
                    name="metode"
                    checked={metode === "ambil_langsung"}
                    onChange={() => setMetode("ambil_langsung")}
                    className="mt-1 shrink-0 accent-light-primary focus:ring-light-primary"
                  />
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <span className="font-label text-label-lg text-light-on-surface">
                      Ambil Langsung di Hub
                    </span>
                    <span className="font-body text-label-md text-light-on-surface-variant">
                      Gratis ongkir • Ambil di Hub Samarinda
                    </span>
                  </div>
                </label>

                <label
                  className={`flex items-start gap-3 p-4 rounded-md border cursor-pointer transition-colors ${
                    metode === "kirim"
                      ? "border-light-primary bg-light-secondary-container"
                      : "border-light-outline-variant bg-light-surface hover:border-light-primary/50"
                  }`}
                >
                  <input
                    type="radio"
                    name="metode"
                    checked={metode === "kirim"}
                    onChange={() => setMetode("kirim")}
                    className="mt-1 shrink-0 accent-light-primary focus:ring-light-primary"
                  />
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <span className="font-label text-label-lg text-light-on-surface">
                      Kirim ke Alamat
                    </span>
                    <span className="font-body text-label-md text-light-on-surface-variant">
                      Ongkir sesuai zona pengiriman
                    </span>
                  </div>
                </label>
              </div>

              {metode === "ambil_langsung" && (
                <div className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface">
                    Lokasi Pengambilan
                  </span>
                  <div className="px-3.5 py-2.5 rounded bg-light-surface border border-light-outline-variant flex items-start gap-2.5">
                    <span
                      className="material-symbols-outlined text-[18px] text-light-primary mt-0.5 shrink-0"
                      aria-hidden="true"
                    >
                      storefront
                    </span>
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <span className="font-body text-body-md text-light-on-surface">
                        {state.settings.lokasi_hub}
                      </span>
                      <span className="font-body text-label-sm text-light-on-surface-variant">
                        Jam operasional: {state.settings.jam_operasional}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {metode === "kirim" && (
                <div className="flex flex-col gap-3">
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-label text-label-md text-light-on-surface">
                        Alamat Pengiriman
                      </span>
                      {profileAddress && (
                        <button
                          type="button"
                          onClick={() => {
                            if (usingProfileAddress) {
                              setUseCustomAddress(true);
                              setCustomAlamat("");
                            } else {
                              setUseCustomAddress(false);
                            }
                          }}
                          className="font-label text-label-sm text-light-primary hover:underline"
                        >
                          {usingProfileAddress ? "Ganti Alamat" : "Gunakan Alamat Profil"}
                        </button>
                      )}
                    </div>

                    {usingProfileAddress ? (
                      <div className="px-3.5 py-2.5 rounded bg-light-surface border border-light-outline-variant flex items-start gap-2.5">
                        <span
                          className="material-symbols-outlined text-[18px] text-light-primary mt-0.5 shrink-0"
                          aria-hidden="true"
                        >
                          location_on
                        </span>
                        <div className="flex flex-col gap-0.5 min-w-0">
                          <span className="font-body text-body-md text-light-on-surface">
                            {profileAddress}
                          </span>
                          <span className="font-body text-label-sm text-light-on-surface-variant">
                            Alamat Utama pada Profil
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col gap-1">
                        <input
                          type="text"
                          required
                          value={customAlamat}
                          onChange={(e) => setCustomAlamat(e.target.value)}
                          placeholder="Alamat tujuan lengkap (sertakan kota/kabupaten)"
                          className="w-full px-3.5 py-2.5 rounded bg-light-surface border border-light-outline-variant text-light-on-surface font-body text-body-md focus:border-light-primary focus:outline-none"
                        />
                        <span className="font-body text-label-sm text-light-on-surface-variant">
                          {profileAddress
                            ? "Alamat ini hanya digunakan untuk pesanan ini."
                            : "Alamat di profil belum diisi. Masukkan alamat pengiriman di sini."}
                        </span>
                      </div>
                    )}
                  </div>

                  {selectedRate && (
                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-label text-label-md text-light-on-surface">
                          Zona Ongkos Kirim
                        </span>
                        <span className="font-body text-label-sm text-light-on-surface-variant">
                          Otomatis sesuai alamat
                        </span>
                      </div>
                      <div className="px-3.5 py-2.5 rounded bg-light-surface border border-light-outline-variant flex items-center justify-between gap-3">
                        <div className="flex items-start gap-2.5 min-w-0">
                          <span
                            className="material-symbols-outlined text-[18px] text-light-primary mt-0.5 shrink-0"
                            aria-hidden="true"
                          >
                            local_shipping
                          </span>
                          <div className="flex flex-col gap-0.5 min-w-0">
                            <span className="font-body text-body-md text-light-on-surface">
                              {selectedRate.zona}
                            </span>
                            <span className="font-body text-label-sm text-light-on-surface-variant">
                              {detectedShipping.matched
                                ? `Estimasi berat ${selectedRate.rentang_berat}`
                                : "Sertakan nama kota/kabupaten di alamat (mis. Samarinda, Balikpapan, Bontang) untuk penentuan zona akurat"}
                            </span>
                          </div>
                        </div>
                        <span className="font-mono text-mono-md text-light-primary tabular-nums shrink-0">
                          {formatRupiah(selectedRate.tarif)}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </section>
          </div>

          {/* Right Column (5 cols): Payment Summary & Simulation (ORD-4, ORD-5) */}
          <aside className="lg:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 sm:p-6 flex flex-col gap-5 lg:sticky lg:top-24">
            <h2 className="font-headline text-headline-md text-light-on-surface border-b border-light-outline-variant pb-3">
              Ringkasan Pembayaran
            </h2>

            {error && (
              <div className="p-3 rounded bg-error-container text-on-error-container font-body text-body-md">
                {error}
              </div>
            )}

            <div className="flex flex-col gap-2.5">
              <div className="flex justify-between font-body text-body-md text-light-on-surface-variant">
                <span>
                  Total kontribusi ({cartDetailed.length} pakaian)
                </span>
                <span className="font-mono tabular-nums">
                  {formatRupiah(totalContribution)}
                </span>
              </div>
              <div className="flex justify-between font-body text-body-md text-light-on-surface-variant">
                <span>
                  Ongkos kirim{" "}
                  {selectedRate ? `(${selectedRate.rentang_berat})` : "(Ambil Langsung)"}
                </span>
                <span className="font-mono tabular-nums">{formatRupiah(ongkir)}</span>
              </div>
              <div className="flex justify-between pt-3 border-t border-light-outline-variant font-title text-title-lg text-light-on-surface">
                <span>Total Pembayaran</span>
                <span className="font-mono text-light-primary tabular-nums">
                  {formatRupiah(totalBayar)}
                </span>
              </div>
            </div>

            <label className="flex flex-col gap-1.5 pt-3 border-t border-light-outline-variant">
              <span className="font-label text-label-md text-light-on-surface">
                Unggah Bukti Bayar (JPG/PNG/PDF, maks 2 MB)
              </span>
              <input
                type="file"
                accept=".jpg,.jpeg,.png,.pdf"
                onChange={handleFileChange}
                className="px-3 py-2 rounded bg-light-surface border border-dashed border-light-outline-variant font-body text-label-md"
              />
              {buktiBayar && (
                <span className="font-mono text-label-sm text-light-on-surface-variant">
                  File: {buktiBayar}
                </span>
              )}
            </label>

            <button
              type="submit"
              disabled={
                currentUser.status_akun === "ditangguhkan" ||
                hasInvalidContribution
              }
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                payments
              </span>
              <span className="font-label text-label-lg">
                Bayar
              </span>
            </button>
          </aside>
        </form>
      )}

      {/* Stock Conflict Popup (ORD-6) */}
      {conflictItems.length > 0 &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-[2px] p-4 animate-fade-in"
            role="dialog"
            aria-modal="true"
          >
            <div className="w-full max-w-md rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col gap-4 shadow-lg animate-scale-in">
              <div className="flex items-start gap-3">
                <span className="material-symbols-outlined text-error text-[24px]">
                  inventory
                </span>
                <div>
                  <h3 className="font-headline text-headline-md text-light-on-surface">
                    Pakaian Sudah Habis
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant mt-1">
                    Pesanan tidak dibuat karena item berikut tidak lagi tersedia. Silakan hapus item tersebut dari keranjang lalu coba lagi:
                  </p>
                </div>
              </div>
              <ul className="list-disc pl-6 space-y-1 font-body text-body-md text-error">
                {conflictItems.map((i) => (
                  <li key={i.id}>
                    {i.nama} (#{i.id})
                  </li>
                ))}
              </ul>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    conflictItems.forEach((i) => removeFromCart(i.id));
                    setConflictItems([]);
                  }}
                  className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-lg"
                >
                  Hapus Item Habis dari Keranjang
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
