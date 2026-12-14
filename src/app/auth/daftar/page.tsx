"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLemariKita } from "@/context/LemariKitaContext";
import { validateUploadFile } from "@/lib/constants";
import { AuthSplitLayout } from "@/components/AuthSplitLayout";

export default function AuthRegisterPage() {
  const router = useRouter();
  const { registerMasyarakat, registerOrganisasi } = useLemariKita();

  const [roleTab, setRoleTab] = useState<"masyarakat" | "organisasi">(
    "masyarakat"
  );
  const [error, setError] = useState("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Masyarakat form (AUTH-1)
  const [nama, setNama] = useState("");
  const [email, setEmail] = useState("");
  const [telepon, setTelepon] = useState("");
  const [alamat, setAlamat] = useState("");
  const [password, setPassword] = useState("");
  const [showPassMasyarakat, setShowPassMasyarakat] = useState(false);

  // Organisasi form (AUTH-2)
  const [namaOrg, setNamaOrg] = useState("");
  const [pj, setPj] = useState("");
  const [orgEmail, setOrgEmail] = useState("");
  const [kontakResmi, setKontakResmi] = useState("");
  const [orgAlamat, setOrgAlamat] = useState("");
  const [deskripsi, setDeskripsi] = useState("");
  const [orgPassword, setOrgPassword] = useState("");
  const [showPassOrg, setShowPassOrg] = useState(false);
  const [jenisDokumen] = useState("SK / Akta / Surat Domisili");
  const [fileDokumen, setFileDokumen] = useState("");

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const check = validateUploadFile(file, true);
    if (!check.ok) {
      setError(check.error || "File tidak valid.");
      return;
    }
    setError("");
    setFileDokumen(file.name);
  };

  const handleSubmitMasyarakat = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const res = registerMasyarakat({
      nama,
      email,
      nomor_telepon: telepon,
      kata_sandi: password,
      alamat: alamat || "Indonesia",
    });
    if (!res.ok) {
      setError(res.error || "Gagal mendaftar.");
      return;
    }
    router.push("/masyarakat/katalog");
  };

  const handleSubmitOrganisasi = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const res = registerOrganisasi({
      nama_organisasi: namaOrg,
      penanggung_jawab: pj,
      email: orgEmail,
      kontak_resmi: kontakResmi,
      alamat: orgAlamat,
      deskripsi,
      kata_sandi: orgPassword,
      jenis_dokumen: jenisDokumen,
      file_dokumen: fileDokumen || "dokumen_legalitas_org.pdf",
    });
    if (!res.ok) {
      setError(res.error || "Gagal mendaftar organisasi.");
      return;
    }
    router.push("/organisasi");
  };

  return (
    <AuthSplitLayout
      backLabel="Kembali ke Beranda"
      backHref="/"
      maxWidthClass="max-w-xl"
    >
      <div className="flex flex-col gap-1.5 text-center pb-2">
        <h1 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-light-on-surface">
          Daftar Akun Baru
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
          Pilih jenis akun sesuai kebutuhan Anda untuk mulai menggunakan layanan LemariKita.
        </p>
      </div>

      {/* Role Tab Switcher */}
      <div className="grid grid-cols-2 gap-2 sm:gap-3 p-1 sm:p-1.5 rounded-md bg-light-surface border border-light-outline-variant">
        <button
          type="button"
          onClick={() => {
            setRoleTab("masyarakat");
            setError("");
          }}
          className={`py-2 sm:py-2.5 px-3 sm:px-4 rounded font-label text-label-md sm:text-label-lg transition-colors duration-state-change ${
            roleTab === "masyarakat"
              ? "bg-light-primary text-light-on-primary"
              : "text-light-on-surface-variant hover:bg-light-surface-variant"
          }`}
        >
          <span className="hidden sm:inline">Masyarakat Umum</span>
          <span className="sm:hidden">Masyarakat</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setRoleTab("organisasi");
            setError("");
          }}
          className={`py-2 sm:py-2.5 px-3 sm:px-4 rounded font-label text-label-md sm:text-label-lg transition-colors duration-state-change ${
            roleTab === "organisasi"
              ? "bg-light-primary text-light-on-primary"
              : "text-light-on-surface-variant hover:bg-light-surface-variant"
          }`}
        >
          <span className="hidden sm:inline">Organisasi Sosial</span>
          <span className="sm:hidden">Organisasi</span>
        </button>
      </div>

      {error && (
        <div className="p-3.5 rounded bg-error-container text-on-error-container font-body text-body-md flex items-center gap-2">
          <span
            className="material-symbols-outlined text-[18px] shrink-0"
            aria-hidden="true"
          >
            error
          </span>
          <span>{error}</span>
        </div>
      )}

      {/* Masyarakat Registration Form (AUTH-1) */}
      {roleTab === "masyarakat" ? (
        <form
          key="form-masyarakat"
          onSubmit={handleSubmitMasyarakat}
          className="flex flex-col gap-4 animate-page-enter"
        >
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
                placeholder="Nama lengkap"
                className="w-full px-3.5 py-2.5 rounded bg-light-surface border border-light-outline-variant text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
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
                placeholder="Nomor telepon aktif"
                className="w-full px-3.5 py-2.5 rounded bg-light-surface border border-light-outline-variant text-light-on-surface font-body text-body-md tabular-nums focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">
                Email
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Alamat email"
                className="w-full px-3.5 py-2.5 rounded bg-light-surface border border-light-outline-variant text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
              />
            </label>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="regPassMasyarakat"
                className="font-label text-label-md text-light-on-surface"
              >
                Kata Sandi
              </label>
              <div className="relative">
                <input
                  id="regPassMasyarakat"
                  type={showPassMasyarakat ? "text" : "password"}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Kata sandi (min. 6 karakter)"
                  className="w-full pl-3.5 pr-11 py-2.5 rounded bg-light-surface border border-light-outline-variant text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassMasyarakat((v) => !v)}
                  aria-label={
                    showPassMasyarakat
                      ? "Sembunyikan kata sandi"
                      : "Tampilkan kata sandi"
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-light-on-surface-variant hover:text-light-on-surface"
                >
                  <span
                    className="material-symbols-outlined text-[20px]"
                    aria-hidden="true"
                  >
                    {showPassMasyarakat ? "visibility_off" : "visibility"}
                  </span>
                </button>
              </div>
            </div>

            <label className="sm:col-span-2 flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">
                Alamat Lengkap (Opsional)
              </span>
              <input
                type="text"
                value={alamat}
                onChange={(e) => setAlamat(e.target.value)}
                placeholder="Alamat lengkap domisili"
                className="w-full px-3.5 py-2.5 rounded bg-light-surface border border-light-outline-variant text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
              />
            </label>
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0"
          >
            <span
              className="material-symbols-outlined text-[18px]"
              aria-hidden="true"
            >
              person_add
            </span>
            <span className="font-label text-label-lg">
              Daftar sebagai Masyarakat Umum
            </span>
          </button>
        </form>
      ) : (
        /* Organisasi Registration Form (AUTH-2) */
        <form
          key="form-organisasi"
          onSubmit={handleSubmitOrganisasi}
          className="flex flex-col gap-4 animate-page-enter"
        >
          <div className="bg-light-secondary-container text-light-on-secondary-container rounded px-4 py-3 font-body text-body-md">
            Status awal organisasi setelah mendaftar adalah{" "}
            <strong>Menunggu verifikasi</strong> hingga admin memeriksa dokumen
            pendukung.
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">
                Nama Organisasi / Lembaga
              </span>
              <input
                type="text"
                required
                value={namaOrg}
                onChange={(e) => setNamaOrg(e.target.value)}
                placeholder="Nama resmi organisasi / lembaga"
                className="w-full px-3.5 py-2.5 rounded bg-light-surface border border-light-outline-variant text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">
                Penanggung Jawab
              </span>
              <input
                type="text"
                required
                value={pj}
                onChange={(e) => setPj(e.target.value)}
                placeholder="Nama penanggung jawab"
                className="w-full px-3.5 py-2.5 rounded bg-light-surface border border-light-outline-variant text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">
                Email Resmi Lembaga
              </span>
              <input
                type="email"
                required
                value={orgEmail}
                onChange={(e) => setOrgEmail(e.target.value)}
                placeholder="Alamat email resmi lembaga"
                className="w-full px-3.5 py-2.5 rounded bg-light-surface border border-light-outline-variant text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">
                Kontak Resmi (Telepon / WA)
              </span>
              <input
                type="tel"
                required
                value={kontakResmi}
                onChange={(e) => setKontakResmi(e.target.value)}
                placeholder="Nomor telepon / WhatsApp resmi"
                className="w-full px-3.5 py-2.5 rounded bg-light-surface border border-light-outline-variant text-light-on-surface font-body text-body-md tabular-nums focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
              />
            </label>

            <label className="sm:col-span-2 flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">
                Alamat Sekretariat
              </span>
              <input
                type="text"
                required
                value={orgAlamat}
                onChange={(e) => setOrgAlamat(e.target.value)}
                placeholder="Alamat sekretariat lembaga"
                className="w-full px-3.5 py-2.5 rounded bg-light-surface border border-light-outline-variant text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
              />
            </label>

            <label className="sm:col-span-2 flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">
                Deskripsi &amp; Tujuan Lembaga
              </span>
              <textarea
                rows={2}
                required
                value={deskripsi}
                onChange={(e) => setDeskripsi(e.target.value)}
                placeholder="Deskripsi singkat kegiatan sosial lembaga"
                className="w-full px-3.5 py-2.5 rounded bg-light-surface border border-light-outline-variant text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
              />
            </label>

            <div className="sm:col-span-2 flex flex-col gap-1.5">
              <label
                htmlFor="regPassOrg"
                className="font-label text-label-md text-light-on-surface"
              >
                Kata Sandi Akun Lembaga
              </label>
              <div className="relative">
                <input
                  id="regPassOrg"
                  type={showPassOrg ? "text" : "password"}
                  required
                  minLength={6}
                  value={orgPassword}
                  onChange={(e) => setOrgPassword(e.target.value)}
                  placeholder="Kata sandi (min. 6 karakter)"
                  className="w-full pl-3.5 pr-11 py-2.5 rounded bg-light-surface border border-light-outline-variant text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassOrg((v) => !v)}
                  aria-label={
                    showPassOrg
                      ? "Sembunyikan kata sandi"
                      : "Tampilkan kata sandi"
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-light-on-surface-variant hover:text-light-on-surface"
                >
                  <span
                    className="material-symbols-outlined text-[20px]"
                    aria-hidden="true"
                  >
                    {showPassOrg ? "visibility_off" : "visibility"}
                  </span>
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface">
              Dokumen Pendukung (SK / Akta / Surat Domisili — JPG, PNG, PDF maks
              2 MB)
            </span>
            <input
              ref={fileInputRef}
              type="file"
              accept=".jpg,.jpeg,.png,.pdf"
              onChange={handleFileChange}
              className="hidden"
            />
            <div className="border border-dashed border-light-outline-variant rounded-md p-4 bg-light-surface flex items-center justify-between gap-3">
              <span className="font-body text-body-md text-light-on-surface-variant truncate">
                {fileDokumen ? `File: ${fileDokumen}` : "Belum ada file dipilih"}
              </span>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="font-label text-label-md text-light-primary hover:underline shrink-0"
              >
                Pilih File
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0"
          >
            <span
              className="material-symbols-outlined text-[18px]"
              aria-hidden="true"
            >
              corporate_fare
            </span>
            <span className="font-label text-label-lg">
              Ajukan Pendaftaran Organisasi
            </span>
          </button>
        </form>
      )}

      <p className="font-body text-body-md text-light-on-surface-variant text-center pt-4 border-t border-light-outline-variant">
        Sudah memiliki akun?{" "}
        <Link
          href="/auth"
          className="font-label text-label-lg text-light-primary hover:underline"
        >
          Masuk Sekarang
        </Link>
      </p>
    </AuthSplitLayout>
  );
}
