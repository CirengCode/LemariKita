"use client";

import React, { useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { useLemariKita } from "@/context/LemariKitaContext";
import { formatDate } from "@/lib/constants";
import {
  AssistanceRequest,
  DistributionEvidence,
  Organization,
} from "@/lib/types";
import { StatusBadge } from "@/components/StatusBadge";
import { ConfirmModal } from "@/components/ConfirmModal";

export default function AdminBantuanVerifikasiPage() {
  const {
    state,
    verifyOrganization,
    reviewAssistanceRequest,
    allocateAndHandoverAssistance,
    verifyDistributionEvidence,
  } = useLemariKita();

  const [tab, setTab] = useState<"bantuan" | "verifikasi" | "bukti">("bantuan");
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(
    null,
  );

  // Detail modal states (click card to open full details)
  const [detailReqId, setDetailReqId] = useState<string | null>(null);
  const [detailOrgId, setDetailOrgId] = useState<string | null>(null);
  const [detailEvidenceId, setDetailEvidenceId] = useState<string | null>(null);

  // Org reject/suspend modal
  const [orgModal, setOrgModal] = useState<{
    org: Organization;
    action: "ditolak" | "ditangguhkan";
  } | null>(null);
  const [orgReason, setOrgReason] = useState("");

  // Review / Adjust Assistance modal
  const [reviewReq, setReviewReq] = useState<AssistanceRequest | null>(null);
  const [reviewDecision, setReviewDecision] = useState<
    "disetujui" | "disetujui_dengan_penyesuaian" | "ditolak"
  >("disetujui");
  const [reviewReason, setReviewReason] = useState("");
  const [adjQtys, setAdjQtys] = useState<Record<string, number>>({});

  // Evidence revision modal
  const [revEvidenceId, setRevEvidenceId] = useState<string | null>(null);
  const [revNote, setRevNote] = useState("");

  const detailReq = detailReqId
    ? (state.assistance_requests.find((r) => r.id === detailReqId) ?? null)
    : null;
  const detailOrg = detailOrgId
    ? (state.organizations.find((o) => o.id === detailOrgId) ?? null)
    : null;
  const detailEvidence: DistributionEvidence | null = detailEvidenceId
    ? (state.distribution_evidences.find((e) => e.id === detailEvidenceId) ??
      null)
    : null;

  const openReviewModal = (req: AssistanceRequest) => {
    const details = state.assistance_details.filter(
      (d) => d.request_id === req.id,
    );
    const map: Record<string, number> = {};
    details.forEach((d) => {
      map[d.id] = d.jumlah_disetujui_pcs ?? d.jumlah_diminta_pcs;
    });
    setAdjQtys(map);
    setReviewDecision("disetujui");
    setReviewReason("");
    setDetailReqId(null);
    setReviewReq(req);
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewReq) return;
    const res = reviewAssistanceRequest({
      requestId: reviewReq.id,
      decision: reviewDecision,
      alasan_admin: reviewReason,
      adjustedDetails: Object.entries(adjQtys).map(([detailId, qty]) => ({
        detailId,
        jumlah_disetujui_pcs: qty,
      })),
    });
    if (!res.ok) {
      setFeedback({
        ok: false,
        msg: res.error || "Gagal menyimpan keputusan.",
      });
      return;
    }
    setReviewReq(null);
    setFeedback({
      ok: true,
      msg: `Keputusan untuk pengajuan #${reviewReq.id} berhasil disimpan.`,
    });
  };

  const handleHandover = (reqId: string) => {
    const res = allocateAndHandoverAssistance({ requestId: reqId });
    if (res.ok) {
      setDetailReqId(null);
      setFeedback({
        ok: true,
        msg: `Stok berhasil dialokasikan & diserahkan untuk #${reqId}. Berita Acara Serah Terima diterbitkan.`,
      });
    } else {
      setFeedback({
        ok: false,
        msg: res.error || "Gagal mengalokasikan stok.",
      });
    }
  };

  const canPortal = typeof document !== "undefined";

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-headline text-headline-md sm:text-headline-lg text-light-on-surface">
          Bantuan Organisasi
        </h1>
      </div>

      {/* Section Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          {
            id: "bantuan" as const,
            label: `Pengajuan Bantuan (${state.assistance_requests.length})`,
          },
          {
            id: "verifikasi" as const,
            label: `Verifikasi Organisasi (${state.organizations.length})`,
          },
          {
            id: "bukti" as const,
            label: `Bukti Penyaluran (${state.distribution_evidences.length})`,
          },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-md font-label text-label-lg transition-colors ${
              tab === t.id
                ? "bg-light-primary text-light-on-primary"
                : "bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:text-light-on-surface"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {feedback && (
        <div
          className={`p-4 rounded-md font-body text-body-md ${
            feedback.ok
              ? "bg-success-container text-on-success-container"
              : "bg-error-container text-on-error-container"
          }`}
        >
          {feedback.msg}
        </div>
      )}

      {/* TAB 1: Pengajuan Bantuan — Compact Clickable Cards */}
      {tab === "bantuan" && (
        <div
          key="tab-bantuan"
          className="flex flex-col gap-3 animate-page-enter"
        >
          {state.assistance_requests.map((req) => {
            const org = state.organizations.find(
              (o) => o.id === req.organization_id,
            );
            return (
              <button
                key={req.id}
                type="button"
                onClick={() => setDetailReqId(req.id)}
                className="w-full text-left bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 sm:p-5 hover:border-light-primary hover:shadow-sm transition-all duration-200 flex items-center justify-between gap-4"
              >
                <div className="flex flex-col gap-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-title text-title-md text-light-on-surface truncate">
                      {org?.nama_organisasi || req.organization_id}
                    </h2>
                    <StatusBadge status={req.status} />
                  </div>
                  <p className="font-body text-body-md text-light-on-surface-variant truncate">
                    {req.jenis_musibah} • {req.lokasi} •{" "}
                    {formatDate(req.tanggal)}
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-mono text-label-md text-light-primary font-semibold hidden sm:inline">
                    #{req.id}
                  </span>
                  <span
                    className="material-symbols-outlined text-[20px] text-light-on-surface-variant"
                    aria-hidden="true"
                  >
                    chevron_right
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* TAB 2: Verifikasi Organisasi — Compact Clickable Cards */}
      {tab === "verifikasi" && (
        <div
          key="tab-verifikasi"
          className="flex flex-col gap-3 animate-page-enter"
        >
          {state.organizations.map((org) => (
            <button
              key={org.id}
              type="button"
              onClick={() => setDetailOrgId(org.id)}
              className="w-full text-left bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 sm:p-5 hover:border-light-primary hover:shadow-sm transition-all duration-200 flex items-center justify-between gap-4"
            >
              <div className="flex flex-col gap-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-title text-title-md text-light-on-surface truncate">
                    {org.nama_organisasi}
                  </h2>
                  <StatusBadge status={org.status_verifikasi} />
                </div>
                <p className="font-body text-body-md text-light-on-surface-variant truncate">
                  {org.penanggung_jawab} • {org.email}
                </p>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <span className="font-mono text-label-md text-light-primary font-semibold hidden sm:inline">
                  #{org.id}
                </span>
                <span
                  className="material-symbols-outlined text-[20px] text-light-on-surface-variant"
                  aria-hidden="true"
                >
                  chevron_right
                </span>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* TAB 3: Bukti Penyaluran — Compact Clickable Cards */}
      {tab === "bukti" && (
        <div key="tab-bukti" className="flex flex-col gap-3 animate-page-enter">
          {state.distribution_evidences.length === 0 ? (
            <p className="font-body text-body-md text-light-on-surface-variant text-center py-8">
              Belum ada bukti penyaluran yang diunggah organisasi.
            </p>
          ) : (
            state.distribution_evidences.map((ev) => {
              const req = state.assistance_requests.find(
                (r) => r.id === ev.request_id,
              );
              const org = state.organizations.find(
                (o) => o.id === req?.organization_id,
              );
              return (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => setDetailEvidenceId(ev.id)}
                  className="w-full text-left bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 sm:p-5 hover:border-light-primary hover:shadow-sm transition-all duration-200 flex items-center justify-between gap-4"
                >
                  <div className="flex flex-col gap-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-title text-title-md text-light-on-surface truncate">
                        {org?.nama_organisasi || ev.request_id}
                      </h2>
                      <StatusBadge status={ev.status_verifikasi} />
                    </div>
                    <p className="font-body text-body-md text-light-on-surface-variant truncate">
                      {ev.lokasi} • {formatDate(ev.tanggal)} •{" "}
                      {ev.jumlah_disalurkan} pcs
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="font-mono text-label-md text-light-primary font-semibold hidden sm:inline">
                      #{ev.request_id}
                    </span>
                    <span
                      className="material-symbols-outlined text-[20px] text-light-on-surface-variant"
                      aria-hidden="true"
                    >
                      chevron_right
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </div>
      )}

      {/* DETAIL MODAL: Pengajuan Bantuan */}
      {canPortal &&
        detailReq &&
        (() => {
          const org = state.organizations.find(
            (o) => o.id === detailReq.organization_id,
          );
          const details = state.assistance_details.filter(
            (d) => d.request_id === detailReq.id,
          );
          return createPortal(
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-[2px] p-4 animate-fade-in"
              role="dialog"
              aria-modal="true"
            >
              <div className="w-full max-w-2xl rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col gap-4 max-h-[90vh] overflow-y-auto shadow-lg animate-scale-in">
                <div className="flex items-start justify-between gap-3 border-b border-light-outline-variant pb-3">
                  <div className="flex flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-title-md text-light-primary font-semibold">
                        #{detailReq.id}
                      </span>
                      <StatusBadge status={detailReq.status} />
                    </div>
                    <h3 className="font-headline text-headline-md text-light-on-surface">
                      {org?.nama_organisasi}
                    </h3>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      {detailReq.jenis_musibah} ({detailReq.lokasi})
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDetailReqId(null)}
                    aria-label="Tutup detail"
                    className="p-1.5 rounded text-light-on-surface-variant hover:bg-light-surface-variant"
                  >
                    <span className="material-symbols-outlined text-[20px]">
                      close
                    </span>
                  </button>
                </div>

                <dl className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-body-md bg-light-surface rounded-md p-3.5 border border-light-outline-variant">
                  <div>
                    <dt className="font-label text-label-md text-light-on-surface-variant">
                      Tanggal Pengajuan
                    </dt>
                    <dd className="text-light-on-surface">
                      {formatDate(detailReq.tanggal)}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-label text-label-md text-light-on-surface-variant">
                      Jumlah Korban
                    </dt>
                    <dd className="font-mono text-light-on-surface">
                      {detailReq.jumlah_korban} orang/KK
                    </dd>
                  </div>
                  <div>
                    <dt className="font-label text-label-md text-light-on-surface-variant">
                      Dokumentasi
                    </dt>
                    <dd className="font-mono text-label-md text-light-primary truncate">
                      {detailReq.dokumentasi}
                    </dd>
                  </div>
                </dl>

                <div className="flex flex-col gap-1">
                  <span className="font-label text-label-md text-light-on-surface-variant">
                    Alasan / Keterangan Kejadian
                  </span>
                  <p className="font-body text-body-md text-light-on-surface">
                    {detailReq.alasan}
                  </p>
                </div>

                <div className="flex flex-col gap-2">
                  <span className="font-label text-label-md text-light-on-surface-variant">
                    Rincian Kebutuhan Pakaian
                  </span>
                  <div className="flex flex-col gap-2">
                    {details.map((d) => {
                      const avail = state.clothing_items.filter(
                        (i) =>
                          i.status_stok === "tersedia" &&
                          !i.nonaktif &&
                          i.kategori === d.kategori,
                      ).length;
                      return (
                        <div
                          key={d.id}
                          className="px-3.5 py-2.5 rounded bg-light-surface border border-light-outline-variant font-body text-body-md flex flex-wrap items-center justify-between gap-2"
                        >
                          <span className="font-medium text-light-on-surface">
                            {d.kategori} ({d.ukuran})
                          </span>
                          <span className="font-mono text-label-md text-light-on-surface-variant">
                            Diminta:{" "}
                            <strong>{d.jumlah_diminta_lusin} lusin</strong> (
                            {d.jumlah_diminta_pcs} pcs) • Stok: {avail} pcs
                            {d.jumlah_disetujui_pcs !== undefined &&
                              ` • Disetujui: ${d.jumlah_disetujui_pcs} pcs`}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {detailReq.alasan_admin && (
                  <div className="p-3.5 rounded bg-light-secondary-container/60 border border-light-outline-variant font-body text-body-md text-light-on-surface">
                    <strong>Catatan Admin:</strong> {detailReq.alasan_admin}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-end gap-2 pt-3 border-t border-light-outline-variant">
                  <button
                    type="button"
                    onClick={() => setDetailReqId(null)}
                    className="px-4 py-2 rounded bg-light-surface-variant text-light-on-surface font-label text-label-md"
                  >
                    Tutup
                  </button>
                  {(detailReq.status === "menunggu_pemeriksaan" ||
                    detailReq.status === "sedang_ditinjau") && (
                    <button
                      type="button"
                      onClick={() => openReviewModal(detailReq)}
                      className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md"
                    >
                      Tinjau / Sesuaikan / Tolak
                    </button>
                  )}
                  {detailReq.status === "disetujui" && (
                    <button
                      type="button"
                      onClick={() => handleHandover(detailReq.id)}
                      className="px-4 py-2 rounded bg-success text-on-success font-label text-label-md"
                    >
                      Alokasikan Stok &amp; Serahkan (Terbitkan BAST)
                    </button>
                  )}
                </div>
              </div>
            </div>,
            document.body,
          );
        })()}

      {/* DETAIL MODAL: Verifikasi Organisasi */}
      {canPortal &&
        detailOrg &&
        (() => {
          const docs = state.organization_documents.filter(
            (d) => d.organization_id === detailOrg.id,
          );
          return createPortal(
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-[2px] p-4 animate-fade-in"
              role="dialog"
              aria-modal="true"
            >
              <div className="w-full max-w-2xl rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col gap-4 max-h-[90vh] overflow-y-auto shadow-lg animate-scale-in">
                <div className="flex items-start justify-between gap-3 border-b border-light-outline-variant pb-3">
                  <div className="flex flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-title-md text-light-primary font-semibold">
                        #{detailOrg.id}
                      </span>
                      <StatusBadge status={detailOrg.status_verifikasi} />
                    </div>
                    <h3 className="font-headline text-headline-md text-light-on-surface">
                      {detailOrg.nama_organisasi}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDetailOrgId(null)}
                    aria-label="Tutup detail"
                    className="p-1.5 rounded text-light-on-surface-variant hover:bg-light-surface-variant"
                  >
                    <span className="material-symbols-outlined text-[20px]">
                      close
                    </span>
                  </button>
                </div>

                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-body-md bg-light-surface rounded-md p-3.5 border border-light-outline-variant">
                  <div>
                    <dt className="font-label text-label-md text-light-on-surface-variant">
                      Penanggung Jawab (PIC)
                    </dt>
                    <dd className="text-light-on-surface">
                      {detailOrg.penanggung_jawab}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-label text-label-md text-light-on-surface-variant">
                      Email Resmi
                    </dt>
                    <dd className="text-light-on-surface">{detailOrg.email}</dd>
                  </div>
                  <div>
                    <dt className="font-label text-label-md text-light-on-surface-variant">
                      Kontak Resmi
                    </dt>
                    <dd className="font-mono text-light-on-surface">
                      {detailOrg.kontak_resmi}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-label text-label-md text-light-on-surface-variant">
                      Alamat Sekretariat
                    </dt>
                    <dd className="text-light-on-surface">
                      {detailOrg.alamat}
                    </dd>
                  </div>
                </dl>

                <div className="flex flex-col gap-1">
                  <span className="font-label text-label-md text-light-on-surface-variant">
                    Deskripsi Lembaga
                  </span>
                  <p className="font-body text-body-md text-light-on-surface">
                    {detailOrg.deskripsi}
                  </p>
                </div>

                <div className="flex flex-col gap-2">
                  <span className="font-label text-label-md text-light-on-surface-variant">
                    Dokumen Pendukung
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {docs.map((doc) => (
                      <span
                        key={doc.id}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-light-surface border border-light-outline-variant font-mono text-label-md"
                      >
                        <span className="material-symbols-outlined text-[15px]">
                          description
                        </span>
                        {doc.jenis_dokumen}: {doc.file_dokumen}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2 pt-3 border-t border-light-outline-variant">
                  <button
                    type="button"
                    onClick={() => setDetailOrgId(null)}
                    className="px-4 py-2 rounded bg-light-surface-variant text-light-on-surface font-label text-label-md"
                  >
                    Tutup
                  </button>
                  {detailOrg.status_verifikasi !== "terverifikasi" && (
                    <button
                      type="button"
                      onClick={() => {
                        verifyOrganization(detailOrg.id, "terverifikasi");
                        setDetailOrgId(null);
                        setFeedback({
                          ok: true,
                          msg: `${detailOrg.nama_organisasi} berhasil diverifikasi.`,
                        });
                      }}
                      className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md"
                    >
                      Setujui / Verifikasi
                    </button>
                  )}
                  {detailOrg.status_verifikasi === "menunggu_verifikasi" && (
                    <button
                      type="button"
                      onClick={() => {
                        setDetailOrgId(null);
                        setOrgModal({ org: detailOrg, action: "ditolak" });
                      }}
                      className="px-4 py-2 rounded bg-error-container text-on-error-container font-label text-label-md"
                    >
                      Tolak
                    </button>
                  )}
                  {detailOrg.status_verifikasi === "terverifikasi" && (
                    <button
                      type="button"
                      onClick={() => {
                        setDetailOrgId(null);
                        setOrgModal({ org: detailOrg, action: "ditangguhkan" });
                      }}
                      className="px-4 py-2 rounded bg-warning-container text-on-warning-container font-label text-label-md"
                    >
                      Tangguhkan
                    </button>
                  )}
                </div>
              </div>
            </div>,
            document.body,
          );
        })()}

      {/* DETAIL MODAL: Bukti Penyaluran */}
      {canPortal &&
        detailEvidence &&
        (() => {
          const req = state.assistance_requests.find(
            (r) => r.id === detailEvidence.request_id,
          );
          const org = state.organizations.find(
            (o) => o.id === req?.organization_id,
          );
          return createPortal(
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-[2px] p-4 animate-fade-in"
              role="dialog"
              aria-modal="true"
            >
              <div className="w-full max-w-2xl rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col gap-4 max-h-[90vh] overflow-y-auto shadow-lg animate-scale-in">
                <div className="flex items-start justify-between gap-3 border-b border-light-outline-variant pb-3">
                  <div className="flex flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-title-md text-light-primary font-semibold">
                        #{detailEvidence.request_id}
                      </span>
                      <StatusBadge status={detailEvidence.status_verifikasi} />
                    </div>
                    <h3 className="font-headline text-headline-md text-light-on-surface">
                      {org?.nama_organisasi} — {detailEvidence.lokasi}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDetailEvidenceId(null)}
                    aria-label="Tutup detail"
                    className="p-1.5 rounded text-light-on-surface-variant hover:bg-light-surface-variant"
                  >
                    <span className="material-symbols-outlined text-[20px]">
                      close
                    </span>
                  </button>
                </div>

                <div className="rounded-md overflow-hidden border border-light-outline-variant bg-light-surface">
                  {detailEvidence.foto_kegiatan.startsWith(
                    "data:application/pdf",
                  ) ? (
                    <div className="p-6 flex flex-col items-center justify-center gap-3 text-center">
                      <span
                        className="material-symbols-outlined text-[40px] text-light-primary"
                        aria-hidden="true"
                      >
                        picture_as_pdf
                      </span>
                      <p className="font-body text-body-md text-light-on-surface">
                        Bukti penyaluran diunggah dalam format dokumen PDF.
                      </p>
                      <a
                        href={detailEvidence.foto_kegiatan}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-md transition-colors"
                      >
                        <span
                          className="material-symbols-outlined text-[16px]"
                          aria-hidden="true"
                        >
                          open_in_new
                        </span>
                        <span>Buka Dokumen PDF</span>
                      </a>
                    </div>
                  ) : (
                    <Image
                      src={detailEvidence.foto_kegiatan}
                      alt="Bukti penyaluran"
                      width={640}
                      height={360}
                      unoptimized
                      className="w-full h-56 object-cover"
                    />
                  )}
                </div>

                <dl className="grid grid-cols-2 gap-3 text-body-md bg-light-surface rounded-md p-3.5 border border-light-outline-variant">
                  <div>
                    <dt className="font-label text-label-md text-light-on-surface-variant">
                      Tanggal Penyaluran
                    </dt>
                    <dd className="text-light-on-surface">
                      {formatDate(detailEvidence.tanggal)}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-label text-label-md text-light-on-surface-variant">
                      Jumlah Disalurkan
                    </dt>
                    <dd className="font-mono font-semibold text-light-on-surface">
                      {detailEvidence.jumlah_disalurkan} pcs
                    </dd>
                  </div>
                </dl>

                <div className="flex flex-col gap-1">
                  <span className="font-label text-label-md text-light-on-surface-variant">
                    Laporan Penyaluran
                  </span>
                  <p className="font-body text-body-md text-light-on-surface">
                    {detailEvidence.laporan}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2 pt-3 border-t border-light-outline-variant">
                  <button
                    type="button"
                    onClick={() => setDetailEvidenceId(null)}
                    className="px-4 py-2 rounded bg-light-surface-variant text-light-on-surface font-label text-label-md"
                  >
                    Tutup
                  </button>
                  {detailEvidence.status_verifikasi ===
                    "menunggu_verifikasi" && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setDetailEvidenceId(null);
                          setRevEvidenceId(detailEvidence.id);
                        }}
                        className="px-4 py-2 rounded bg-warning-container text-on-warning-container font-label text-label-md"
                      >
                        Minta Perbaikan
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          verifyDistributionEvidence(
                            detailEvidence.id,
                            "diterima",
                          );
                          setDetailEvidenceId(null);
                          setFeedback({
                            ok: true,
                            msg: `Bukti penyaluran #${detailEvidence.request_id} diterima. Status pengajuan menjadi Selesai.`,
                          });
                        }}
                        className="px-4 py-2 rounded bg-success text-on-success font-label text-label-md"
                      >
                        Terima Bukti (Selesai)
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>,
            document.body,
          );
        })()}

      {/* Modal Review / Adjust Assistance (BAN-1) */}
      {canPortal &&
        reviewReq &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-[2px] p-4 animate-fade-in"
            role="dialog"
            aria-modal="true"
          >
            <form
              onSubmit={handleSubmitReview}
              className="w-full max-w-lg rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col gap-4 max-h-[90vh] overflow-y-auto shadow-lg animate-scale-in"
            >
              <h3 className="font-headline text-headline-md text-light-on-surface">
                Tinjau Pengajuan #{reviewReq.id}
              </h3>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">
                  Keputusan Admin
                </span>
                <select
                  value={reviewDecision}
                  onChange={(e) =>
                    setReviewDecision(
                      e.target.value as
                        | "disetujui"
                        | "disetujui_dengan_penyesuaian"
                        | "ditolak",
                    )
                  }
                  className="px-3 py-2 rounded bg-light-surface border border-light-outline-variant font-body text-body-md"
                >
                  <option value="disetujui">Setujui Penuh</option>
                  <option value="disetujui_dengan_penyesuaian">
                    Setujui dengan Penyesuaian Jumlah
                  </option>
                  <option value="ditolak">Tolak Pengajuan</option>
                </select>
              </label>

              {reviewDecision === "disetujui_dengan_penyesuaian" && (
                <div className="flex flex-col gap-2">
                  <span className="font-label text-label-md">
                    Sesuaikan Jumlah Disetujui (Pcs)
                  </span>
                  {state.assistance_details
                    .filter((d) => d.request_id === reviewReq.id)
                    .map((d) => (
                      <div
                        key={d.id}
                        className="flex items-center justify-between gap-2 p-2.5 rounded bg-light-surface border border-light-outline-variant"
                      >
                        <span className="font-body text-body-md">
                          {d.kategori} ({d.ukuran}) — Diminta{" "}
                          {d.jumlah_diminta_pcs} pcs
                        </span>
                        <input
                          type="number"
                          min={0}
                          max={d.jumlah_diminta_pcs}
                          value={adjQtys[d.id] ?? d.jumlah_diminta_pcs}
                          onChange={(e) =>
                            setAdjQtys((prev) => ({
                              ...prev,
                              [d.id]: Math.max(0, Number(e.target.value) || 0),
                            }))
                          }
                          className="w-24 px-2.5 py-1 rounded bg-light-surface-container-lowest border border-light-outline-variant font-mono text-mono-md"
                        />
                      </div>
                    ))}
                </div>
              )}

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">
                  Alasan / Catatan Admin{" "}
                  {reviewDecision !== "disetujui" ? "(Wajib)" : "(Opsional)"}
                </span>
                <textarea
                  rows={3}
                  required={reviewDecision !== "disetujui"}
                  value={reviewReason}
                  onChange={(e) => setReviewReason(e.target.value)}
                  placeholder="Alasan penyesuaian stok atau penolakan"
                  className="px-3 py-2 rounded bg-light-surface border border-light-outline-variant font-body text-body-md"
                />
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setReviewReq(null)}
                  className="px-4 py-2 rounded bg-light-surface-variant text-light-on-surface font-label text-label-lg"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-lg"
                >
                  Simpan Keputusan
                </button>
              </div>
            </form>
          </div>,
          document.body,
        )}

      {/* Modal Reject/Suspend Org */}
      <ConfirmModal
        open={Boolean(orgModal)}
        title={
          orgModal?.action === "ditolak"
            ? "Tolak Verifikasi Organisasi?"
            : "Tangguhkan Organisasi?"
        }
        description={`Tindakan ini akan mengubah status ${orgModal?.org.nama_organisasi} menjadi ${orgModal?.action}.`}
        confirmLabel="Simpan"
        variant="danger"
        requireReason
        reasonValue={orgReason}
        onReasonChange={setOrgReason}
        onConfirm={() => {
          if (!orgModal) return;
          verifyOrganization(orgModal.org.id, orgModal.action, orgReason);
          setFeedback({
            ok: true,
            msg: `Status ${orgModal.org.nama_organisasi} diperbarui.`,
          });
          setOrgModal(null);
          setOrgReason("");
        }}
        onCancel={() => {
          setOrgModal(null);
          setOrgReason("");
        }}
      />

      {/* Modal Request Evidence Revision */}
      <ConfirmModal
        open={Boolean(revEvidenceId)}
        title="Minta Perbaikan Bukti Penyaluran"
        description="Organisasi akan diminta mengunggah ulang atau melengkapi laporan bukti penyaluran sebelum dapat mengajukan bantuan baru."
        confirmLabel="Kirim Permintaan Perbaikan"
        variant="danger"
        requireReason
        reasonValue={revNote}
        onReasonChange={setRevNote}
        reasonPlaceholder="Tuliskan hal yang perlu diperbaiki pada bukti penyaluran..."
        onConfirm={() => {
          if (!revEvidenceId) return;
          verifyDistributionEvidence(revEvidenceId, "perlu_perbaikan", revNote);
          setFeedback({
            ok: true,
            msg: "Permintaan perbaikan bukti penyaluran dikirim ke organisasi.",
          });
          setRevEvidenceId(null);
          setRevNote("");
        }}
        onCancel={() => {
          setRevEvidenceId(null);
          setRevNote("");
        }}
      />
    </div>
  );
}
