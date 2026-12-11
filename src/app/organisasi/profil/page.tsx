"use client";

import React, { useState } from "react";
import { useLemariKita } from "@/context/LemariKitaContext";
import { StatusBadge } from "@/components/StatusBadge";

export default function ProfilOrganisasiPage() {
  const { state, currentOrg, updateOrganizationProfile } = useLemariKita();

  const [namaOrg, setNamaOrg] = useState(currentOrg?.nama_organisasi || "");
  const [pj, setPj] = useState(currentOrg?.penanggung_jawab || "");
  const [kontak, setKontak] = useState(currentOrg?.kontak_resmi || "");
  const [alamat, setAlamat] = useState(currentOrg?.alamat || "");
  const [deskripsi, setDeskripsi] = useState(currentOrg?.deskripsi || "");
  const [saved, setSaved] = useState(false);

  if (!currentOrg) {
    return (
      <div className="py-12 text-center">
        <p className="font-body text-body-md text-light-on-surface-variant">
          Silakan masuk sebagai Organisasi Sosial.
        </p>
      </div>
    );
  }

  const docs = state.organization_documents.filter(
    (d) => d.organization_id === currentOrg.id
  );

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateOrganizationProfile({
      nama_organisasi: namaOrg,
      penanggung_jawab: pj,
      kontak_resmi: kontak,
      alamat,
      deskripsi,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-md sm:text-headline-lg text-light-on-surface">
            Profil Lembaga
          </h1>
        </div>
        <StatusBadge status={currentOrg.status_verifikasi} />
      </div>

      {currentOrg.alasan_penolakan && (
        <div className="p-4 rounded bg-error-container text-on-error-container font-body text-body-md">
          <strong>Catatan Admin:</strong> {currentOrg.alasan_penolakan}
        </div>
      )}

      {saved && (
        <div className="p-4 rounded bg-success-container text-on-success-container font-body text-body-md">
          Profil organisasi berhasil diperbarui.
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md">Nama Organisasi</span>
            <input
              type="text"
              required
              value={namaOrg}
              onChange={(e) => setNamaOrg(e.target.value)}
              className="px-3.5 py-2.5 rounded bg-light-surface border border-light-outline-variant font-body text-body-md"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md">Penanggung Jawab</span>
            <input
              type="text"
              required
              value={pj}
              onChange={(e) => setPj(e.target.value)}
              className="px-3.5 py-2.5 rounded bg-light-surface border border-light-outline-variant font-body text-body-md"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md">Email Resmi</span>
            <input
              type="email"
              disabled
              value={currentOrg.email}
              className="px-3.5 py-2.5 rounded bg-light-surface-container border border-light-outline-variant font-body text-body-md text-light-on-surface-variant"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md">Kontak Resmi</span>
            <input
              type="tel"
              required
              value={kontak}
              onChange={(e) => setKontak(e.target.value)}
              className="px-3.5 py-2.5 rounded bg-light-surface border border-light-outline-variant font-mono text-mono-md"
            />
          </label>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-md">Alamat Sekretariat</span>
          <input
            type="text"
            required
            value={alamat}
            onChange={(e) => setAlamat(e.target.value)}
            className="px-3.5 py-2.5 rounded bg-light-surface border border-light-outline-variant font-body text-body-md"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-md">Deskripsi &amp; Tujuan</span>
          <textarea
            rows={3}
            required
            value={deskripsi}
            onChange={(e) => setDeskripsi(e.target.value)}
            className="px-3.5 py-2.5 rounded bg-light-surface border border-light-outline-variant font-body text-body-md"
          />
        </label>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            className="px-5 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-lg"
          >
            Simpan Profil Lembaga
          </button>
        </div>
      </form>

      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-3">
        <h2 className="font-headline text-headline-md text-light-on-surface">
          Dokumen Legalitas &amp; Pendukung
        </h2>
        <ul className="divide-y divide-light-outline-variant">
          {docs.map((doc) => (
            <li
              key={doc.id}
              className="py-3 flex items-center justify-between gap-2"
            >
              <div>
                <p className="font-label text-label-lg text-light-on-surface">
                  {doc.jenis_dokumen}
                </p>
                <p className="font-mono text-mono-md text-light-on-surface-variant">
                  {doc.file_dokumen}
                </p>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                Tersimpan
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
