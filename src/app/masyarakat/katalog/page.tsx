"use client";

import React, { useMemo, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLemariKita } from "@/context/LemariKitaContext";
import {
  CLOTHING_CATEGORIES,
  CLOTHING_CONDITIONS,
  CLOTHING_SIZES,
  CONTRIBUTION_PER_PCS,
  formatRupiah,
} from "@/lib/constants";
import { ClothingItem } from "@/lib/types";
import { StatusBadge } from "@/components/StatusBadge";

export default function KatalogPage() {
  const router = useRouter();
  const { state, currentUser, addToCart } = useLemariKita();

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("ALL");
  const [size, setSize] = useState("ALL");
  const [condition, setCondition] = useState("ALL");
  const [availability, setAvailability] = useState("ALL");
  const [selectedItem, setSelectedItem] = useState<ClothingItem | null>(null);
  const [contributionInput, setContributionInput] = useState<string>(
    String(CONTRIBUTION_PER_PCS)
  );
  const [toast, setToast] = useState<{ ok: boolean; text: string } | null>(null);
  const [flyingItem, setFlyingItem] = useState<{
    id: string;
    foto: string;
    startX: number;
    startY: number;
    dx: number;
    dy: number;
    launched: boolean;
  } | null>(null);

  const catalogItems = useMemo(() => {
    return state.clothing_items.filter((item) => {
      if (!item.tampil_di_katalog || item.nonaktif) return false;
      if (item.status_stok !== "tersedia" && item.status_stok !== "dipesan")
        return false;
      if (category !== "ALL" && item.kategori !== category) return false;
      if (size !== "ALL" && item.ukuran !== size) return false;
      if (condition !== "ALL" && item.label_kondisi !== condition) return false;
      if (availability === "tersedia" && item.status_stok !== "tersedia")
        return false;
      if (availability === "dipesan" && item.status_stok !== "dipesan")
        return false;
      if (
        search.trim() &&
        !`${item.nama} ${item.kategori} ${item.id}`
          .toLowerCase()
          .includes(search.trim().toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [state.clothing_items, search, category, size, condition, availability]);

  const cartIds = new Set(state.cart.map((c) => c.clothing_item_id));

  const openItemModal = (item: ClothingItem) => {
    if (item.status_stok !== "tersedia") return;
    if (!currentUser) {
      router.push("/auth");
      return;
    }
    const existing = state.cart.find((c) => c.clothing_item_id === item.id);
    setContributionInput(
      String(existing?.kontribusi ?? CONTRIBUTION_PER_PCS)
    );
    setSelectedItem(item);
  };

  const parsedModalContribution = Number(
    contributionInput.replace(/\D/g, "") || "0"
  );
  const isModalBelowMin = parsedModalContribution < CONTRIBUTION_PER_PCS;

  const handleAdd = (item: ClothingItem, kontribusi: number) => {
    if (!currentUser) {
      setSelectedItem(null);
      router.push("/auth");
      return;
    }
    if (currentUser.role !== "masyarakat") {
      setToast({
        ok: false,
        text: "Pemesanan katalog hanya tersedia untuk akun Masyarakat Umum.",
      });
      return;
    }
    if (kontribusi < CONTRIBUTION_PER_PCS) {
      setToast({
        ok: false,
        text: "Nominal kontribusi minimal Rp10.000 per pakaian.",
      });
      return;
    }
    const res = addToCart(item.id, kontribusi);
    if (!res.ok) {
      setToast({ ok: false, text: res.error || "Gagal menambah ke keranjang." });
    } else {
      // Launch fly-to-cart thumbnail animation toward navbar cart pill
      const startX = window.innerWidth / 2;
      const startY = window.innerHeight / 2;
      const cartEl = document.getElementById("navbar-cart-pill");
      const cartRect = cartEl?.getBoundingClientRect();
      const targetX = cartRect
        ? cartRect.left + cartRect.width / 2
        : window.innerWidth - 140;
      const targetY = cartRect ? cartRect.top + cartRect.height / 2 : 32;

      setSelectedItem(null);
      setFlyingItem({
        id: `${item.id}-${Date.now()}`,
        foto: item.foto,
        startX,
        startY,
        dx: targetX - startX,
        dy: targetY - startY,
        launched: false,
      });
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setFlyingItem((prev) => (prev ? { ...prev, launched: true } : null));
        });
      });
      setTimeout(() => setFlyingItem(null), 580);

      setToast({
        ok: true,
        text: `"${item.nama}" ditambahkan ke keranjang (${formatRupiah(kontribusi)}).`,
      });
    }
    setTimeout(() => setToast(null), 3600);
  };

  return (
    <div className="max-w-7xl w-full mx-auto px-4 sm:px-gutter-lg py-5 sm:py-gutter-xl flex flex-col gap-5 sm:gap-gutter-xl">
      {/* Page Header & Filter Bar (ORD-1) */}
      <section className="flex flex-col gap-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-headline-md sm:text-headline-lg text-light-on-surface">
              Katalog Pakaian Layak Pakai
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Pilih pakaian layak pakai dengan kontribusi sosial mulai dari Rp10.000.
            </p>
          </div>
          <Link
            href={currentUser?.role === "masyarakat" ? "/masyarakat/donasi" : "/auth"}
            className="w-full md:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              volunteer_activism
            </span>
            <span className="font-label text-label-lg">Buat Donasi Baru</span>
          </Link>
        </div>

        {/* Filter Bar */}
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-3.5 sm:p-4 flex flex-col gap-3 transition-shadow duration-200 hover:shadow-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 sm:gap-gutter-md items-end">
            <div className="sm:col-span-2">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">
                  Cari Pakaian
                </span>
                <div className="group relative flex items-center">
                  <span
                    className="material-symbols-outlined absolute left-3 text-light-on-surface-variant text-[20px] pointer-events-none transition-all duration-200 group-hover:text-light-primary/80 group-focus-within:text-light-primary group-focus-within:scale-110"
                    aria-hidden="true"
                  >
                    search
                  </span>
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Cari nama atau jenis pakaian"
                    className={`w-full pl-10 ${search ? "pr-9" : "pr-4"} py-2 rounded border text-light-on-surface placeholder:text-light-on-surface-variant font-body text-body-md transition-all duration-200 hover:border-light-primary/60 focus:border-light-primary focus:ring-2 focus:ring-light-primary/15 focus:bg-light-surface-container-lowest focus:outline-none ${
                      search
                        ? "bg-light-secondary-container/30 border-light-primary/60"
                        : "bg-light-surface border-light-outline-variant"
                    }`}
                  />
                  {search && (
                    <button
                      type="button"
                      onClick={() => setSearch("")}
                      aria-label="Hapus pencarian"
                      className="absolute right-2.5 p-0.5 rounded-full text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-variant transition-colors animate-scale-in"
                    >
                      <span className="material-symbols-outlined text-[16px] block" aria-hidden="true">
                        close
                      </span>
                    </button>
                  )}
                </div>
              </label>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">
                Kategori
              </span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className={`w-full px-3 py-2 rounded border font-body text-body-md cursor-pointer transition-all duration-200 hover:border-light-primary/60 focus:border-light-primary focus:ring-2 focus:ring-light-primary/15 focus:outline-none ${
                  category !== "ALL"
                    ? "bg-light-secondary-container/40 border-light-primary/60 text-light-on-secondary-container font-medium"
                    : "bg-light-surface border-light-outline-variant text-light-on-surface"
                }`}
              >
                <option value="ALL">Semua Kategori</option>
                {CLOTHING_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">
                Ukuran
              </span>
              <select
                value={size}
                onChange={(e) => setSize(e.target.value)}
                className={`w-full px-3 py-2 rounded border font-body text-body-md cursor-pointer transition-all duration-200 hover:border-light-primary/60 focus:border-light-primary focus:ring-2 focus:ring-light-primary/15 focus:outline-none ${
                  size !== "ALL"
                    ? "bg-light-secondary-container/40 border-light-primary/60 text-light-on-secondary-container font-medium"
                    : "bg-light-surface border-light-outline-variant text-light-on-surface"
                }`}
              >
                <option value="ALL">Semua Ukuran</option>
                {CLOTHING_SIZES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">
                Kondisi
              </span>
              <select
                value={condition}
                onChange={(e) => setCondition(e.target.value)}
                className={`w-full px-3 py-2 rounded border font-body text-body-md cursor-pointer transition-all duration-200 hover:border-light-primary/60 focus:border-light-primary focus:ring-2 focus:ring-light-primary/15 focus:outline-none ${
                  condition !== "ALL"
                    ? "bg-light-secondary-container/40 border-light-primary/60 text-light-on-secondary-container font-medium"
                    : "bg-light-surface border-light-outline-variant text-light-on-surface"
                }`}
              >
                <option value="ALL">Semua Kondisi</option>
                {CLOTHING_CONDITIONS.map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">
                Ketersediaan
              </span>
              <select
                value={availability}
                onChange={(e) => setAvailability(e.target.value)}
                className={`w-full px-3 py-2 rounded border font-body text-body-md cursor-pointer transition-all duration-200 hover:border-light-primary/60 focus:border-light-primary focus:ring-2 focus:ring-light-primary/15 focus:outline-none ${
                  availability !== "ALL"
                    ? "bg-light-secondary-container/40 border-light-primary/60 text-light-on-secondary-container font-medium"
                    : "bg-light-surface border-light-outline-variant text-light-on-surface"
                }`}
              >
                <option value="ALL">Semua Status</option>
                <option value="tersedia">Tersedia</option>
                <option value="dipesan">Habis</option>
              </select>
            </label>
          </div>

          {(search.trim() !== "" ||
            category !== "ALL" ||
            size !== "ALL" ||
            condition !== "ALL" ||
            availability !== "ALL") && (
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-light-outline-variant/70 animate-fade-in">
              <span className="font-body text-label-md text-light-on-surface-variant">
                Menampilkan{" "}
                <strong className="font-mono text-light-on-surface tabular-nums">
                  {catalogItems.length}
                </strong>{" "}
                pakaian sesuai filter
              </span>
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setCategory("ALL");
                  setSize("ALL");
                  setCondition("ALL");
                  setAvailability("ALL");
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-surface border border-light-outline-variant text-light-primary hover:bg-light-secondary-container/50 hover:border-light-primary/60 font-label text-label-sm transition-all duration-200 active:scale-95"
              >
                <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                  restart_alt
                </span>
                <span>Reset Filter</span>
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Catalog Grid (2-col on mobile, 3-col on desktop like Stitch!) */}
      {catalogItems.length === 0 ? (
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-10 text-center flex flex-col items-center gap-2 animate-fade-in">
          <span className="material-symbols-outlined text-[36px] text-light-on-surface-variant">
            checkroom
          </span>
          <p className="font-title text-title-md text-light-on-surface">
            Tidak ada pakaian yang sesuai filter
          </p>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Ubah kata kunci pencarian atau reset filter untuk melihat pakaian lainnya.
          </p>
        </div>
      ) : (
        <section
          key={`${category}-${size}-${condition}-${availability}`}
          className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-gutter-lg items-stretch animate-fade-in"
          aria-label="Daftar pakaian katalog"
        >
          {catalogItems.map((item) => {
            const isOrdered = item.status_stok === "dipesan";
            const inCart = cartIds.has(item.id);

            return (
              <article
                key={item.id}
                className={`h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden flex flex-col justify-between ${
                  isOrdered ? "opacity-80" : ""
                }`}
              >
                <div>
                  <button
                    type="button"
                    disabled={isOrdered}
                    onClick={() => openItemModal(item)}
                    className={`w-full text-left relative aspect-square sm:aspect-[4/3] bg-light-surface-container block overflow-hidden ${
                      isOrdered ? "cursor-not-allowed" : "cursor-pointer"
                    }`}
                  >
                    <img
                      src={item.foto}
                      alt={item.nama}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-2 left-2 sm:top-3 sm:left-3">
                      <StatusBadge status={item.label_kondisi} />
                    </span>
                  </button>

                  <div className="p-3 sm:p-4 flex flex-col gap-1">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-1">
                      <button
                        type="button"
                        disabled={isOrdered}
                        onClick={() => openItemModal(item)}
                        className={`text-left font-title text-label-lg sm:text-title-md text-light-on-surface leading-snug ${
                          isOrdered
                            ? "cursor-not-allowed"
                            : "hover:text-light-primary"
                        }`}
                      >
                        {item.nama}
                      </button>
                      <span className="font-mono text-mono-md text-light-primary tabular-nums shrink-0">
                        {formatRupiah(CONTRIBUTION_PER_PCS)}+
                      </span>
                    </div>
                    <p className="font-body text-label-md sm:text-body-md text-light-on-surface-variant">
                      {item.kategori} • Ukuran {item.ukuran}
                    </p>
                    <span className="font-mono text-label-sm text-light-on-surface-variant">
                      #{item.id}
                    </span>
                  </div>
                </div>

                <footer className="px-3 pb-3 sm:px-4 sm:pb-4 pt-1">
                  {isOrdered ? (
                    <button
                      type="button"
                      disabled
                      className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded bg-light-surface-variant text-light-on-surface-variant cursor-not-allowed font-label text-label-md sm:text-label-lg"
                    >
                      Habis
                    </button>
                  ) : inCart ? (
                    <Link
                      href="/masyarakat/keranjang"
                      className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded bg-light-secondary-container text-light-on-secondary-container border border-light-outline-variant font-label text-label-md sm:text-label-lg"
                    >
                      <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                        check
                      </span>
                      <span>Di Keranjang</span>
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        if (!currentUser) {
                          router.push("/auth");
                          return;
                        }
                        openItemModal(item);
                      }}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change font-label text-label-md sm:text-label-lg"
                    >
                      <span className="material-symbols-outlined text-[16px] sm:text-[18px]" aria-hidden="true">
                        add_shopping_cart
                      </span>
                      <span className="hidden sm:inline">Tambah ke Keranjang</span>
                      <span className="sm:hidden">Keranjang</span>
                    </button>
                  )}
                </footer>
              </article>
            );
          })}
        </section>
      )}

      {/* Detail Pakaian Modal — Gumroad-style Fair Price (ORD-2) */}
      {typeof document !== "undefined" &&
        selectedItem &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-[2px] p-4 animate-fade-in"
            role="dialog"
            aria-modal="true"
          >
            <div className="w-full max-w-3xl rounded-lg bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden shadow-lg animate-scale-in max-h-[92vh] overflow-y-auto">
              {/* Banner Image */}
              <div className="relative h-60 sm:h-72 w-full bg-light-background border-b border-light-outline-variant flex items-center justify-center">
                <img
                  src={selectedItem.foto}
                  alt={selectedItem.nama}
                  className="w-full h-full object-contain"
                />
                <button
                  type="button"
                  onClick={() => setSelectedItem(null)}
                  aria-label="Tutup detail"
                  className="absolute top-3 right-3 w-9 h-9 rounded-full bg-light-surface-container-lowest/95 text-light-on-surface flex items-center justify-center border border-light-outline-variant hover:bg-light-surface transition-colors"
                >
                  <span className="material-symbols-outlined text-[18px]">close</span>
                </button>
              </div>

            {/* 2-Column Gumroad-style Split */}
            <div className="grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-light-outline-variant">
              {/* Left Column: Product Info */}
              <div className="md:col-span-7 p-6 flex flex-col gap-4">
                <div className="flex flex-col gap-1">
                  <span className="font-mono text-mono-md text-light-on-surface-variant">
                    #{selectedItem.id}
                  </span>
                  <h2 className="font-headline text-headline-md sm:text-headline-lg text-light-on-surface leading-tight">
                    {selectedItem.nama}
                  </h2>
                </div>

                <div className="flex flex-wrap gap-2">
                  <StatusBadge status={selectedItem.label_kondisi} />
                  <StatusBadge
                    status={selectedItem.status_stok}
                    customLabel={
                      selectedItem.status_stok === "dipesan" ? "Habis" : undefined
                    }
                  />
                </div>

                <dl className="grid grid-cols-3 gap-3 text-body-md border-t border-light-outline-variant pt-4">
                  <div>
                    <dt className="text-light-on-surface-variant text-label-md">Kategori</dt>
                    <dd className="text-light-on-surface font-medium">{selectedItem.kategori}</dd>
                  </div>
                  <div>
                    <dt className="text-light-on-surface-variant text-label-md">Ukuran</dt>
                    <dd className="text-light-on-surface font-medium">{selectedItem.ukuran}</dd>
                  </div>
                  <div>
                    <dt className="text-light-on-surface-variant text-label-md">Stok</dt>
                    <dd className="text-light-on-surface font-mono">1 pcs</dd>
                  </div>
                </dl>
              </div>

              {/* Right Column: Fair-Price Contribution Box */}
              <div className="md:col-span-5 p-6 bg-light-surface/50 flex flex-col justify-between gap-5">
                <div className="flex flex-col gap-4">
                  {/* Price Tag Ribbon */}
                  <div>
                    <span className="inline-flex items-center px-3 py-1 rounded bg-light-secondary-container text-light-on-secondary-container border border-light-outline-variant font-mono text-title-md font-semibold tabular-nums">
                      {formatRupiah(CONTRIBUTION_PER_PCS)}+
                    </span>
                  </div>

                  {selectedItem.status_stok === "tersedia" &&
                  !cartIds.has(selectedItem.id) ? (
                    <div className="flex flex-col gap-2">
                      <label
                        htmlFor="modal-contribution-input"
                        className="font-label text-label-lg text-light-on-surface"
                      >
                        Tentukan nominal kontribusimu:
                      </label>
                      <div
                        className={`flex items-center gap-2.5 px-3 py-2 rounded-md bg-light-surface-container-lowest border transition-colors ${
                          isModalBelowMin
                            ? "border-error ring-1 ring-error"
                            : "border-light-outline-variant focus-within:border-light-primary focus-within:ring-1 focus-within:ring-light-primary"
                        }`}
                      >
                        <span className="w-8 h-8 rounded-full border border-light-outline-variant bg-light-surface flex items-center justify-center font-label text-label-md text-light-on-surface shrink-0">
                          Rp
                        </span>
                        <input
                          id="modal-contribution-input"
                          type="text"
                          inputMode="numeric"
                          value={contributionInput}
                          onChange={(e) =>
                            setContributionInput(e.target.value.replace(/\D/g, ""))
                          }
                          placeholder="10000+"
                          className="w-full bg-transparent font-mono text-title-md text-light-on-surface focus:outline-none tabular-nums"
                        />
                      </div>
                      {isModalBelowMin ? (
                        <p className="font-body text-label-md text-error flex items-center gap-1">
                          <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                            error
                          </span>
                          <span>Nominal kontribusi minimal Rp10.000.</span>
                        </p>
                      ) : (
                        <p className="font-body text-label-md text-light-on-surface-variant">
                          Minimal Rp10.000. Kamu bebas memasukkan lebih untuk mendukung operasional penyaluran.
                        </p>
                      )}
                    </div>
                  ) : selectedItem.status_stok !== "tersedia" ? (
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      Pakaian ini sudah habis dan tidak lagi tersedia untuk dipesan.
                    </p>
                  ) : (
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      Pakaian ini sudah ada di keranjangmu. Kamu masih bisa menyesuaikan nominal kontribusi di halaman keranjang.
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-2">
                  {selectedItem.status_stok === "tersedia" &&
                    !cartIds.has(selectedItem.id) && (
                      <button
                        type="button"
                        disabled={isModalBelowMin}
                        onClick={() =>
                          handleAdd(selectedItem, parsedModalContribution)
                        }
                        className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container disabled:opacity-50 disabled:cursor-not-allowed font-label text-label-lg transition-all duration-200"
                      >
                        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                          add_shopping_cart
                        </span>
                        <span>Tambah ke Keranjang</span>
                      </button>
                    )}

                  {cartIds.has(selectedItem.id) && (
                    <Link
                      href="/masyarakat/keranjang"
                      className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-lg transition-all duration-200"
                    >
                      <span>Lihat di Keranjang</span>
                    </Link>
                  )}

                  {selectedItem.status_stok !== "tersedia" && (
                    <button
                      type="button"
                      disabled
                      className="w-full px-5 py-3 rounded bg-light-surface-variant text-light-on-surface-variant cursor-not-allowed font-label text-label-lg"
                    >
                      Habis
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setSelectedItem(null)}
                    className="w-full px-4 py-2 rounded bg-light-surface-variant text-light-on-surface hover:bg-light-surface-container-highest font-label text-label-md transition-colors"
                  >
                    Tutup
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Flying Thumbnail Animation to Navbar Cart */}
      {typeof document !== "undefined" &&
        flyingItem &&
        createPortal(
          <div
            key={flyingItem.id}
            aria-hidden="true"
            style={{
              left: flyingItem.startX,
              top: flyingItem.startY,
              transform: flyingItem.launched
                ? `translate(calc(-50% + ${flyingItem.dx}px), calc(-50% + ${flyingItem.dy}px)) scale(0.22)`
                : "translate(-50%, -50%) scale(1)",
              opacity: flyingItem.launched ? 0.15 : 1,
              transition:
                "transform 520ms cubic-bezier(0.22, 1, 0.36, 1), opacity 520ms ease-in",
            }}
            className="fixed z-[70] w-20 h-20 rounded-xl overflow-hidden border-2 border-light-primary bg-light-surface-container-lowest shadow-xl pointer-events-none"
          >
            <img
              src={flyingItem.foto}
              alt=""
              className="w-full h-full object-contain"
            />
          </div>,
          document.body
        )}

      {/* Floating Bottom-Right Toast Notification */}
      {typeof document !== "undefined" &&
        toast &&
        createPortal(
          <div
            role="status"
            className={`fixed bottom-5 right-5 z-[60] max-w-sm w-[calc(100%-2.5rem)] px-4 py-3.5 rounded-lg border shadow-lg font-body text-body-md flex items-center justify-between gap-3 animate-toast-in ${
              toast.ok
                ? "bg-light-surface-container-lowest border-success/40 text-light-on-surface"
                : "bg-error-container border-error/40 text-on-error-container"
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className={`material-symbols-outlined text-[20px] shrink-0 ${
                  toast.ok ? "text-success" : "text-error"
                }`}
                aria-hidden="true"
              >
                {toast.ok ? "check_circle" : "error"}
              </span>
              <span className="text-pretty">{toast.text}</span>
            </div>
            {toast.ok && (
              <Link
                href="/masyarakat/keranjang"
                onClick={() => setToast(null)}
                className="font-label text-label-md text-light-primary hover:underline shrink-0"
              >
                Lihat →
              </Link>
            )}
          </div>,
          document.body
        )}
    </div>
  );
}
