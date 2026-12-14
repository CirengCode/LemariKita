"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { useLemariKita } from "@/context/LemariKitaContext";
import { User } from "@/lib/types";
import { AuthSplitLayout } from "@/components/AuthSplitLayout";

export default function LupaKataSandiPage() {
  const { state, resetPassword } = useLemariKita();

  const [step, setStep] = useState<"contact" | "otp" | "new_password" | "done">(
    "contact"
  );
  const [contactInput, setContactInput] = useState("");
  const [matchedUser, setMatchedUser] = useState<User | null>(null);
  const [otpDigits, setOtpDigits] = useState<string[]>(["", "", "", ""]);
  const [resendNotice, setResendNotice] = useState(false);
  const [newPass, setNewPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [error, setError] = useState("");

  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);

  // Step 1: Verify either registered email OR registered phone number
  const handleSendContact = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const raw = contactInput.trim();
    const rawLower = raw.toLowerCase();
    const rawDigits = raw.replace(/\D/g, "");

    const found = state.users.find((u) => {
      const emailMatch = u.email.toLowerCase() === rawLower;
      const phoneMatch =
        rawDigits.length >= 6 &&
        u.nomor_telepon.replace(/\D/g, "") === rawDigits;
      return emailMatch || phoneMatch;
    });

    if (!found) {
      setError("Email atau nomor telepon tidak ditemukan pada akun terdaftar.");
      return;
    }

    setMatchedUser(found);
    setOtpDigits(["", "", "", ""]);
    setResendNotice(false);
    setStep("otp");
  };

  // Step 2: 4-digit OTP input handlers (prototype: any 4 digits accepted)
  const handleOtpChange = (index: number, value: string) => {
    const clean = value.replace(/\D/g, "");
    if (!clean) {
      const next = [...otpDigits];
      next[index] = "";
      setOtpDigits(next);
      return;
    }

    if (clean.length > 1) {
      const next = [...otpDigits];
      for (let i = 0; i < 4 && i < clean.length; i++) {
        next[i] = clean[i];
      }
      setOtpDigits(next);
      const focusIdx = Math.min(clean.length, 3);
      otpRefs.current[focusIdx]?.focus();
      return;
    }

    const next = [...otpDigits];
    next[index] = clean[0];
    setOtpDigits(next);
    if (index < 3) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === "Backspace" && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleResendOtp = () => {
    setResendNotice(true);
    setTimeout(() => setResendNotice(false), 3000);
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (otpDigits.some((d) => d === "")) {
      setError("Masukkan 4 digit kode verifikasi terlebih dahulu.");
      return;
    }
    setStep("new_password");
  };

  // Step 3: Set new password
  const handleSaveNewPassword = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!matchedUser) {
      setStep("contact");
      return;
    }
    if (newPass.trim().length < 6) {
      setError("Kata sandi baru minimal 6 karakter.");
      return;
    }
    if (newPass !== confirmPass) {
      setError("Konfirmasi kata sandi baru tidak cocok.");
      return;
    }

    const res = resetPassword({
      email: matchedUser.email,
      nomor_telepon: matchedUser.nomor_telepon,
      kata_sandi_baru: newPass,
    });
    if (!res.ok) {
      setError(res.error || "Gagal menyimpan kata sandi baru.");
      return;
    }
    setStep("done");
  };

  // Step 4: Full-screen Kata Sandi Berhasil Diubah (matching Stitch success screen)
  if (step === "done") {
    return (
      <div
        key="step-done"
        className="min-h-screen w-full bg-light-surface-container-lowest p-8 sm:p-12 lg:p-16 flex items-center justify-center animate-page-enter"
      >
        <section className="w-full max-w-md mx-auto flex flex-col items-center text-center gap-6">
          <img
            src="/logo-lemarikita-full.svg"
            alt="Logo LemariKita"
            className="w-40 h-40 sm:w-44 sm:h-44 object-contain"
          />

          <div className="flex flex-col items-center gap-2">
            <h1 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-light-on-surface">
              Kata Sandi Berhasil Diubah
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              Kata sandi akun LemariKita Anda telah diperbarui. Silakan masuk kembali menggunakan kata sandi baru Anda.
            </p>
          </div>

          <Link
            href="/auth"
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0"
          >
            <span
              className="material-symbols-outlined text-[18px]"
              aria-hidden="true"
            >
              login
            </span>
            <span className="font-label text-label-lg">Masuk Sekarang</span>
          </Link>
        </section>
      </div>
    );
  }

  // Step 1: Lupa Kata Sandi
  if (step === "contact") {
    return (
      <AuthSplitLayout backLabel="Kembali ke Masuk" backHref="/auth">
        <div key="step-contact" className="flex flex-col gap-6 animate-page-enter">
          <div className="flex flex-col gap-1.5 text-center pb-2">
            <h1 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-light-on-surface">
              Lupa Kata Sandi?
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              Kode verifikasi akan dikirimkan ke email atau nomor telepon yang terdaftar
            </p>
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

          <form onSubmit={handleSendContact} className="flex flex-col gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">
                Email atau Nomor Telepon
              </span>
              <input
                type="text"
                required
                value={contactInput}
                onChange={(e) => setContactInput(e.target.value)}
                placeholder="Email atau nomor telepon terdaftar"
                className="w-full px-3.5 py-2.5 rounded bg-light-surface border border-light-outline-variant text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
              />
            </label>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center px-5 py-3 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0"
            >
              <span className="font-label text-label-lg">Kirim</span>
            </button>
          </form>
        </div>
      </AuthSplitLayout>
    );
  }

  // Step 2: Verifikasi Kode (4-digit OTP)
  if (step === "otp") {
    return (
      <AuthSplitLayout
        backLabel="Kembali"
        onBackClick={() => {
          setError("");
          setStep("contact");
        }}
      >
        <div key="step-otp" className="flex flex-col gap-6 animate-page-enter">
          <div className="flex flex-col gap-1.5 text-center pb-2">
            <h1 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-light-on-surface">
              Verifikasi Kode
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              Silakan masukkan kode yang baru saja kami kirimkan ke{" "}
              <span className="font-label text-label-md text-light-primary">
                {contactInput.trim()}
              </span>
            </p>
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

          <form onSubmit={handleVerifyOtp} className="flex flex-col gap-6">
            <div
              className="grid grid-cols-4 gap-3 max-w-xs mx-auto w-full"
              aria-label="4 digit kode verifikasi"
            >
              {otpDigits.map((digit, idx) => (
                <input
                  key={idx}
                  ref={(el) => {
                    otpRefs.current[idx] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  value={digit}
                  placeholder="-"
                  onChange={(e) => handleOtpChange(idx, e.target.value)}
                  onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                  aria-label={`Digit ${idx + 1}`}
                  className="w-full h-14 text-center rounded-md bg-light-surface border border-light-outline-variant text-light-on-surface font-headline text-headline-md focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none tabular-nums transition-colors"
                />
              ))}
            </div>

            <div className="flex flex-col items-center gap-1 text-center">
              <span className="font-body text-body-md text-light-on-surface-variant">
                Belum menerima kode OTP?
              </span>
              <button
                type="button"
                onClick={handleResendOtp}
                className="font-label text-label-md text-light-on-surface underline hover:text-light-primary transition-colors"
              >
                Kirim Ulang Kode
              </button>
              {resendNotice && (
                <span className="font-body text-label-md text-success pt-1">
                  Kode verifikasi baru telah dikirim ulang.
                </span>
              )}
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center px-5 py-3 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0"
            >
              <span className="font-label text-label-lg">Verifikasi</span>
            </button>
          </form>
        </div>
      </AuthSplitLayout>
    );
  }

  // Step 3: Atur Kata Sandi Baru
  return (
    <AuthSplitLayout
      backLabel="Kembali"
      onBackClick={() => {
        setError("");
        setStep("otp");
      }}
    >
      <div key="step-new-pass" className="flex flex-col gap-6 animate-page-enter">
        <div className="flex flex-col gap-1.5 text-center pb-2">
          <h1 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-light-on-surface">
            Atur Kata Sandi Baru
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
            Buat kata sandi baru yang kuat untuk mengamankan akun LemariKita Anda.
          </p>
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

        <form onSubmit={handleSaveNewPassword} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="newPassword"
              className="font-label text-label-md text-light-on-surface"
            >
              Kata Sandi Baru
            </label>
            <div className="relative">
              <input
                id="newPassword"
                type={showNewPass ? "text" : "password"}
                required
                minLength={6}
                value={newPass}
                onChange={(e) => setNewPass(e.target.value)}
                placeholder="Kata sandi baru (min. 6 karakter)"
                className="w-full pl-3.5 pr-11 py-2.5 rounded bg-light-surface border border-light-outline-variant text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowNewPass((v) => !v)}
                aria-label={
                  showNewPass
                    ? "Sembunyikan kata sandi baru"
                    : "Tampilkan kata sandi baru"
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 text-light-on-surface-variant hover:text-light-on-surface transition-colors"
              >
                <span
                  className="material-symbols-outlined text-[20px]"
                  aria-hidden="true"
                >
                  {showNewPass ? "visibility_off" : "visibility"}
                </span>
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="confirmPassword"
              className="font-label text-label-md text-light-on-surface"
            >
              Konfirmasi Kata Sandi Baru
            </label>
            <div className="relative">
              <input
                id="confirmPassword"
                type={showConfirmPass ? "text" : "password"}
                required
                minLength={6}
                value={confirmPass}
                onChange={(e) => setConfirmPass(e.target.value)}
                placeholder="Konfirmasi kata sandi baru"
                className="w-full pl-3.5 pr-11 py-2.5 rounded bg-light-surface border border-light-outline-variant text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPass((v) => !v)}
                aria-label={
                  showConfirmPass
                    ? "Sembunyikan konfirmasi kata sandi"
                    : "Tampilkan konfirmasi kata sandi"
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 text-light-on-surface-variant hover:text-light-on-surface transition-colors"
              >
                <span
                  className="material-symbols-outlined text-[20px]"
                  aria-hidden="true"
                >
                  {showConfirmPass ? "visibility_off" : "visibility"}
                </span>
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
              lock_reset
            </span>
            <span className="font-label text-label-lg">
              Simpan Kata Sandi Baru
            </span>
          </button>
        </form>
      </div>
    </AuthSplitLayout>
  );
}
