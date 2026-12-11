"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLemariKita } from "@/context/LemariKitaContext";
import { AuthSplitLayout } from "@/components/AuthSplitLayout";

export default function AuthLoginPage() {
  const router = useRouter();
  const { login } = useLemariKita();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState("");

  const redirectByRole = (role?: string) => {
    if (role === "admin") router.push("/admin");
    else if (role === "organisasi") router.push("/organisasi");
    else router.push("/masyarakat/katalog");
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    const res = login(email, password);
    if (!res.ok) {
      setLoginError(res.error || "Gagal masuk.");
      return;
    }
    redirectByRole(res.role);
  };

  return (
    <AuthSplitLayout backLabel="Kembali ke Beranda" backHref="/">
      <div className="flex flex-col gap-1.5 text-center pb-2">
        <h1 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-light-on-surface">
          Selamat Datang Kembali!
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant">
          Masuk ke Akun Anda
        </p>
      </div>

      {loginError && (
        <div className="p-3.5 rounded bg-error-container text-on-error-container font-body text-body-md flex items-center gap-2">
          <span
            className="material-symbols-outlined text-[18px] shrink-0"
            aria-hidden="true"
          >
            error
          </span>
          <span>{loginError}</span>
        </div>
      )}

      <form onSubmit={handleLogin} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-md text-light-on-surface">
            Email atau Nomor Telepon
          </span>
          <input
            type="text"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nama@email.id atau 0812xxxxxxxx"
            className="w-full px-3.5 py-2.5 rounded bg-light-surface border border-light-outline-variant text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
          />
        </label>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="loginPassword"
            className="font-label text-label-md text-light-on-surface"
          >
            Kata Sandi
          </label>
          <div className="relative">
            <input
              id="loginPassword"
              type={showPassword ? "text" : "password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan kata sandi"
              className="w-full pl-3.5 pr-11 py-2.5 rounded bg-light-surface border border-light-outline-variant text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={
                showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"
              }
              className="absolute right-3 top-1/2 -translate-y-1/2 text-light-on-surface-variant hover:text-light-on-surface transition-colors"
            >
              <span
                className="material-symbols-outlined text-[20px]"
                aria-hidden="true"
              >
                {showPassword ? "visibility_off" : "visibility"}
              </span>
            </button>
          </div>
          <div className="flex justify-end pt-0.5">
            <Link
              href="/auth/lupa-sandi"
              className="font-label text-label-md text-light-primary hover:underline"
            >
              Lupa kata sandi?
            </Link>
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
            login
          </span>
          <span className="font-label text-label-lg">Masuk</span>
        </button>
      </form>

      <p className="font-body text-body-md text-light-on-surface-variant text-center pt-2">
        Belum memiliki akun?{" "}
        <Link
          href="/auth/daftar"
          className="font-label text-label-lg text-light-primary hover:underline"
        >
          Daftar Sekarang
        </Link>
      </p>
    </AuthSplitLayout>
  );
}
