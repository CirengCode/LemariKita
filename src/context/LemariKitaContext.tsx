"use client";

import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import { INITIAL_STATE } from "@/lib/seed-data";
import {
  addDaysIso,
  CONTRIBUTION_PER_PCS,
  daysBetween,
  getEffectiveTodayIso,
  getSimulatedDayOffset,
  PCS_PER_DOZEN,
  SIMULATED_DAY_OFFSET_KEY,
} from "@/lib/constants";
import {
  getClothingSvgDataUri,
  getEvidenceSvgDataUri,
} from "@/lib/clothing-visuals";
import {
  AssistanceRequest,
  CartItem,
  ClothingCategory,
  ClothingCondition,
  ClothingItem,
  DeliveryMethod,
  DonationStatus,
  LemariKitaState,
  OrderStatus,
  Organization,
  ShippingRate,
  StockMovement,
  StockStatus,
  SystemSettings,
  User,
  VerificationStatus,
} from "@/lib/types";

const STORAGE_KEY = "lemarikita_kaltim_v3";
const TAB_SESSION_KEY = "lemarikita_tab_session_v1";

interface TabSession {
  currentUserId: string | null;
  cart: CartItem[];
}

function readLatestSharedState(): LemariKitaState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as LemariKitaState;
    if (parsed && Array.isArray(parsed.users) && parsed.settings) {
      return parsed;
    }
  } catch {
    // Ignore storage read errors
  }
  return null;
}

export interface NewDonationItemInput {
  kategori: ClothingCategory;
  ukuran: string;
  jumlah_diajukan: number;
  kondisi_donatur: ClothingCondition;
  foto?: string;
  catatan_item?: string;
}

export interface NewAssistanceItemInput {
  kategori: ClothingCategory;
  ukuran: string;
  jumlah_diminta_lusin: number;
}

export interface InspectionItemInput {
  itemId: string;
  jumlah_diterima: number;
  label_kondisi_admin: ClothingCondition;
  hasil_pemeriksaan: "diterima" | "diterima_sebagian" | "ditolak";
  alasan_penolakan?: string;
  catatan_admin?: string;
  nama_prefix?: string;
}

interface LemariKitaContextValue {
  state: LemariKitaState;
  currentToday: string;
  currentUser: User | null;
  currentOrg: Organization | null;
  hydrated: boolean;
  // Auth
  login: (email: string, password: string) => { ok: boolean; error?: string; role?: User["role"] };
  logout: () => void;
  switchDemoUser: (userId: string) => void;
  resetPassword: (data: {
    email: string;
    nomor_telepon: string;
    kata_sandi_baru: string;
  }) => { ok: boolean; error?: string };
  registerMasyarakat: (data: {
    nama: string;
    email: string;
    nomor_telepon: string;
    kata_sandi: string;
    alamat: string;
  }) => { ok: boolean; error?: string };
  registerOrganisasi: (data: {
    nama_organisasi: string;
    penanggung_jawab: string;
    email: string;
    kontak_resmi: string;
    alamat: string;
    deskripsi: string;
    kata_sandi: string;
    jenis_dokumen: string;
    file_dokumen: string;
  }) => { ok: boolean; error?: string };
  updateProfile: (data: {
    nama: string;
    nomor_telepon: string;
    alamat: string;
    kota?: string;
    kode_pos?: string;
    jenis_kelamin?: "Laki-laki" | "Perempuan" | "";
    tanggal_lahir?: string;
    foto_profil?: string;
  }) => void;
  updateOrganizationProfile: (data: {
    nama_organisasi: string;
    alamat: string;
    kontak_resmi: string;
    penanggung_jawab: string;
    deskripsi: string;
  }) => void;
  // Masyarakat — Donasi
  submitDonation: (
    catatan: string,
    items: NewDonationItemInput[]
  ) => { ok: boolean; kode_donasi?: string; error?: string };
  resubmitExpiredDonation: (donationId: string) => { ok: boolean; kode_donasi?: string; error?: string };
  // Masyarakat — Keranjang & Pesanan
  addToCart: (
    clothingItemId: string,
    kontribusi?: number
  ) => { ok: boolean; error?: string };
  updateCartItemContribution: (
    clothingItemId: string,
    kontribusi: number
  ) => void;
  removeFromCart: (clothingItemId: string) => void;
  checkoutOrder: (data: {
    metode_penerimaan: DeliveryMethod;
    alamat_tujuan?: string;
    zona_ongkir_id?: string;
    tambahan_sukarela: number;
    nominal_bayar: number;
    bukti_bayar?: string;
  }) => {
    ok: boolean;
    orderId?: string;
    error?: string;
    unavailableItems?: ClothingItem[];
  };
  cancelOrderByUser: (orderId: string) => { ok: boolean; error?: string };
  // Organisasi
  getOrgBlockReason: (orgId: string) => string | null;
  submitAssistanceRequest: (data: {
    jenis_musibah: string;
    lokasi: string;
    tanggal_kejadian: string;
    jumlah_korban: number;
    alasan: string;
    dokumentasi: string;
    metode_penerimaan: DeliveryMethod;
    alamat_pengiriman?: string;
    zona_ongkir_id?: string;
    nominal_ongkir_bayar?: number;
    bukti_bayar_ongkir?: string;
    items: NewAssistanceItemInput[];
  }) => { ok: boolean; requestId?: string; error?: string };
  respondAssistanceAdjustment: (
    requestId: string,
    accept: boolean
  ) => { ok: boolean; error?: string };
  confirmAssistanceReceipt: (data: {
    request_id: string;
    tanggal_penyerahan: string;
    jumlah_diterima: number;
    penerima: string;
    catatan_selisih?: string;
    dokumentasi?: string;
  }) => { ok: boolean; error?: string };
  submitDistributionEvidence: (data: {
    distribution_id: string;
    request_id: string;
    foto_kegiatan: string;
    tanggal: string;
    lokasi: string;
    jumlah_disalurkan: number;
    laporan: string;
  }) => { ok: boolean; error?: string };
  // Admin
  toggleUserStatus: (userId: string, alasan?: string) => void;
  verifyOrganization: (
    orgId: string,
    status: VerificationStatus,
    alasan?: string
  ) => void;
  startDonationInspection: (donationId: string) => void;
  inspectDonation: (
    donationId: string,
    results: InspectionItemInput[]
  ) => { ok: boolean; createdCount: number };
  updateClothingItem: (itemId: string, patch: Partial<ClothingItem>) => void;
  correctStockItem: (
    itemId: string,
    jenis: "koreksi_rusak" | "koreksi_hilang",
    alasan: string
  ) => { ok: boolean; error?: string };
  confirmOrderPayment: (orderId: string) => void;
  rejectOrderPayment: (orderId: string, alasan: string) => void;
  updateOrderStatus: (
    orderId: string,
    status: OrderStatus,
    extra?: { kurir?: string; nomor_resi?: string; alasan_batal?: string }
  ) => void;
  reviewAssistanceRequest: (data: {
    requestId: string;
    decision: "sedang_ditinjau" | "disetujui" | "disetujui_dengan_penyesuaian" | "ditolak";
    alasan_admin?: string;
    adjustedDetails?: { detailId: string; jumlah_disetujui_pcs: number }[];
  }) => { ok: boolean; error?: string };
  allocateAndHandoverAssistance: (data: {
    requestId: string;
    kurir?: string;
    nomor_resi?: string;
  }) => { ok: boolean; error?: string };
  verifyDistributionEvidence: (
    evidenceId: string,
    decision: "diterima" | "perlu_perbaikan",
    catatan_admin?: string
  ) => void;
  updateSettings: (settings: SystemSettings) => void;
  saveShippingRates: (rates: ShippingRate[]) => void;
  resetDemoData: () => void;
}

const LemariKitaContext = createContext<LemariKitaContextValue | null>(null);

function todayIso(): string {
  return getEffectiveTodayIso();
}

function nowIso(): string {
  return new Date().toISOString().slice(0, 19);
}

function genId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
}

export function LemariKitaProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<LemariKitaState>(INITIAL_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [dayOffset, setDayOffset] = useState(0);
  const skipNextBroadcastRef = useRef(false);

  const currentToday = getEffectiveTodayIso(dayOffset);

  // Hydrate + evaluate expired donations (DON-4)
  useEffect(() => {
    try {
      const initialOffset = getSimulatedDayOffset();
      setDayOffset(initialOffset);
      const parsed = readLatestSharedState();
      const loaded: LemariKitaState = parsed ?? INITIAL_STATE;
      const today = getEffectiveTodayIso(initialOffset);
      const updatedDonations = loaded.clothing_donations.map((d) => {
        if (
          d.status === "menunggu_penyerahan" &&
          daysBetween(d.batas_penyerahan, today) > 0
        ) {
          return { ...d, status: "kedaluwarsa" as DonationStatus };
        }
        return d;
      });
      // Migrasi otomatis placeholder SVG lama ke foto studio/dokumentasi terbaru
      const migratedClothing = loaded.clothing_items.map((item) =>
        item.foto.startsWith("data:image/svg+xml")
          ? { ...item, foto: getClothingSvgDataUri(item.kategori, item.nama) }
          : item
      );
      const migratedDonationItems = loaded.donation_items.map((item) =>
        item.foto && item.foto.startsWith("data:image/svg+xml")
          ? {
              ...item,
              foto: getClothingSvgDataUri(item.kategori, item.catatan_item || item.kategori),
            }
          : item
      );
      const migratedEvidences = loaded.distribution_evidences.map((ev) =>
        ev.foto_kegiatan.startsWith("data:image/svg+xml")
          ? { ...ev, foto_kegiatan: getEvidenceSvgDataUri(ev.lokasi) }
          : ev
      );

      // Sesi login & keranjang per-tab (agar 2 tab di browser yang sama bisa login akun berbeda)
      let tabUserId = loaded.currentUserId;
      let tabCart = loaded.cart;
      try {
        const rawTab = sessionStorage.getItem(TAB_SESSION_KEY);
        if (rawTab) {
          const parsedTab = JSON.parse(rawTab) as TabSession;
          const validUser =
            parsedTab.currentUserId &&
            loaded.users.some((u) => u.id === parsedTab.currentUserId);
          tabUserId = validUser ? parsedTab.currentUserId : null;
          tabCart = Array.isArray(parsedTab.cart) ? parsedTab.cart : [];
        }
      } catch {
        // Ignore sessionStorage errors
      }

      skipNextBroadcastRef.current = true;
      setState({
        ...loaded,
        currentUserId: tabUserId,
        cart: tabCart,
        clothing_donations: updatedDonations,
        clothing_items: migratedClothing,
        donation_items: migratedDonationItems,
        distribution_evidences: migratedEvidences,
      });
    } catch {
      setState(INITIAL_STATE);
    } finally {
      setHydrated(true);
    }
  }, []);

  // Sinkronisasi real-time antar-tab di browser yang sama (stok, pesanan, donasi, bantuan)
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEY || !e.newValue) return;
      try {
        const incoming = JSON.parse(e.newValue) as LemariKitaState;
        if (!incoming || !Array.isArray(incoming.users) || !incoming.settings) {
          return;
        }
        skipNextBroadcastRef.current = true;
        setState((prev) => ({
          ...incoming,
          // Pertahankan sesi login & keranjang milik tab ini sendiri
          currentUserId: prev.currentUserId,
          cart: prev.cart,
        }));
      } catch {
        // Ignore malformed cross-tab payloads
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  // Helper testing tersembunyi di Browser Console: simulasiHari(8) / simulasiHari(0)
  useEffect(() => {
    const win = window as unknown as {
      simulasiHari?: (days?: number) => string;
    };
    win.simulasiHari = (days = 0) => {
      const offset = Number.isFinite(Number(days)) ? Math.trunc(Number(days)) : 0;
      try {
        if (offset === 0) {
          sessionStorage.removeItem(SIMULATED_DAY_OFFSET_KEY);
        } else {
          sessionStorage.setItem(SIMULATED_DAY_OFFSET_KEY, String(offset));
        }
      } catch {
        // Ignore sessionStorage errors
      }
      const nextToday = getEffectiveTodayIso(offset);
      setDayOffset(offset);
      setState((prev) => ({
        ...prev,
        clothing_donations: prev.clothing_donations.map((d) => {
          if (
            d.status === "menunggu_penyerahan" &&
            daysBetween(d.batas_penyerahan, nextToday) > 0
          ) {
            return { ...d, status: "kedaluwarsa" as DonationStatus };
          }
          if (
            d.status === "kedaluwarsa" &&
            daysBetween(d.batas_penyerahan, nextToday) <= 0
          ) {
            return { ...d, status: "menunggu_penyerahan" as DonationStatus };
          }
          return d;
        }),
      }));
      const msg =
        offset === 0
          ? `Simulasi hari direset. Tanggal sistem kembali ke hari ini (${nextToday}).`
          : `Simulasi aktif: maju ${offset > 0 ? `+${offset}` : offset} hari -> tanggal sistem sekarang ${nextToday}.`;
      console.info(`[LemariKita] ${msg}`);
      return msg;
    };
    return () => {
      delete win.simulasiHari;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      const tabSession: TabSession = {
        currentUserId: state.currentUserId,
        cart: state.cart,
      };
      sessionStorage.setItem(TAB_SESSION_KEY, JSON.stringify(tabSession));
    } catch {
      // Ignore sessionStorage quota errors
    }
    if (skipNextBroadcastRef.current) {
      skipNextBroadcastRef.current = false;
      return;
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state, hydrated]);

  const currentUser =
    state.users.find((u) => u.id === state.currentUserId) ?? null;

  const currentOrg =
    currentUser?.role === "organisasi"
      ? state.organizations.find((o) => o.user_id === currentUser.id) ?? null
      : null;

  const adminActor = () => ({
    admin_id: currentUser?.id ?? "USR-ADM-1",
    admin_nama: currentUser?.nama ?? "Admin Utama",
  });

  // --- AUTH ---
  const login: LemariKitaContextValue["login"] = (identifier, password) => {
    const raw = identifier.trim();
    const rawLower = raw.toLowerCase();
    const rawDigits = raw.replace(/\D/g, "");
    const found = state.users.find((u) => {
      const emailMatch = u.email.toLowerCase() === rawLower;
      const phoneMatch =
        rawDigits.length >= 6 &&
        u.nomor_telepon.replace(/\D/g, "") === rawDigits;
      return emailMatch || phoneMatch;
    });
    if (!found)
      return {
        ok: false,
        error: "Email atau nomor telepon tidak terdaftar di LemariKita.",
      };
    if (found.kata_sandi !== password)
      return { ok: false, error: "Kata sandi tidak sesuai." };
    setState((prev) => ({ ...prev, currentUserId: found.id, cart: [] }));
    return { ok: true, role: found.role };
  };

  const logout = () => {
    setState((prev) => ({ ...prev, currentUserId: null, cart: [] }));
  };

  const switchDemoUser = (userId: string) => {
    setState((prev) => ({ ...prev, currentUserId: userId, cart: [] }));
  };

  const resetPassword: LemariKitaContextValue["resetPassword"] = (data) => {
    const found = state.users.find(
      (u) =>
        u.email.toLowerCase() === data.email.trim().toLowerCase() &&
        u.nomor_telepon.replace(/\D/g, "") ===
          data.nomor_telepon.replace(/\D/g, "")
    );
    if (!found) {
      return {
        ok: false,
        error: "Kombinasi email dan nomor telepon tidak cocok dengan akun terdaftar.",
      };
    }
    if (data.kata_sandi_baru.trim().length < 6) {
      return { ok: false, error: "Kata sandi baru minimal 6 karakter." };
    }
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === found.id ? { ...u, kata_sandi: data.kata_sandi_baru } : u
      ),
    }));
    return { ok: true };
  };

  const registerMasyarakat: LemariKitaContextValue["registerMasyarakat"] = (
    data
  ) => {
    const exists = state.users.some(
      (u) => u.email.toLowerCase() === data.email.trim().toLowerCase()
    );
    if (exists) {
      return { ok: false, error: "Email sudah terdaftar pada sistem." };
    }
    const newUser: User = {
      id: genId("USR"),
      nama: data.nama.trim(),
      email: data.email.trim(),
      nomor_telepon: data.nomor_telepon.trim(),
      kata_sandi: data.kata_sandi,
      role: "masyarakat",
      status_akun: "aktif",
      alamat: data.alamat.trim(),
    };
    setState((prev) => ({
      ...prev,
      users: [...prev.users, newUser],
      currentUserId: newUser.id,
      cart: [],
    }));
    return { ok: true };
  };

  const registerOrganisasi: LemariKitaContextValue["registerOrganisasi"] = (
    data
  ) => {
    const exists = state.users.some(
      (u) => u.email.toLowerCase() === data.email.trim().toLowerCase()
    );
    if (exists) {
      return { ok: false, error: "Email organisasi sudah terdaftar." };
    }
    const userId = genId("USR-ORG");
    const orgId = genId("ORG");
    const newUser: User = {
      id: userId,
      nama: data.penanggung_jawab.trim(),
      email: data.email.trim(),
      nomor_telepon: data.kontak_resmi.trim(),
      kata_sandi: data.kata_sandi,
      role: "organisasi",
      status_akun: "aktif",
      alamat: data.alamat.trim(),
    };
    setState((prev) => ({
      ...prev,
      users: [...prev.users, newUser],
      organizations: [
        ...prev.organizations,
        {
          id: orgId,
          user_id: userId,
          nama_organisasi: data.nama_organisasi.trim(),
          alamat: data.alamat.trim(),
          kontak_resmi: data.kontak_resmi.trim(),
          penanggung_jawab: data.penanggung_jawab.trim(),
          email: data.email.trim(),
          deskripsi: data.deskripsi.trim(),
          status_verifikasi: "menunggu_verifikasi",
        },
      ],
      organization_documents: [
        ...prev.organization_documents,
        {
          id: genId("DOC"),
          organization_id: orgId,
          jenis_dokumen: data.jenis_dokumen.trim() || "Dokumen Pendukung",
          file_dokumen: data.file_dokumen.trim() || "dokumen_organisasi.pdf",
        },
      ],
      currentUserId: userId,
      cart: [],
    }));
    return { ok: true };
  };

  const updateProfile: LemariKitaContextValue["updateProfile"] = (data) => {
    if (!currentUser) return;
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === currentUser.id
          ? {
              ...u,
              nama: data.nama.trim(),
              nomor_telepon: data.nomor_telepon.trim(),
              alamat: data.alamat.trim(),
              kota: data.kota !== undefined ? data.kota.trim() : u.kota,
              kode_pos:
                data.kode_pos !== undefined ? data.kode_pos.trim() : u.kode_pos,
              jenis_kelamin:
                data.jenis_kelamin !== undefined
                  ? data.jenis_kelamin
                  : u.jenis_kelamin,
              tanggal_lahir:
                data.tanggal_lahir !== undefined
                  ? data.tanggal_lahir
                  : u.tanggal_lahir,
              foto_profil:
                data.foto_profil !== undefined
                  ? data.foto_profil
                  : u.foto_profil,
            }
          : u
      ),
    }));
  };

  const updateOrganizationProfile: LemariKitaContextValue["updateOrganizationProfile"] =
    (data) => {
      if (!currentOrg) return;
      setState((prev) => ({
        ...prev,
        organizations: prev.organizations.map((o) =>
          o.id === currentOrg.id ? { ...o, ...data } : o
        ),
        users: prev.users.map((u) =>
          u.id === currentOrg.user_id
            ? {
                ...u,
                nama: data.penanggung_jawab,
                nomor_telepon: data.kontak_resmi,
                alamat: data.alamat,
              }
            : u
        ),
      }));
    };

  // --- MASYARAKAT: DONASI ---
  const submitDonation: LemariKitaContextValue["submitDonation"] = (
    catatan,
    items
  ) => {
    if (!currentUser) return { ok: false, error: "Silakan login terlebih dahulu." };
    if (currentUser.status_akun === "ditangguhkan") {
      return {
        ok: false,
        error:
          "Akun Anda sedang ditangguhkan sehingga tidak dapat membuat donasi baru (AUTH-6).",
      };
    }
    const seq = String(413 + state.clothing_donations.length).padStart(4, "0");
    const kode = `DON-2026-${seq}`;
    const today = todayIso();
    const deadline = addDaysIso(today, state.settings.batas_penyerahan_hari);

    const newDonation = {
      id: kode,
      kode_donasi: kode,
      user_id: currentUser.id,
      tanggal_donasi: today,
      batas_penyerahan: deadline,
      status: "menunggu_penyerahan" as DonationStatus,
      catatan: catatan.trim(),
    };
    const newItems = items.map((item) => ({
      id: genId("DNI"),
      donation_id: kode,
      kategori: item.kategori,
      ukuran: item.ukuran,
      jumlah_diajukan: item.jumlah_diajukan,
      kondisi_donatur: item.kondisi_donatur,
      foto: item.foto || getClothingSvgDataUri(item.kategori),
      catatan_item: item.catatan_item?.trim(),
    }));

    setState((prev) => ({
      ...prev,
      clothing_donations: [newDonation, ...prev.clothing_donations],
      donation_items: [...newItems, ...prev.donation_items],
    }));
    return { ok: true, kode_donasi: kode };
  };

  const resubmitExpiredDonation: LemariKitaContextValue["resubmitExpiredDonation"] =
    (donationId) => {
      const old = state.clothing_donations.find((d) => d.id === donationId);
      if (!old) return { ok: false, error: "Donasi tidak ditemukan." };
      const oldItems = state.donation_items.filter(
        (i) => i.donation_id === donationId
      );
      return submitDonation(
        old.catatan || "Pengajuan ulang dari donasi kedaluwarsa.",
        oldItems.map((i) => ({
          kategori: i.kategori,
          ukuran: i.ukuran,
          jumlah_diajukan: i.jumlah_diajukan,
          kondisi_donatur: i.kondisi_donatur,
          foto: i.foto,
          catatan_item: i.catatan_item,
        }))
      );
    };

  // --- MASYARAKAT: KERANJANG & PESANAN ---
  const addToCart: LemariKitaContextValue["addToCart"] = (
    clothingItemId,
    kontribusi = CONTRIBUTION_PER_PCS
  ) => {
    const item = state.clothing_items.find((c) => c.id === clothingItemId);
    if (
      !item ||
      item.status_stok !== "tersedia" ||
      !item.tampil_di_katalog ||
      item.nonaktif
    ) {
      return { ok: false, error: "Pakaian ini sudah habis atau tidak tersedia." };
    }
    const amount = Math.round(kontribusi);
    if (!Number.isFinite(amount) || amount < CONTRIBUTION_PER_PCS) {
      return {
        ok: false,
        error: "Nominal kontribusi minimal Rp10.000 per pakaian.",
      };
    }
    if (state.cart.some((c) => c.clothing_item_id === clothingItemId)) {
      return { ok: false, error: "Pakaian ini sudah ada di keranjang Anda." };
    }
    setState((prev) => ({
      ...prev,
      cart: [
        ...prev.cart,
        {
          clothing_item_id: clothingItemId,
          kontribusi: amount,
          added_at: nowIso(),
        },
      ],
    }));
    return { ok: true };
  };

  const updateCartItemContribution: LemariKitaContextValue["updateCartItemContribution"] =
    (clothingItemId, kontribusi) => {
      setState((prev) => ({
        ...prev,
        cart: prev.cart.map((c) =>
          c.clothing_item_id === clothingItemId
            ? { ...c, kontribusi: Math.max(0, Math.round(kontribusi)) }
            : c
        ),
      }));
    };

  const removeFromCart: LemariKitaContextValue["removeFromCart"] = (
    clothingItemId
  ) => {
    setState((prev) => ({
      ...prev,
      cart: prev.cart.filter((c) => c.clothing_item_id !== clothingItemId),
    }));
  };

  const checkoutOrder: LemariKitaContextValue["checkoutOrder"] = (data) => {
    if (!currentUser) return { ok: false, error: "Silakan login terlebih dahulu." };
    if (currentUser.status_akun === "ditangguhkan") {
      return {
        ok: false,
        error:
          "Akun Anda sedang ditangguhkan sehingga tidak dapat membuat pesanan baru (AUTH-6).",
      };
    }
    if (state.cart.length === 0) {
      return { ok: false, error: "Keranjang Anda masih kosong." };
    }

    // ORD-6: Atomic availability check against the freshest cross-tab state in localStorage
    const latestShared = readLatestSharedState() ?? state;
    const unavailableItems: ClothingItem[] = [];
    for (const c of state.cart) {
      const inv = latestShared.clothing_items.find(
        (i) => i.id === c.clothing_item_id
      );
      if (!inv || inv.status_stok !== "tersedia" || inv.nonaktif) {
        if (inv) unavailableItems.push(inv);
      }
    }
    if (unavailableItems.length > 0) {
      skipNextBroadcastRef.current = true;
      setState((prev) => ({
        ...latestShared,
        currentUserId: prev.currentUserId,
        cart: prev.cart,
      }));
      return {
        ok: false,
        error:
          "Sebagian pakaian di keranjang sudah dipesan pengguna lain. Hapus item tersebut lalu coba lagi.",
        unavailableItems,
      };
    }

    const hasInvalidContribution = state.cart.some(
      (c) => Math.round(c.kontribusi ?? CONTRIBUTION_PER_PCS) < CONTRIBUTION_PER_PCS
    );
    if (hasInvalidContribution) {
      return {
        ok: false,
        error: "Nominal kontribusi untuk setiap pakaian minimal Rp10.000.",
      };
    }

    const totalKontribusi = state.cart.reduce(
      (sum, c) => sum + Math.round(c.kontribusi ?? CONTRIBUTION_PER_PCS),
      0
    );
    const tambahan = Math.max(0, Math.round(data.tambahan_sukarela || 0));
    const rate =
      data.metode_penerimaan === "kirim"
        ? state.shipping_rates.find((r) => r.id === data.zona_ongkir_id) ??
          state.shipping_rates[0]
        : null;
    const ongkir = rate ? rate.tarif : 0;
    const totalBayar = totalKontribusi + tambahan + ongkir;

    if (data.nominal_bayar !== totalBayar) {
      return {
        ok: false,
        error: `Nominal pembayaran harus sama persis dengan total pembayaran (Rp${totalBayar.toLocaleString("id-ID")}).`,
      };
    }

    const seq = String(89 + latestShared.orders.length).padStart(3, "0");
    const orderId = `ORD-2026-${seq}`;
    const invoiceNo = `INV/LK/2026/0${seq}`;
    const today = todayIso();
    const now = nowIso();
    const cartIds = new Set(state.cart.map((c) => c.clothing_item_id));

    const newMovements: StockMovement[] = state.cart.map((c) => ({
      id: genId("MOV"),
      clothing_item_id: c.clothing_item_id,
      admin_id: "SYSTEM",
      admin_nama: "Sistem Checkout",
      jenis_perubahan: "dipesan",
      status_sebelum: "tersedia",
      status_sesudah: "dipesan",
      alasan: `Stok dikunci saat pembayaran pesanan ${orderId}`,
      referensi: orderId,
      waktu: now,
    }));

    setState((prev) => {
      const base = readLatestSharedState() ?? prev;
      return {
        ...base,
        currentUserId: prev.currentUserId,
        clothing_items: base.clothing_items.map((item) =>
          cartIds.has(item.id) ? { ...item, status_stok: "dipesan" } : item
        ),
        stock_movements: [...newMovements, ...base.stock_movements],
        orders: [
          {
            id: orderId,
            nomor_invoice: invoiceNo,
            user_id: currentUser.id,
            tanggal: today,
            metode_penerimaan: data.metode_penerimaan,
            alamat_tujuan:
              data.metode_penerimaan === "kirim"
                ? data.alamat_tujuan?.trim()
                : undefined,
            zona_ongkir_id: rate?.id,
            total_kontribusi: totalKontribusi,
            tambahan_sukarela: tambahan,
            ongkir,
            total_bayar: totalBayar,
            status: "menunggu_konfirmasi",
          },
          ...base.orders,
        ],
        order_details: [
          ...state.cart.map((c) => ({
            id: genId("ODD"),
            order_id: orderId,
            clothing_item_id: c.clothing_item_id,
            kontribusi: Math.round(c.kontribusi ?? CONTRIBUTION_PER_PCS),
          })),
          ...base.order_details,
        ],
        payments: [
          {
            id: genId("PAY"),
            order_id: orderId,
            nominal_kontribusi: totalKontribusi,
            tambahan_sukarela: tambahan,
            ongkir,
            total_dibayar: totalBayar,
            bukti_bayar: data.bukti_bayar || "bukti_transfer.png",
            status_konfirmasi: "menunggu_verifikasi",
          },
          ...base.payments,
        ],
        shipments:
          data.metode_penerimaan === "kirim" && rate
            ? [
                {
                  id: genId("SHP"),
                  order_id: orderId,
                  alamat: data.alamat_tujuan?.trim() || currentUser.alamat || "-",
                  zona: rate.zona,
                  ongkir,
                  status: "menunggu_pengiriman",
                },
                ...base.shipments,
              ]
            : base.shipments,
        cart: [],
      };
    });

    return { ok: true, orderId };
  };

  const cancelOrderByUser: LemariKitaContextValue["cancelOrderByUser"] = (
    orderId
  ) => {
    const order = state.orders.find((o) => o.id === orderId);
    if (!order) return { ok: false, error: "Pesanan tidak ditemukan." };
    if (order.status !== "menunggu_konfirmasi") {
      return {
        ok: false,
        error: "Pesanan yang sudah diproses admin tidak dapat dibatalkan.",
      };
    }
    const details = state.order_details.filter((d) => d.order_id === orderId);
    const itemIds = new Set(details.map((d) => d.clothing_item_id));
    const now = nowIso();

    const movements: StockMovement[] = details.map((d) => ({
      id: genId("MOV"),
      clothing_item_id: d.clothing_item_id,
      admin_id: currentUser?.id ?? "USER",
      admin_nama: currentUser?.nama ?? "Pengguna",
      jenis_perubahan: "dibatalkan",
      status_sebelum: "dipesan",
      status_sesudah: "tersedia",
      alasan: "Pesanan dibatalkan oleh pengguna sebelum diproses admin",
      referensi: orderId,
      waktu: now,
    }));

    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: "dibatalkan",
              alasan_batal: "Dibatalkan oleh pengguna sebelum diproses admin.",
            }
          : o
      ),
      clothing_items: prev.clothing_items.map((item) =>
        itemIds.has(item.id) ? { ...item, status_stok: "tersedia" } : item
      ),
      stock_movements: [...movements, ...prev.stock_movements],
    }));

    return { ok: true };
  };

  // --- ORGANISASI ---
  const getOrgBlockReason = (orgId: string): string | null => {
    const org = state.organizations.find((o) => o.id === orgId);
    if (!org) return "Data organisasi tidak ditemukan.";
    const orgUser = state.users.find((u) => u.id === org.user_id);
    if (orgUser?.status_akun === "ditangguhkan" || org.status_verifikasi === "ditangguhkan") {
      return "Akun organisasi sedang ditangguhkan sehingga tidak dapat mengajukan bantuan baru.";
    }
    if (org.status_verifikasi !== "terverifikasi") {
      return "Organisasi Anda belum terverifikasi oleh Admin. Pengajuan bantuan baru hanya tersedia untuk organisasi terverifikasi.";
    }
    const pendingEvidenceReq = state.assistance_requests.find(
      (r) =>
        r.organization_id === orgId &&
        (r.status === "menunggu_bukti_penyaluran" || r.status === "perlu_perbaikan")
    );
    if (pendingEvidenceReq) {
      return `Pengajuan baru masih pending: bukti penyaluran untuk #${pendingEvidenceReq.id} belum selesai diverifikasi admin.`;
    }
    return null;
  };

  const submitAssistanceRequest: LemariKitaContextValue["submitAssistanceRequest"] =
    (data) => {
      if (!currentOrg) {
        return { ok: false, error: "Hanya akun Organisasi Sosial yang dapat mengajukan bantuan." };
      }
      const blockReason = getOrgBlockReason(currentOrg.id);
      if (blockReason) return { ok: false, error: blockReason };

      const validItems = data.items.filter((i) => i.jumlah_diminta_lusin > 0);
      if (validItems.length === 0) {
        return { ok: false, error: "Minimal satu kategori kebutuhan (lusin) harus diisi." };
      }

      const rate =
        data.metode_penerimaan === "kirim"
          ? state.shipping_rates.find((r) => r.id === data.zona_ongkir_id) ??
            state.shipping_rates[0]
          : null;
      const ongkir = rate ? rate.tarif : 0;

      if (data.metode_penerimaan === "kirim" && data.nominal_ongkir_bayar !== ongkir) {
        return {
          ok: false,
          error: `Nominal pembayaran ongkir harus sama dengan tarif ongkir (Rp${ongkir.toLocaleString("id-ID")}).`,
        };
      }

      const seq = String(20 + state.assistance_requests.length).padStart(3, "0");
      const reqId = `BANTU-2026-${seq}`;
      const newReq: AssistanceRequest = {
        id: reqId,
        organization_id: currentOrg.id,
        tanggal: todayIso(),
        jenis_musibah: data.jenis_musibah.trim(),
        lokasi: data.lokasi.trim(),
        tanggal_kejadian: data.tanggal_kejadian,
        jumlah_korban: data.jumlah_korban,
        alasan: data.alasan.trim(),
        dokumentasi: data.dokumentasi.trim() || "dokumentasi_kejadian.pdf",
        metode_penerimaan: data.metode_penerimaan,
        alamat_pengiriman:
          data.metode_penerimaan === "kirim"
            ? data.alamat_pengiriman?.trim() || currentOrg.alamat
            : undefined,
        zona_ongkir_id: rate?.id,
        ongkir,
        status: "menunggu_pemeriksaan",
      };

      const newDetails = validItems.map((i) => ({
        id: genId("BND"),
        request_id: reqId,
        kategori: i.kategori,
        ukuran: i.ukuran,
        jumlah_diminta_lusin: i.jumlah_diminta_lusin,
        jumlah_diminta_pcs: i.jumlah_diminta_lusin * PCS_PER_DOZEN,
      }));

      setState((prev) => ({
        ...prev,
        assistance_requests: [newReq, ...prev.assistance_requests],
        assistance_details: [...newDetails, ...prev.assistance_details],
        payments:
          data.metode_penerimaan === "kirim" && ongkir > 0
            ? [
                {
                  id: genId("PAY"),
                  request_id: reqId,
                  nominal_kontribusi: 0,
                  tambahan_sukarela: 0,
                  ongkir,
                  total_dibayar: ongkir,
                  bukti_bayar: data.bukti_bayar_ongkir || "bukti_ongkir_org.png",
                  status_konfirmasi: "menunggu_verifikasi",
                },
                ...prev.payments,
              ]
            : prev.payments,
      }));

      return { ok: true, requestId: reqId };
    };

  const respondAssistanceAdjustment: LemariKitaContextValue["respondAssistanceAdjustment"] =
    (requestId, accept) => {
      const req = state.assistance_requests.find((r) => r.id === requestId);
      if (!req || req.status !== "disetujui_dengan_penyesuaian") {
        return { ok: false, error: "Pengajuan tidak dalam status penyesuaian." };
      }
      setState((prev) => ({
        ...prev,
        assistance_requests: prev.assistance_requests.map((r) =>
          r.id === requestId
            ? {
                ...r,
                status: accept ? "disetujui" : "dibatalkan_organisasi",
              }
            : r
        ),
      }));
      return { ok: true };
    };

  const confirmAssistanceReceipt: LemariKitaContextValue["confirmAssistanceReceipt"] =
    (data) => {
      const req = state.assistance_requests.find((r) => r.id === data.request_id);
      if (!req) return { ok: false, error: "Pengajuan tidak ditemukan." };
      const details = state.assistance_details.filter(
        (d) => d.request_id === data.request_id
      );
      const totalAllocated = details.reduce(
        (sum, d) => sum + (d.jumlah_disetujui_pcs ?? d.jumlah_diminta_pcs),
        0
      );
      if (
        data.jumlah_diterima !== totalAllocated &&
        !data.catatan_selisih?.trim()
      ) {
        return {
          ok: false,
          error:
            "Catatan selisih wajib diisi apabila jumlah diterima berbeda dari jumlah dialokasikan (ORG-6).",
        };
      }

      const distId = genId("DST");
      setState((prev) => ({
        ...prev,
        distributions: [
          {
            id: distId,
            request_id: data.request_id,
            tanggal_penyerahan: data.tanggal_penyerahan,
            jumlah_dialokasikan: totalAllocated,
            jumlah_diterima: data.jumlah_diterima,
            penerima: data.penerima.trim(),
            catatan_selisih: data.catatan_selisih?.trim(),
            dokumentasi: data.dokumentasi?.trim(),
            berita_acara: req.berita_acara_nomor || `BAST/LK/2026/${req.id.slice(-3)}`,
          },
          ...prev.distributions,
        ],
        assistance_requests: prev.assistance_requests.map((r) =>
          r.id === data.request_id
            ? { ...r, status: "menunggu_bukti_penyaluran" }
            : r
        ),
      }));
      return { ok: true };
    };

  const submitDistributionEvidence: LemariKitaContextValue["submitDistributionEvidence"] =
    (data) => {
      if (!data.foto_kegiatan) {
        return { ok: false, error: "Foto kegiatan penyaluran minimal satu wajib diunggah." };
      }
      const existing = state.distribution_evidences.find(
        (e) => e.request_id === data.request_id
      );
      setState((prev) => ({
        ...prev,
        distribution_evidences: existing
          ? prev.distribution_evidences.map((e) =>
              e.id === existing.id
                ? {
                    ...e,
                    foto_kegiatan: data.foto_kegiatan,
                    tanggal: data.tanggal,
                    lokasi: data.lokasi.trim(),
                    jumlah_disalurkan: data.jumlah_disalurkan,
                    laporan: data.laporan.trim(),
                    status_verifikasi: "menunggu_verifikasi",
                    catatan_admin: undefined,
                  }
                : e
            )
          : [
              {
                id: genId("EVD"),
                distribution_id: data.distribution_id,
                request_id: data.request_id,
                foto_kegiatan: data.foto_kegiatan,
                tanggal: data.tanggal,
                lokasi: data.lokasi.trim(),
                jumlah_disalurkan: data.jumlah_disalurkan,
                laporan: data.laporan.trim(),
                status_verifikasi: "menunggu_verifikasi",
              },
              ...prev.distribution_evidences,
            ],
        assistance_requests: prev.assistance_requests.map((r) =>
          r.id === data.request_id
            ? { ...r, status: "menunggu_bukti_penyaluran" }
            : r
        ),
      }));
      return { ok: true };
    };

  // --- ADMIN ---
  const toggleUserStatus: LemariKitaContextValue["toggleUserStatus"] = (
    userId,
    alasan
  ) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => {
        if (u.id !== userId) return u;
        const nextStatus = u.status_akun === "aktif" ? "ditangguhkan" : "aktif";
        return {
          ...u,
          status_akun: nextStatus,
          alasan_penangguhan:
            nextStatus === "ditangguhkan"
              ? alasan?.trim() || "Ditangguhkan oleh Admin."
              : undefined,
        };
      }),
    }));
  };

  const verifyOrganization: LemariKitaContextValue["verifyOrganization"] = (
    orgId,
    status,
    alasan
  ) => {
    const org = state.organizations.find((o) => o.id === orgId);
    setState((prev) => ({
      ...prev,
      organizations: prev.organizations.map((o) =>
        o.id === orgId
          ? {
              ...o,
              status_verifikasi: status,
              alasan_penolakan:
                status === "ditolak" || status === "ditangguhkan"
                  ? alasan?.trim()
                  : undefined,
            }
          : o
      ),
      users: org
        ? prev.users.map((u) =>
            u.id === org.user_id
              ? {
                  ...u,
                  status_akun:
                    status === "ditangguhkan" ? "ditangguhkan" : "aktif",
                }
              : u
          )
        : prev.users,
    }));
  };

  const startDonationInspection: LemariKitaContextValue["startDonationInspection"] =
    (donationId) => {
      setState((prev) => ({
        ...prev,
        clothing_donations: prev.clothing_donations.map((d) =>
          d.id === donationId ? { ...d, status: "sedang_diperiksa" } : d
        ),
      }));
    };

  const inspectDonation: LemariKitaContextValue["inspectDonation"] = (
    donationId,
    results
  ) => {
    const today = todayIso();
    const now = nowIso();
    const actor = adminActor();
    const existingCount = state.clothing_items.length;

    let totalSubmitted = 0;
    let totalAccepted = 0;
    const newClothingItems: ClothingItem[] = [];
    const newMovements: StockMovement[] = [];
    let counter = 1;

    const updatedDonationItems = state.donation_items.map((di) => {
      if (di.donation_id !== donationId) return di;
      const res = results.find((r) => r.itemId === di.id);
      if (!res) return di;

      totalSubmitted += di.jumlah_diajukan;
      const accepted =
        res.hasil_pemeriksaan === "ditolak"
          ? 0
          : Math.min(di.jumlah_diajukan, Math.max(0, res.jumlah_diterima));
      totalAccepted += accepted;

      // INV-2: Split accepted items into 1 row per pcs with unique ID
      for (let i = 0; i < accepted; i++) {
        const itemId = `ITM-${String(101 + existingCount + counter).padStart(
          4,
          "0"
        )}`;
        counter++;
        const itemName = res.nama_prefix?.trim()
          ? accepted > 1
            ? `${res.nama_prefix.trim()} #${i + 1}`
            : res.nama_prefix.trim()
          : `${di.kategori} ${di.ukuran} #${itemId.slice(-3)}`;

        newClothingItems.push({
          id: itemId,
          donation_id: donationId,
          donation_item_id: di.id,
          nama: itemName,
          kategori: di.kategori,
          ukuran: di.ukuran,
          label_kondisi: res.label_kondisi_admin,
          foto: di.foto || getClothingSvgDataUri(di.kategori, itemName),
          status_stok: "tersedia",
          tanggal_terima: today,
          tampil_di_katalog: true,
          nonaktif: false,
        });

        newMovements.push({
          id: genId("MOV"),
          clothing_item_id: itemId,
          ...actor,
          jenis_perubahan: "masuk",
          status_sebelum: "-",
          status_sesudah: "tersedia",
          alasan: `Lolos pemeriksaan fisik donasi ${donationId} (${res.label_kondisi_admin})`,
          referensi: donationId,
          waktu: now,
        });
      }

      return {
        ...di,
        jumlah_diterima: accepted,
        label_kondisi_admin: res.label_kondisi_admin,
        hasil_pemeriksaan: res.hasil_pemeriksaan,
        alasan_penolakan: res.alasan_penolakan,
        catatan_admin: res.catatan_admin,
      };
    });

    let nextDonationStatus: DonationStatus = "ditolak";
    if (totalAccepted > 0 && totalAccepted >= totalSubmitted) {
      nextDonationStatus = "diterima";
    } else if (totalAccepted > 0) {
      nextDonationStatus = "diterima_sebagian";
    }

    setState((prev) => ({
      ...prev,
      clothing_donations: prev.clothing_donations.map((d) =>
        d.id === donationId
          ? {
              ...d,
              status: nextDonationStatus,
              diperiksa_oleh: actor.admin_nama,
              tanggal_pemeriksaan: today,
            }
          : d
      ),
      donation_items: updatedDonationItems,
      clothing_items: [...newClothingItems, ...prev.clothing_items],
      stock_movements: [...newMovements, ...prev.stock_movements],
    }));

    return { ok: true, createdCount: newClothingItems.length };
  };

  const updateClothingItem: LemariKitaContextValue["updateClothingItem"] = (
    itemId,
    patch
  ) => {
    setState((prev) => ({
      ...prev,
      clothing_items: prev.clothing_items.map((item) =>
        item.id === itemId ? { ...item, ...patch } : item
      ),
    }));
  };

  const correctStockItem: LemariKitaContextValue["correctStockItem"] = (
    itemId,
    jenis,
    alasan
  ) => {
    if (!alasan.trim()) {
      return { ok: false, error: "Alasan koreksi stok wajib diisi (INV-3)." };
    }
    const item = state.clothing_items.find((c) => c.id === itemId);
    if (!item) return { ok: false, error: "Item inventaris tidak ditemukan." };
    const actor = adminActor();
    const movement: StockMovement = {
      id: genId("MOV"),
      clothing_item_id: itemId,
      ...actor,
      jenis_perubahan: jenis,
      status_sebelum: item.status_stok,
      status_sesudah: "dikeluarkan",
      alasan: alasan.trim(),
      referensi: `KOR-${itemId}`,
      waktu: nowIso(),
    };
    setState((prev) => ({
      ...prev,
      clothing_items: prev.clothing_items.map((c) =>
        c.id === itemId
          ? {
              ...c,
              status_stok: "dikeluarkan",
              tampil_di_katalog: false,
              nonaktif: true,
              catatan: alasan.trim(),
            }
          : c
      ),
      stock_movements: [movement, ...prev.stock_movements],
    }));
    return { ok: true };
  };

  const confirmOrderPayment: LemariKitaContextValue["confirmOrderPayment"] = (
    orderId
  ) => {
    const actor = adminActor();
    setState((prev) => ({
      ...prev,
      payments: prev.payments.map((p) =>
        p.order_id === orderId ? { ...p, status_konfirmasi: "terverifikasi" } : p
      ),
      orders: prev.orders.map((o) =>
        o.id === orderId
          ? { ...o, status: "diproses", dikonfirmasi_oleh: actor.admin_nama }
          : o
      ),
    }));
  };

  const rejectOrderPayment: LemariKitaContextValue["rejectOrderPayment"] = (
    orderId,
    alasan
  ) => {
    const actor = adminActor();
    const details = state.order_details.filter((d) => d.order_id === orderId);
    const itemIds = new Set(details.map((d) => d.clothing_item_id));
    const now = nowIso();

    const movements: StockMovement[] = details.map((d) => ({
      id: genId("MOV"),
      clothing_item_id: d.clothing_item_id,
      ...actor,
      jenis_perubahan: "dibatalkan",
      status_sebelum: "dipesan",
      status_sesudah: "tersedia",
      alasan: `Pembayaran ditolak admin: ${alasan.trim()}`,
      referensi: orderId,
      waktu: now,
    }));

    setState((prev) => ({
      ...prev,
      payments: prev.payments.map((p) =>
        p.order_id === orderId
          ? {
              ...p,
              status_konfirmasi: "ditolak",
              alasan_penolakan: alasan.trim(),
            }
          : p
      ),
      orders: prev.orders.map((o) =>
        o.id === orderId
          ? { ...o, status: "dibatalkan", alasan_batal: alasan.trim() }
          : o
      ),
      clothing_items: prev.clothing_items.map((item) =>
        itemIds.has(item.id) ? { ...item, status_stok: "tersedia" } : item
      ),
      stock_movements: [...movements, ...prev.stock_movements],
    }));
  };

  const updateOrderStatus: LemariKitaContextValue["updateOrderStatus"] = (
    orderId,
    status,
    extra
  ) => {
    const actor = adminActor();
    const details = state.order_details.filter((d) => d.order_id === orderId);
    const itemIds = new Set(details.map((d) => d.clothing_item_id));
    const now = nowIso();

    let nextItemStatus: StockStatus | null = null;
    let moveType: StockMovement["jenis_perubahan"] | null = null;
    let moveReason = "";

    if (status === "selesai") {
      nextItemStatus = "dikeluarkan";
      moveType = "dikeluarkan";
      moveReason = `Pesanan ${orderId} selesai diserahkan/diterima`;
    } else if (status === "dibatalkan") {
      nextItemStatus = "tersedia";
      moveType = "dibatalkan";
      moveReason = extra?.alasan_batal?.trim() || `Pesanan ${orderId} dibatalkan admin`;
    }

    const movements: StockMovement[] =
      nextItemStatus && moveType
        ? details.map((d) => ({
            id: genId("MOV"),
            clothing_item_id: d.clothing_item_id,
            ...actor,
            jenis_perubahan: moveType!,
            status_sebelum: "dipesan",
            status_sesudah: nextItemStatus!,
            alasan: moveReason,
            referensi: orderId,
            waktu: now,
          }))
        : [];

    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status,
              alasan_batal:
                status === "dibatalkan"
                  ? extra?.alasan_batal?.trim() || o.alasan_batal
                  : o.alasan_batal,
            }
          : o
      ),
      shipments: prev.shipments.map((s) =>
        s.order_id === orderId
          ? {
              ...s,
              kurir: extra?.kurir ?? s.kurir,
              nomor_resi: extra?.nomor_resi ?? s.nomor_resi,
              status:
                status === "dikirim"
                  ? "dikirim"
                  : status === "selesai"
                  ? "diterima"
                  : s.status,
            }
          : s
      ),
      clothing_items: nextItemStatus
        ? prev.clothing_items.map((item) =>
            itemIds.has(item.id)
              ? {
                  ...item,
                  status_stok: nextItemStatus!,
                  tampil_di_katalog:
                    nextItemStatus === "tersedia" ? true : false,
                }
              : item
          )
        : prev.clothing_items,
      stock_movements: [...movements, ...prev.stock_movements],
    }));
  };

  const reviewAssistanceRequest: LemariKitaContextValue["reviewAssistanceRequest"] =
    (data) => {
      if (
        (data.decision === "disetujui_dengan_penyesuaian" ||
          data.decision === "ditolak") &&
        !data.alasan_admin?.trim()
      ) {
        return {
          ok: false,
          error: "Alasan admin wajib diisi untuk penyesuaian jumlah atau penolakan (BAN-1).",
        };
      }

      setState((prev) => ({
        ...prev,
        assistance_requests: prev.assistance_requests.map((r) =>
          r.id === data.requestId
            ? {
                ...r,
                status: data.decision,
                alasan_admin: data.alasan_admin?.trim() || r.alasan_admin,
              }
            : r
        ),
        assistance_details: prev.assistance_details.map((d) => {
          if (d.request_id !== data.requestId) return d;
          if (data.decision === "disetujui") {
            return { ...d, jumlah_disetujui_pcs: d.jumlah_diminta_pcs };
          }
          const adj = data.adjustedDetails?.find((a) => a.detailId === d.id);
          if (adj) {
            return { ...d, jumlah_disetujui_pcs: adj.jumlah_disetujui_pcs };
          }
          return d;
        }),
      }));

      return { ok: true };
    };

  const allocateAndHandoverAssistance: LemariKitaContextValue["allocateAndHandoverAssistance"] =
    (data) => {
      const req = state.assistance_requests.find((r) => r.id === data.requestId);
      if (!req) return { ok: false, error: "Pengajuan tidak ditemukan." };
      const details = state.assistance_details.filter(
        (d) => d.request_id === data.requestId
      );
      const actor = adminActor();
      const now = nowIso();
      const today = todayIso();

      const availablePool = state.clothing_items.filter(
        (i) => i.status_stok === "tersedia" && !i.nonaktif
      );
      const usedIds = new Set<string>();
      const allocatedByDetail: Record<string, string[]> = {};
      const newMovements: StockMovement[] = [];

      for (const det of details) {
        const needed = det.jumlah_disetujui_pcs ?? det.jumlah_diminta_pcs;
        // Prefer exact category + size, then category match
        const matches = [
          ...availablePool.filter(
            (i) =>
              !usedIds.has(i.id) &&
              i.kategori === det.kategori &&
              i.ukuran === det.ukuran
          ),
          ...availablePool.filter(
            (i) =>
              !usedIds.has(i.id) &&
              i.kategori === det.kategori &&
              i.ukuran !== det.ukuran
          ),
        ].slice(0, needed);

        allocatedByDetail[det.id] = matches.map((m) => m.id);
        for (const m of matches) {
          usedIds.add(m.id);
          newMovements.push(
            {
              id: genId("MOV"),
              clothing_item_id: m.id,
              ...actor,
              jenis_perubahan: "dialokasikan",
              status_sebelum: "tersedia",
              status_sesudah: "dialokasikan",
              alasan: `Dialokasikan untuk bantuan ${req.id}`,
              referensi: req.id,
              waktu: now,
            },
            {
              id: genId("MOV"),
              clothing_item_id: m.id,
              ...actor,
              jenis_perubahan: "dikeluarkan",
              status_sebelum: "dialokasikan",
              status_sesudah: "dikeluarkan",
              alasan: `Diserahkan untuk bantuan ${req.id}`,
              referensi: req.id,
              waktu: now,
            }
          );
        }
      }

      const bastNo = `BAST/LK/2026/${req.id.slice(-3)}`;

      setState((prev) => ({
        ...prev,
        clothing_items: prev.clothing_items.map((item) =>
          usedIds.has(item.id)
            ? {
                ...item,
                status_stok: "dikeluarkan",
                tampil_di_katalog: false,
              }
            : item
        ),
        assistance_details: prev.assistance_details.map((d) =>
          allocatedByDetail[d.id]
            ? {
                ...d,
                allocated_item_ids: allocatedByDetail[d.id],
                jumlah_disetujui_pcs:
                  allocatedByDetail[d.id].length ||
                  d.jumlah_disetujui_pcs ||
                  d.jumlah_diminta_pcs,
              }
            : d
        ),
        assistance_requests: prev.assistance_requests.map((r) =>
          r.id === req.id
            ? {
                ...r,
                status: "telah_diserahkan",
                berita_acara_nomor: bastNo,
                tanggal_diserahkan: today,
                kurir: data.kurir?.trim() || undefined,
                nomor_resi: data.nomor_resi?.trim() || undefined,
              }
            : r
        ),
        stock_movements: [...newMovements, ...prev.stock_movements],
      }));

      return { ok: true };
    };

  const verifyDistributionEvidence: LemariKitaContextValue["verifyDistributionEvidence"] =
    (evidenceId, decision, catatan_admin) => {
      const ev = state.distribution_evidences.find((e) => e.id === evidenceId);
      if (!ev) return;
      setState((prev) => ({
        ...prev,
        distribution_evidences: prev.distribution_evidences.map((e) =>
          e.id === evidenceId
            ? {
                ...e,
                status_verifikasi: decision,
                catatan_admin:
                  decision === "perlu_perbaikan"
                    ? catatan_admin?.trim()
                    : undefined,
              }
            : e
        ),
        assistance_requests: prev.assistance_requests.map((r) =>
          r.id === ev.request_id
            ? {
                ...r,
                status: decision === "diterima" ? "selesai" : "perlu_perbaikan",
                alasan_admin:
                  decision === "perlu_perbaikan"
                    ? catatan_admin?.trim()
                    : r.alasan_admin,
              }
            : r
        ),
      }));
    };

  const updateSettings: LemariKitaContextValue["updateSettings"] = (settings) => {
    setState((prev) => ({ ...prev, settings }));
  };

  const saveShippingRates: LemariKitaContextValue["saveShippingRates"] = (
    rates
  ) => {
    setState((prev) => ({ ...prev, shipping_rates: rates }));
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    sessionStorage.removeItem(TAB_SESSION_KEY);
    sessionStorage.removeItem(SIMULATED_DAY_OFFSET_KEY);
    setDayOffset(0);
    setState(INITIAL_STATE);
  };

  return (
    <LemariKitaContext.Provider
      value={{
        state,
        currentToday,
        currentUser,
        currentOrg,
        hydrated,
        login,
        logout,
        switchDemoUser,
        resetPassword,
        registerMasyarakat,
        registerOrganisasi,
        updateProfile,
        updateOrganizationProfile,
        submitDonation,
        resubmitExpiredDonation,
        addToCart,
        updateCartItemContribution,
        removeFromCart,
        checkoutOrder,
        cancelOrderByUser,
        getOrgBlockReason,
        submitAssistanceRequest,
        respondAssistanceAdjustment,
        confirmAssistanceReceipt,
        submitDistributionEvidence,
        toggleUserStatus,
        verifyOrganization,
        startDonationInspection,
        inspectDonation,
        updateClothingItem,
        correctStockItem,
        confirmOrderPayment,
        rejectOrderPayment,
        updateOrderStatus,
        reviewAssistanceRequest,
        allocateAndHandoverAssistance,
        verifyDistributionEvidence,
        updateSettings,
        saveShippingRates,
        resetDemoData,
      }}
    >
      {children}
    </LemariKitaContext.Provider>
  );
}

export function useLemariKita() {
  const ctx = useContext(LemariKitaContext);
  if (!ctx) {
    throw new Error("useLemariKita must be used within LemariKitaProvider");
  }
  return ctx;
}
