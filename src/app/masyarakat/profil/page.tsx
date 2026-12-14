"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLemariKita } from "@/context/LemariKitaContext";
import {
  formatRupiah,
  getInitials,
  validateUploadFile,
} from "@/lib/constants";
import { StatusBadge } from "@/components/StatusBadge";

export default function MasyarakatProfilPage() {
  const router = useRouter();
  const { state, currentUser, updateProfile, resetPassword, logout } =
    useLemariKita();

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [nama, setNama] = useState(currentUser?.nama || "");
  const [telepon, setTelepon] = useState(currentUser?.nomor_telepon || "");
  const [jenisKelamin, setJenisKelamin] = useState<
    "Laki-laki" | "Perempuan" | ""
  >(currentUser?.jenis_kelamin || "");
  const [tanggalLahir, setTanggalLahir] = useState(
    currentUser?.tanggal_lahir || ""
  );
  const [alamat, setAlamat] = useState(currentUser?.alamat || "");
  const [kota, setKota] = useState(currentUser?.kota || "Kota Samarinda");
  const [kodePos, setKodePos] = useState(currentUser?.kode_pos || "");
  const [fotoProfil, setFotoProfil] = useState(currentUser?.foto_profil || "");
  const [profileMsg, setProfileMsg] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);

  // Security — Change Password
  const [oldPass, setOldPass] = useState("");
  const [newPass, setNewPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [passMsg, setPassMsg] = useState<{ ok: boolean; text: string } | null>(
    null
  );

  if (!currentUser) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 text-center flex flex-col items-center gap-3">
        <h1 className="font-headline text-headline-md text-light-on-surface">
          Profil Saya
        </h1>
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
  const myDonationIds = new Set(myDonations.map((d) => d.id));
  const myDonatedPcs = state.donation_items
    .filter((di) => myDonationIds.has(di.donation_id))
    .reduce((sum, di) => sum + di.jumlah_diajukan, 0);

  const myOrders = state.orders.filter((o) => o.user_id === currentUser.id);
  const myTotalContribution = myOrders
    .filter((o) => o.status !== "dibatalkan")
    .reduce((sum, o) => sum + o.total_kontribusi + o.tambahan_sukarela, 0);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const check = validateUploadFile(file, false);
    if (!check.ok) {
      setProfileMsg({ ok: false, text: check.error || "Foto tidak valid." });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result);
      setFotoProfil(dataUrl);
      updateProfile({
        nama,
        nomor_telepon: telepon,
        alamat,
        kota,
        kode_pos: kodePos,
        jenis_kelamin: jenisKelamin,
        tanggal_lahir: tanggalLahir,
        foto_profil: dataUrl,
      });
      setProfileMsg({ ok: true, text: "Foto profil berhasil diperbarui." });
      setTimeout(() => setProfileMsg(null), 3000);
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      nama,
      nomor_telepon: telepon,
      alamat,
      kota,
      kode_pos: kodePos,
      jenis_kelamin: jenisKelamin,
      tanggal_lahir: tanggalLahir,
      foto_profil: fotoProfil,
    });
    setProfileMsg({ ok: true, text: "Profil berhasil diperbarui." });
    setTimeout(() => setProfileMsg(null), 3000);
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    setPassMsg(null);
    if (oldPass !== currentUser.kata_sandi) {
      setPassMsg({ ok: false, text: "Kata sandi saat ini tidak sesuai." });
      return;
    }
    if (newPass.trim().length < 6) {
      setPassMsg({ ok: false, text: "Kata sandi baru minimal 6 karakter." });
      return;
    }
    if (newPass !== confirmPass) {
      setPassMsg({
        ok: false,
        text: "Konfirmasi kata sandi baru tidak cocok.",
      });
      return;
    }
    const res = resetPassword({
      email: currentUser.email,
      nomor_telepon: currentUser.nomor_telepon,
      kata_sandi_baru: newPass,
    });
    if (!res.ok) {
      setPassMsg({
        ok: false,
        text: res.error || "Gagal memperbarui kata sandi.",
      });
      return;
    }
    setOldPass("");
    setNewPass("");
    setConfirmPass("");
    setPassMsg({ ok: true, text: "Kata sandi berhasil diperbarui." });
    setTimeout(() => setPassMsg(null), 4000);
  };

  return (
    <div className="max-w-4xl w-full mx-auto px-4 sm:px-gutter-lg py-6 sm:py-gutter-xl flex flex-col gap-6">
      {/* Header — Title Only */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="font-headline text-headline-md sm:text-headline-lg text-light-on-surface">
          Profil Saya
        </h1>
        <StatusBadge status={currentUser.status_akun} />
      </div>

      {/* Identity & Activity Overview Card */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 sm:p-6 flex flex-col gap-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <div className="relative shrink-0">
              {fotoProfil ? (
                <img
                  src={fotoProfil}
                  alt={currentUser.nama}
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-full object-cover border border-light-outline-variant"
                />
              ) : (
                <span className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center font-headline text-headline-md border border-light-outline-variant">
                  {getInitials(currentUser.nama)}
                </span>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png"
                onChange={handlePhotoUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                title="Ubah foto profil"
                aria-label="Ubah foto profil"
                className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center shadow-sm hover:bg-light-primary-container transition-colors"
              >
                <span
                  className="material-symbols-outlined text-[15px]"
                  aria-hidden="true"
                >
                  photo_camera
                </span>
              </button>
            </div>

            <div className="flex flex-col gap-0.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-headline text-headline-md text-light-on-surface truncate">
                  {currentUser.nama}
                </h2>
                <span className="px-2.5 py-0.5 rounded-full bg-light-surface-variant text-light-on-surface-variant font-label text-label-sm">
                  Masyarakat Umum
                </span>
              </div>
              <p className="font-body text-body-md text-light-on-surface-variant truncate">
                {currentUser.email}
              </p>
              <span className="font-mono text-label-md text-light-primary">
                ID Akun: {currentUser.id}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              logout();
              router.push("/");
            }}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded border border-light-outline-variant text-light-on-surface-variant hover:text-error hover:border-error hover:bg-error-container/20 font-label text-label-md transition-colors shrink-0"
          >
            <span
              className="material-symbols-outlined text-[18px]"
              aria-hidden="true"
            >
              logout
            </span>
            <span>Keluar Akun</span>
          </button>
        </div>

        {/* User Activity Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-light-outline-variant">
          <Link
            href="/masyarakat/donasi"
            className="p-3.5 rounded-md bg-light-surface border border-light-outline-variant hover:border-light-primary transition-colors flex flex-col gap-0.5"
          >
            <span className="font-label text-label-md text-light-on-surface-variant">
              Donasi Pakaian
            </span>
            <span className="font-headline text-title-lg text-light-on-surface tabular-nums">
              {myDonations.length} kali ({myDonatedPcs} pcs)
            </span>
          </Link>

          <Link
            href="/masyarakat/pesanan"
            className="p-3.5 rounded-md bg-light-surface border border-light-outline-variant hover:border-light-primary transition-colors flex flex-col gap-0.5"
          >
            <span className="font-label text-label-md text-light-on-surface-variant">
              Riwayat Pesanan
            </span>
            <span className="font-headline text-title-lg text-light-on-surface tabular-nums">
              {myOrders.length} pesanan
            </span>
          </Link>

          <div className="p-3.5 rounded-md bg-light-secondary-container/60 border border-light-outline-variant flex flex-col gap-0.5">
            <span className="font-label text-label-md text-light-on-secondary-container">
              Total Kontribusi Sosial
            </span>
            <span className="font-headline text-title-lg text-light-primary tabular-nums">
              {formatRupiah(myTotalContribution)}
            </span>
          </div>
        </div>
      </section>

      {/* Personal Info & Address Form */}
      <form
        onSubmit={handleSaveProfile}
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 sm:p-6 flex flex-col gap-4"
      >
        <div className="border-b border-light-outline-variant pb-3">
          <h2 className="font-headline text-title-lg text-light-on-surface">
            Informasi Pribadi &amp; Alamat
          </h2>
        </div>

        {profileMsg && (
          <div
            className={`p-3.5 rounded font-body text-body-md ${
              profileMsg.ok
                ? "bg-success-container text-on-success-container"
                : "bg-error-container text-on-error-container"
            }`}
          >
            {profileMsg.text}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface">
              Nama Lengkap
            </span>
            <input
              type="text"
              required
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              className="px-3.5 py-2.5 rounded bg-light-surface border border-light-outline-variant font-body text-body-md focus:border-light-primary focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface">
              Nomor Telepon / WhatsApp
            </span>
            <input
              type="tel"
              required
              value={telepon}
              onChange={(e) => setTelepon(e.target.value)}
              className="px-3.5 py-2.5 rounded bg-light-surface border border-light-outline-variant font-mono text-mono-md focus:border-light-primary focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface">
              Email (Terdaftar)
            </span>
            <input
              type="email"
              disabled
              value={currentUser.email}
              className="px-3.5 py-2.5 rounded bg-light-surface-container border border-light-outline-variant font-body text-body-md text-light-on-surface-variant"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface">
              Jenis Kelamin
            </span>
            <select
              value={jenisKelamin}
              onChange={(e) =>
                setJenisKelamin(
                  e.target.value as "Laki-laki" | "Perempuan" | ""
                )
              }
              className="px-3.5 py-2.5 rounded bg-light-surface border border-light-outline-variant font-body text-body-md focus:border-light-primary focus:outline-none"
            >
              <option value="">Pilih jenis kelamin</option>
              <option value="Laki-laki">Laki-laki</option>
              <option value="Perempuan">Perempuan</option>
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface">
              Tanggal Lahir
            </span>
            <input
              type="date"
              value={tanggalLahir}
              onChange={(e) => setTanggalLahir(e.target.value)}
              className="px-3.5 py-2.5 rounded bg-light-surface border border-light-outline-variant font-mono text-mono-md focus:border-light-primary focus:outline-none"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="sm:col-span-2 flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">
                Kota / Kabupaten
              </span>
              <input
                type="text"
                value={kota}
                onChange={(e) => setKota(e.target.value)}
                placeholder="Nama kota / kabupaten"
                className="px-3.5 py-2.5 rounded bg-light-surface border border-light-outline-variant font-body text-body-md focus:border-light-primary focus:outline-none"
              />
            </label>
            <label className="col-span-1 flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">
                Kode Pos
              </span>
              <input
                type="text"
                inputMode="numeric"
                maxLength={5}
                value={kodePos}
                onChange={(e) =>
                  setKodePos(e.target.value.replace(/\D/g, "").slice(0, 5))
                }
                placeholder="Kode pos (5 digit)"
                className="px-3 py-2.5 rounded bg-light-surface border border-light-outline-variant font-body text-body-md tabular-nums focus:border-light-primary focus:outline-none"
              />
            </label>
          </div>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-md text-light-on-surface">
            Alamat Utama Pengiriman
          </span>
          <textarea
            rows={3}
            required
            value={alamat}
            onChange={(e) => setAlamat(e.target.value)}
            className="px-3.5 py-2.5 rounded bg-light-surface border border-light-outline-variant font-body text-body-md focus:border-light-primary focus:outline-none"
          />
        </label>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            className="px-5 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-lg transition-colors"
          >
            Simpan Perubahan
          </button>
        </div>
      </form>

      {/* Account Security: Change Password */}
      <form
        onSubmit={handleChangePassword}
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 sm:p-6 flex flex-col gap-4"
      >
        <div className="border-b border-light-outline-variant pb-3">
          <h2 className="font-headline text-title-lg text-light-on-surface">
            Keamanan Akun &amp; Ubah Kata Sandi
          </h2>
        </div>

        {passMsg && (
          <div
            className={`p-3.5 rounded font-body text-body-md ${
              passMsg.ok
                ? "bg-success-container text-on-success-container"
                : "bg-error-container text-on-error-container"
            }`}
          >
            {passMsg.text}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="oldPass"
              className="font-label text-label-md text-light-on-surface"
            >
              Kata Sandi Saat Ini
            </label>
            <div className="relative">
              <input
                id="oldPass"
                type={showOld ? "text" : "password"}
                required
                value={oldPass}
                onChange={(e) => setOldPass(e.target.value)}
                placeholder="Kata sandi saat ini"
                className="w-full pl-3.5 pr-10 py-2.5 rounded bg-light-surface border border-light-outline-variant font-body text-body-md focus:border-light-primary focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowOld((v) => !v)}
                aria-label="Tampilkan sandi saat ini"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-light-on-surface-variant"
              >
                <span className="material-symbols-outlined text-[18px]">
                  {showOld ? "visibility_off" : "visibility"}
                </span>
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="newPassProfile"
              className="font-label text-label-md text-light-on-surface"
            >
              Kata Sandi Baru
            </label>
            <div className="relative">
              <input
                id="newPassProfile"
                type={showNew ? "text" : "password"}
                required
                minLength={6}
                value={newPass}
                onChange={(e) => setNewPass(e.target.value)}
                placeholder="Kata sandi baru (min. 6 karakter)"
                className="w-full pl-3.5 pr-10 py-2.5 rounded bg-light-surface border border-light-outline-variant font-body text-body-md focus:border-light-primary focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowNew((v) => !v)}
                aria-label="Tampilkan sandi baru"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-light-on-surface-variant"
              >
                <span className="material-symbols-outlined text-[18px]">
                  {showNew ? "visibility_off" : "visibility"}
                </span>
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="confirmPassProfile"
              className="font-label text-label-md text-light-on-surface"
            >
              Konfirmasi Sandi Baru
            </label>
            <div className="relative">
              <input
                id="confirmPassProfile"
                type={showConfirm ? "text" : "password"}
                required
                minLength={6}
                value={confirmPass}
                onChange={(e) => setConfirmPass(e.target.value)}
                placeholder="Konfirmasi kata sandi baru"
                className="w-full pl-3.5 pr-10 py-2.5 rounded bg-light-surface border border-light-outline-variant font-body text-body-md focus:border-light-primary focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowConfirm((v) => !v)}
                aria-label="Tampilkan konfirmasi sandi"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-light-on-surface-variant"
              >
                <span className="material-symbols-outlined text-[18px]">
                  {showConfirm ? "visibility_off" : "visibility"}
                </span>
              </button>
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded bg-light-secondary-container text-light-on-secondary-container border border-light-outline-variant hover:bg-light-surface-container-highest font-label text-label-lg transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">
              lock_reset
            </span>
            <span>Perbarui Kata Sandi</span>
          </button>
        </div>
      </form>
    </div>
  );
}
