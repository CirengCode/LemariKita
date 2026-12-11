"use client";

import React from "react";

const STATUS_CONFIG: Record<
  string,
  { label: string; className: string; icon?: string }
> = {
  // Akun & Verifikasi
  aktif: {
    label: "Aktif",
    className: "bg-success-container text-on-success-container",
  },
  ditangguhkan: {
    label: "Ditangguhkan",
    className: "bg-error-container text-on-error-container",
  },
  menunggu_verifikasi: {
    label: "Menunggu Verifikasi",
    className: "bg-warning-container text-on-warning-container",
  },
  terverifikasi: {
    label: "Terverifikasi",
    className: "bg-success-container text-on-success-container",
    icon: "verified",
  },
  ditolak: {
    label: "Ditolak",
    className: "bg-error-container text-on-error-container",
  },

  // Donasi
  menunggu_penyerahan: {
    label: "Menunggu Penyerahan",
    className: "bg-warning-container text-on-warning-container",
  },
  sedang_diperiksa: {
    label: "Sedang Diperiksa",
    className: "bg-light-secondary-container text-light-on-secondary-container",
  },
  diterima: {
    label: "Diterima",
    className: "bg-success-container text-on-success-container",
  },
  diterima_sebagian: {
    label: "Diterima Sebagian",
    className: "bg-light-secondary-container text-light-on-secondary-container",
  },
  kedaluwarsa: {
    label: "Kedaluwarsa",
    className: "bg-light-surface-variant text-light-on-surface-variant",
  },

  // Stok
  tersedia: {
    label: "Tersedia",
    className: "bg-success-container text-on-success-container",
  },
  dipesan: {
    label: "Pending",
    className: "bg-warning-container text-on-warning-container",
  },
  dialokasikan: {
    label: "Dialokasikan",
    className: "bg-light-secondary-container text-light-on-secondary-container",
  },
  dikeluarkan: {
    label: "Habis",
    className: "bg-light-surface-variant text-light-on-surface-variant",
  },

  // Kondisi
  "Sangat baik": {
    label: "Sangat baik",
    className: "bg-success-container text-on-success-container",
  },
  Baik: {
    label: "Baik",
    className: "bg-light-secondary-container text-light-on-secondary-container",
  },
  "Cukup layak": {
    label: "Cukup layak",
    className: "bg-light-surface-variant text-light-on-surface-variant",
  },

  // Pesanan
  menunggu_konfirmasi: {
    label: "Menunggu Konfirmasi",
    className: "bg-warning-container text-on-warning-container",
  },
  diproses: {
    label: "Diproses",
    className: "bg-light-secondary-container text-light-on-secondary-container",
  },
  siap_diambil: {
    label: "Siap Diambil",
    className: "bg-light-primary text-light-on-primary",
  },
  dikirim: {
    label: "Dikirim",
    className: "bg-light-primary-container text-light-on-primary-container",
  },
  selesai: {
    label: "Selesai",
    className: "bg-success-container text-on-success-container",
  },
  dibatalkan: {
    label: "Dibatalkan",
    className: "bg-error-container text-on-error-container",
  },

  // Bantuan Organisasi
  menunggu_pemeriksaan: {
    label: "Menunggu Pemeriksaan",
    className: "bg-warning-container text-on-warning-container",
  },
  sedang_ditinjau: {
    label: "Sedang Ditinjau",
    className: "bg-light-secondary-container text-light-on-secondary-container",
  },
  disetujui: {
    label: "Disetujui",
    className: "bg-success-container text-on-success-container",
  },
  disetujui_dengan_penyesuaian: {
    label: "Disetujui dengan Penyesuaian",
    className: "bg-warning-container text-on-warning-container",
  },
  dibatalkan_organisasi: {
    label: "Dibatalkan Organisasi",
    className: "bg-error-container text-on-error-container",
  },
  telah_diserahkan: {
    label: "Telah Diserahkan",
    className: "bg-light-primary-container text-light-on-primary-container",
  },
  menunggu_bukti_penyaluran: {
    label: "Menunggu Bukti Penyaluran",
    className: "bg-warning-container text-on-warning-container",
  },
  perlu_perbaikan: {
    label: "Perlu Perbaikan",
    className: "bg-error-container text-on-error-container",
  },
};

export function StatusBadge({
  status,
  customLabel,
}: {
  status: string;
  customLabel?: string;
}) {
  const cfg = STATUS_CONFIG[status] ?? {
    label: status.replace(/_/g, " "),
    className: "bg-light-surface-variant text-light-on-surface-variant",
  };

  return (
    <span
      role="status"
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-label text-label-md whitespace-nowrap ${cfg.className}`}
    >
      {cfg.icon && (
        <span
          className="material-symbols-outlined text-[14px]"
          aria-hidden="true"
        >
          {cfg.icon}
        </span>
      )}
      <span>{customLabel ?? cfg.label}</span>
    </span>
  );
}
