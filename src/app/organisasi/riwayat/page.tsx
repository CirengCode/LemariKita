"use client";

import React, { useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useLemariKita } from "@/context/LemariKitaContext";
import { formatDate, validateUploadFile } from "@/lib/constants";
import { getEvidenceSvgDataUri } from "@/lib/clothing-visuals";
import { AssistanceRequest } from "@/lib/types";
import { StatusBadge } from "@/components/StatusBadge";
import { ConfirmModal } from "@/components/ConfirmModal";

const TIMELINE_STEPS = [
  { key: "menunggu_pemeriksaan", label: "Diajukan" },
  { key: "disetujui", label: "Disetujui" },
  { key: "telah_diserahkan", label: "Diserahkan" },
  { key: "menunggu_bukti_penyaluran", label: "Bukti Penyaluran" },
  { key: "selesai", label: "Selesai" },
];

function getStepIndex(status: AssistanceRequest["status"]): number {
  switch (status) {
    case "menunggu_pemeriksaan":
    case "sedang_ditinjau":
      return 0;
    case "disetujui":
    case "disetujui_dengan_penyesuaian":
    case "menunggu_penyerahan":
      return 1;
    case "telah_diserahkan":
      return 2;
    case "menunggu_bukti_penyaluran":
    case "perlu_perbaikan":
      return 3;
    case "selesai":
      return 4;
    default:
      return 0;
  }
}

export default function RiwayatBuktiOrganisasiPage() {
  const {
    state,
    currentUser,
    currentOrg,
    respondAssistanceAdjustment,
    confirmAssistanceReceipt,
    submitDistributionEvidence,
  } = useLemariKita();

  const [detailReqId, setDetailReqId] = useState<string | null>(null);
  const [approveAdjReq, setApproveAdjReq] = useState<AssistanceRequest | null>(
    null
  );
  const [rejectAdjReq, setRejectAdjReq] = useState<AssistanceRequest | null>(
    null
  );

  const [receiptReq, setReceiptReq] = useState<AssistanceRequest | null>(null);
  const [rcptDate, setRcptDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [rcptQty, setRcptQty] = useState(12);
  const [rcptReceiver, setRcptReceiver] = useState(
    currentOrg?.penanggung_jawab || ""
  );
  const [rcptDiffNote, setRcptDiffNote] = useState("");
  const [rcptDoc, setRcptDoc] = useState("");
  const [rcptDocPreview, setRcptDocPreview] = useState("");
  const [rcptDocError, setRcptDocError] = useState("");

  const [evidenceReq, setEvidenceReq] = useState<AssistanceRequest | null>(
    null
  );
  const [evDate, setEvDate] = useState(new Date().toISOString().slice(0, 10));
  const [evLokasi, setEvLokasi] = useState("");
  const [evQty, setEvQty] = useState(6);
  const [evLaporan, setEvLaporan] = useState("");
  const [evPhoto, setEvPhoto] = useState("");
  const [evFileName, setEvFileName] = useState("");
  const [evFileError, setEvFileError] = useState("");

  const [bastReq, setBastReq] = useState<AssistanceRequest | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(
    null
  );

  if (!currentUser || currentUser.role !== "organisasi" || !currentOrg) {
    return (
      <div className="py-12 text-center">
        <p className="font-body text-body-md text-light-on-surface-variant">
          Silakan masuk sebagai Organisasi Sosial.
        </p>
      </div>
    );
  }

  const myRequests = state.assistance_requests.filter(
    (r) => r.organization_id === currentOrg.id
  );

  const detailReq = detailReqId
    ? myRequests.find((r) => r.id === detailReqId) ?? null
    : null;

  const canPortal = typeof document !== "undefined";

  const handleConfirmApproveAdjustment = () => {
    if (!approveAdjReq) return;
    const res = respondAssistanceAdjustment(approveAdjReq.id, true);
    if (res.ok) {
      setFeedback({
        ok: true,
        msg: `Penyesuaian #${approveAdjReq.id} disetujui. Admin akan melanjutkan alokasi stok pakaian.`,
      });
    } else {
      setFeedback({
        ok: false,
        msg: res.error || "Gagal menyetujui penyesuaian.",
      });
    }
    setApproveAdjReq(null);
    setDetailReqId(null);
  };

  const handleConfirmRejectAdjustment = () => {
    if (!rejectAdjReq) return;
    const res = respondAssistanceAdjustment(rejectAdjReq.id, false);
    if (res.ok) {
      setFeedback({
        ok: true,
        msg: `Penyesuaian #${rejectAdjReq.id} ditolak. Pengajuan dibatalkan dan tidak ada stok yang dialokasikan.`,
      });
    }
    setRejectAdjReq(null);
    setDetailReqId(null);
  };

  const openReceiptModal = (req: AssistanceRequest) => {
    const details = state.assistance_details.filter(
      (d) => d.request_id === req.id
    );
    const totalAlloc = details.reduce(
      (s, d) => s + (d.jumlah_disetujui_pcs ?? d.jumlah_diminta_pcs),
      0
    );
    setRcptQty(totalAlloc);
    setRcptReceiver(currentOrg.penanggung_jawab);
    setRcptDiffNote("");
    setRcptDoc("");
    setRcptDocPreview("");
    setRcptDocError("");
    setDetailReqId(null);
    setReceiptReq(req);
  };

  const handleReceiptDocUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const check = validateUploadFile(file, true);
    if (!check.ok) {
      setRcptDocError(check.error || "Format file tidak valid.");
      return;
    }
    setRcptDocError("");
    setRcptDoc(file.name);
    if (file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = () => setRcptDocPreview(String(reader.result));
      reader.readAsDataURL(file);
    } else {
      setRcptDocPreview("");
    }
  };

  const handleConfirmReceipt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!receiptReq) return;
    const res = confirmAssistanceReceipt({
      request_id: receiptReq.id,
      tanggal_penyerahan: rcptDate,
      jumlah_diterima: rcptQty,
      penerima: rcptReceiver,
      catatan_selisih: rcptDiffNote,
      dokumentasi: rcptDoc,
    });
    if (!res.ok) {
      setFeedback({
        ok: false,
        msg: res.error || "Gagal konfirmasi penerimaan.",
      });
      return;
    }
    setReceiptReq(null);
    setFeedback({
      ok: true,
      msg: "Penerimaan paket bantuan dikonfirmasi. Selanjutnya silakan unggah bukti penyaluran.",
    });
  };

  const openEvidenceModal = (req: AssistanceRequest) => {
    const dist = state.distributions.find((d) => d.request_id === req.id);
    setEvLokasi(req.lokasi);
    setEvQty(dist?.jumlah_diterima ?? 6);
    setEvLaporan("");
    setEvFileName("");
    setEvFileError("");
    setEvPhoto(
      getEvidenceSvgDataUri(
        `Penyaluran ${req.jenis_musibah}`,
        `${req.lokasi} • ${dist?.jumlah_diterima ?? 6} pcs`
      )
    );
    setDetailReqId(null);
    setEvidenceReq(req);
  };

  const handleEvidencePhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const check = validateUploadFile(file, true);
    if (!check.ok) {
      setEvFileError(check.error || "Format file tidak valid.");
      return;
    }
    setEvFileError("");
    setEvFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => setEvPhoto(String(reader.result));
    reader.readAsDataURL(file);
  };

  const handleSubmitEvidence = (e: React.FormEvent) => {
    e.preventDefault();
    if (!evidenceReq) return;
    const dist = state.distributions.find(
      (d) => d.request_id === evidenceReq.id
    );
    const res = submitDistributionEvidence({
      distribution_id: dist?.id || `DST-${evidenceReq.id.slice(-3)}`,
      request_id: evidenceReq.id,
      foto_kegiatan: evPhoto,
      tanggal: evDate,
      lokasi: evLokasi,
      jumlah_disalurkan: evQty,
      laporan: evLaporan,
    });
    if (!res.ok) {
      setFeedback({ ok: false, msg: res.error || "Gagal mengunggah bukti." });
      return;
    }
    setEvidenceReq(null);
    setFeedback({
      ok: true,
      msg: "Bukti penyaluran berhasil dikirim untuk diverifikasi oleh Admin.",
    });
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-headline text-headline-md sm:text-headline-lg text-light-on-surface">
          Riwayat &amp; Bukti
        </h1>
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

      {myRequests.length === 0 ? (
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-10 text-center">
          <p className="font-body text-body-md text-light-on-surface-variant">
            Belum ada riwayat pengajuan bantuan.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {myRequests.map((req) => {
            const details = state.assistance_details.filter(
              (d) => d.request_id === req.id
            );
            const totalLusin = details.reduce(
              (sum, d) => sum + d.jumlah_diminta_lusin,
              0
            );
            const totalDimintaPcs = details.reduce(
              (sum, d) => sum + d.jumlah_diminta_pcs,
              0
            );
            const hasApproved = details.some(
              (d) => d.jumlah_disetujui_pcs !== undefined
            );
            const totalDisetujuiPcs = details.reduce(
              (sum, d) => sum + (d.jumlah_disetujui_pcs ?? 0),
              0
            );

            let actionHint: string | null = null;
            if (req.status === "disetujui_dengan_penyesuaian") {
              actionHint = "Menunggu persetujuan penyesuaian jumlah dari Anda";
            } else if (req.status === "telah_diserahkan") {
              actionHint = "Bantuan telah diserahkan — perlu konfirmasi penerimaan";
            } else if (req.status === "menunggu_bukti_penyaluran") {
              actionHint = "Perlu unggah bukti penyaluran untuk menyelesaikan pengajuan";
            } else if (req.status === "perlu_perbaikan") {
              actionHint = "Bukti penyaluran perlu diperbaiki sesuai catatan admin";
            }

            return (
              <article
                key={req.id}
                className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex flex-col gap-3"
              >
                {/* Top Row: Left Sub-heading (ID + Status) & Title, Right "Lihat Detail" */}
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex flex-col gap-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-title-md text-light-primary font-semibold">
                        #{req.id}
                      </span>
                      <StatusBadge status={req.status} />
                    </div>
                    <h2 className="font-title text-title-md text-light-on-surface">
                      {req.jenis_musibah} — {req.lokasi}
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => setDetailReqId(req.id)}
                    className="shrink-0 inline-flex items-center justify-center gap-1 px-3.5 py-1.5 rounded bg-light-surface border border-light-outline-variant text-light-primary hover:border-light-primary hover:bg-light-surface-variant font-label text-label-md transition-colors"
                  >
                    <span>Lihat Detail</span>
                    <span
                      className="material-symbols-outlined text-[16px]"
                      aria-hidden="true"
                    >
                      chevron_right
                    </span>
                  </button>
                </div>

                {/* Helpful Summary Info Below Title */}
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 font-body text-body-md text-light-on-surface-variant">
                  <span className="inline-flex items-center gap-1">
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      calendar_today
                    </span>
                    <span>Diajukan {formatDate(req.tanggal)}</span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      groups
                    </span>
                    <span>{req.jumlah_korban} korban</span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      checkroom
                    </span>
                    <span>
                      Diminta {totalLusin} lusin ({totalDimintaPcs} pcs)
                      {hasApproved ? ` • Disetujui ${totalDisetujuiPcs} pcs` : ""}
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      local_shipping
                    </span>
                    <span>
                      {req.metode_penerimaan === "ambil_langsung"
                        ? "Ambil Langsung"
                        : `Dikirim (${req.kurir || "Menunggu kurir"})`}
                    </span>
                  </span>
                </div>

                {actionHint && (
                  <p className="inline-flex items-center gap-1.5 font-label text-label-md text-warning pt-0.5">
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      info
                    </span>
                    <span>{actionHint}</span>
                  </p>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* DETAIL MODAL ("Lihat Detail") */}
      {canPortal &&
        detailReq &&
        (() => {
          const details = state.assistance_details.filter(
            (d) => d.request_id === detailReq.id
          );
          const dist = state.distributions.find(
            (d) => d.request_id === detailReq.id
          );
          const evidence = state.distribution_evidences.find(
            (e) => e.request_id === detailReq.id
          );
          const stepIdx = getStepIndex(detailReq.status);

          return createPortal(
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-[2px] p-4 animate-fade-in"
              role="dialog"
              aria-modal="true"
            >
              <div className="w-full max-w-2xl rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col gap-5 max-h-[90vh] overflow-y-auto shadow-lg animate-scale-in">
                {/* Modal Header */}
                <div className="flex items-start justify-between gap-3 border-b border-light-outline-variant pb-3">
                  <div className="flex flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-title-md text-light-primary font-semibold">
                        #{detailReq.id}
                      </span>
                      <StatusBadge status={detailReq.status} />
                    </div>
                    <h3 className="font-headline text-headline-md text-light-on-surface">
                      {detailReq.jenis_musibah} — {detailReq.lokasi}
                    </h3>
                    <p className="font-body text-label-md text-light-on-surface-variant">
                      Diajukan {formatDate(detailReq.tanggal)} • Korban:{" "}
                      {detailReq.jumlah_korban} •{" "}
                      {detailReq.metode_penerimaan === "ambil_langsung"
                        ? "Ambil Langsung"
                        : `Dikirim (${detailReq.kurir || "Menunggu kurir"})`}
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

                {/* Timeline */}
                {detailReq.status !== "ditolak" &&
                  detailReq.status !== "dibatalkan_organisasi" && (
                    <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
                      {TIMELINE_STEPS.map((st, idx) => (
                        <div key={st.key} className="flex flex-col gap-1 min-w-0">
                          <div
                            className={`h-2 rounded-full ${
                              idx <= stepIdx
                                ? "bg-light-primary"
                                : "bg-light-surface-variant"
                            }`}
                          />
                          <span
                            className={`font-label text-[10px] sm:text-label-sm leading-tight break-words ${
                              idx <= stepIdx
                                ? "text-light-primary"
                                : "text-light-on-surface-variant"
                            }`}
                          >
                            {st.label}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                {detailReq.alasan && (
                  <div className="flex flex-col gap-1">
                    <span className="font-label text-label-md text-light-on-surface-variant">
                      Keterangan Kejadian
                    </span>
                    <p className="font-body text-body-md text-light-on-surface">
                      {detailReq.alasan}
                    </p>
                  </div>
                )}

                {detailReq.alasan_admin && (
                  <div className="p-3.5 rounded bg-warning-container text-on-warning-container font-body text-body-md">
                    <strong>Catatan Admin:</strong> {detailReq.alasan_admin}
                  </div>
                )}

                {/* Details List */}
                <div className="flex flex-col gap-2">
                  <span className="font-label text-label-md text-light-on-surface-variant">
                    Rincian Pakaian Diajukan
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {details.map((d) => (
                      <span
                        key={d.id}
                        className="px-3 py-1.5 rounded bg-light-surface border border-light-outline-variant font-body text-label-md"
                      >
                        {d.kategori} ({d.ukuran}):{" "}
                        <strong className="font-mono">
                          {d.jumlah_diminta_lusin} lusin ({d.jumlah_diminta_pcs}{" "}
                          pcs)
                        </strong>
                        {d.jumlah_disetujui_pcs !== undefined &&
                          ` → Disetujui ${d.jumlah_disetujui_pcs} pcs`}
                      </span>
                    ))}
                  </div>
                </div>

                {dist && (
                  <p className="font-body text-body-md text-light-on-surface-variant bg-light-surface border border-light-outline-variant rounded-md p-3.5">
                    Diterima oleh <strong>{dist.penerima}</strong> pada{" "}
                    {formatDate(dist.tanggal_penyerahan)} sebanyak{" "}
                    <strong className="font-mono">
                      {dist.jumlah_diterima} pcs
                    </strong>
                    {dist.catatan_selisih
                      ? ` (Catatan selisih: ${dist.catatan_selisih})`
                      : ""}
                  </p>
                )}

                {evidence && (
                  <div className="p-3.5 rounded bg-light-surface border border-light-outline-variant flex flex-col sm:flex-row gap-3 items-start">
                    {evidence.foto_kegiatan.startsWith("data:application/pdf") ? (
                      <a
                        href={evidence.foto_kegiatan}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-36 h-24 rounded border border-light-outline-variant bg-light-surface-container-lowest flex flex-col items-center justify-center gap-1 text-light-primary hover:bg-light-secondary-container/40 transition-colors shrink-0"
                      >
                        <span className="material-symbols-outlined text-[28px]" aria-hidden="true">
                          picture_as_pdf
                        </span>
                        <span className="font-label text-label-sm">Lihat PDF</span>
                      </a>
                    ) : (
                      <img
                        src={evidence.foto_kegiatan}
                        alt="Bukti kegiatan penyaluran"
                        className="w-36 h-24 object-cover rounded border border-light-outline-variant shrink-0"
                      />
                    )}
                    <div className="flex flex-col gap-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-label text-label-lg text-light-on-surface">
                          Laporan Bukti Penyaluran
                        </span>
                        <StatusBadge status={evidence.status_verifikasi} />
                      </div>
                      <p className="font-body text-body-md text-light-on-surface-variant">
                        {evidence.laporan} ({evidence.jumlah_disalurkan} pcs di{" "}
                        {evidence.lokasi})
                      </p>
                      {evidence.catatan_admin && (
                        <p className="font-body text-label-md text-error">
                          Permintaan perbaikan admin: {evidence.catatan_admin}
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* Modal Footer Actions */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-light-outline-variant">
                  <div className="flex flex-wrap items-center gap-2">
                    {detailReq.status !== "disetujui_dengan_penyesuaian" && (
                      <Link
                        href={`/organisasi/ajukan?copy=${detailReq.id}`}
                        onClick={() => setDetailReqId(null)}
                        className="inline-flex items-center justify-center px-3.5 py-2 rounded bg-light-surface-variant text-light-on-surface hover:bg-light-surface-container-highest font-label text-label-md transition-colors"
                      >
                        Ajukan Kembali
                      </Link>
                    )}

                    {detailReq.berita_acara_nomor && (
                      <button
                        type="button"
                        onClick={() => {
                          setDetailReqId(null);
                          setBastReq(detailReq);
                        }}
                        className="inline-flex items-center justify-center gap-1 px-3.5 py-2 rounded bg-light-secondary-container text-light-on-secondary-container hover:bg-light-surface-container-highest font-label text-label-md transition-colors"
                      >
                        <span className="material-symbols-outlined text-[16px]">
                          description
                        </span>
                        <span>Berita Acara</span>
                      </button>
                    )}

                    {detailReq.status === "telah_diserahkan" && (
                      <button
                        type="button"
                        onClick={() => openReceiptModal(detailReq)}
                        className="inline-flex items-center justify-center px-3.5 py-2 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-md transition-colors"
                      >
                        Konfirmasi Penerimaan
                      </button>
                    )}

                    {(detailReq.status === "menunggu_bukti_penyaluran" ||
                      detailReq.status === "perlu_perbaikan") && (
                      <button
                        type="button"
                        onClick={() => openEvidenceModal(detailReq)}
                        className="inline-flex items-center justify-center px-3.5 py-2 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-md transition-colors"
                      >
                        {detailReq.status === "perlu_perbaikan"
                          ? "Revisi Bukti Penyaluran"
                          : "Unggah Bukti Penyaluran"}
                      </button>
                    )}

                    {detailReq.status === "disetujui_dengan_penyesuaian" && (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setDetailReqId(null);
                            setApproveAdjReq(detailReq);
                          }}
                          className="inline-flex items-center justify-center gap-1 px-3.5 py-2 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-md transition-colors"
                        >
                          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                            check_circle
                          </span>
                          <span>Setujui Penyesuaian</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setDetailReqId(null);
                            setRejectAdjReq(detailReq);
                          }}
                          className="inline-flex items-center justify-center px-3.5 py-2 rounded bg-error-container text-on-error-container font-label text-label-md transition-colors"
                        >
                          Tolak Penyesuaian
                        </button>
                      </>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setDetailReqId(null)}
                    className="px-4 py-2 rounded bg-light-surface-variant text-light-on-surface hover:bg-light-surface-container-highest font-label text-label-md transition-colors"
                  >
                    Tutup
                  </button>
                </div>
              </div>
            </div>,
            document.body
          );
        })()}

      {/* Confirm Approve Adjustment Modal */}
      <ConfirmModal
        open={Boolean(approveAdjReq)}
        title="Setujui Penyesuaian Jumlah Bantuan?"
        description={
          approveAdjReq?.alasan_admin
            ? `Catatan Admin: ${approveAdjReq.alasan_admin} — Setelah disetujui, admin akan segera mengalokasikan stok pakaian.`
            : "Setelah Anda menyetujui penyesuaian jumlah ini, admin akan melanjutkan alokasi stok pakaian."
        }
        confirmLabel="Ya, Setujui Penyesuaian"
        variant="primary"
        onConfirm={handleConfirmApproveAdjustment}
        onCancel={() => setApproveAdjReq(null)}
      />

      {/* Confirm Reject Adjustment Modal */}
      <ConfirmModal
        open={Boolean(rejectAdjReq)}
        title="Tolak Penyesuaian Bantuan?"
        description="Jika Anda menolak penyesuaian jumlah dari admin, pengajuan bantuan ini akan dibatalkan dan tidak ada stok yang dialokasikan."
        confirmLabel="Ya, Tolak & Batalkan"
        variant="danger"
        onConfirm={handleConfirmRejectAdjustment}
        onCancel={() => setRejectAdjReq(null)}
      />

      {/* Modal Konfirmasi Penerimaan (ORG-6) */}
      {canPortal &&
        receiptReq &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-[2px] p-4 animate-fade-in"
            role="dialog"
            aria-modal="true"
          >
            <form
              onSubmit={handleConfirmReceipt}
              className="w-full max-w-md rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col gap-4 shadow-lg animate-scale-in"
            >
              <h3 className="font-headline text-headline-md text-light-on-surface">
                Konfirmasi Penerimaan (#{receiptReq.id})
              </h3>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">Tanggal Diterima</span>
                <input
                  type="date"
                  required
                  value={rcptDate}
                  onChange={(e) => setRcptDate(e.target.value)}
                  className="px-3 py-2 rounded bg-light-surface border border-light-outline-variant font-mono text-mono-md"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">
                  Jumlah Pakaian Diterima (Pcs)
                </span>
                <input
                  type="number"
                  min={0}
                  required
                  value={rcptQty}
                  onChange={(e) => setRcptQty(Number(e.target.value) || 0)}
                  className="px-3 py-2 rounded bg-light-surface border border-light-outline-variant font-mono text-mono-md"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">Nama Penerima</span>
                <input
                  type="text"
                  required
                  value={rcptReceiver}
                  onChange={(e) => setRcptReceiver(e.target.value)}
                  className="px-3 py-2 rounded bg-light-surface border border-light-outline-variant font-body text-body-md"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">
                  Catatan Selisih (Wajib jika jumlah berbeda dari alokasi)
                </span>
                <textarea
                  rows={2}
                  value={rcptDiffNote}
                  onChange={(e) => setRcptDiffNote(e.target.value)}
                  placeholder="Jelaskan selisih jumlah jika berbeda dari alokasi"
                  className="px-3 py-2 rounded bg-light-surface border border-light-outline-variant font-body text-body-md"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">
                  Dokumentasi Serah Terima (Opsional, JPG/PNG/PDF maks 2 MB)
                </span>
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.pdf"
                  onChange={handleReceiptDocUpload}
                  className="px-3 py-2 rounded bg-light-surface border border-dashed border-light-outline-variant font-body text-label-md"
                />
                {rcptDocError && (
                  <span className="font-body text-label-sm text-error">
                    {rcptDocError}
                  </span>
                )}
                {rcptDoc && (
                  <span className="font-mono text-label-sm text-light-on-surface-variant">
                    File: {rcptDoc}
                  </span>
                )}
                {rcptDocPreview && (
                  <img
                    src={rcptDocPreview}
                    alt="Preview dokumentasi serah terima"
                    className="mt-1.5 h-28 w-full object-cover rounded border border-light-outline-variant"
                  />
                )}
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setReceiptReq(null)}
                  className="px-4 py-2 rounded bg-light-surface-variant text-light-on-surface font-label text-label-lg"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-lg"
                >
                  Simpan Konfirmasi
                </button>
              </div>
            </form>
          </div>,
          document.body
        )}

      {/* Modal Bukti Penyaluran (ORG-7) */}
      {canPortal &&
        evidenceReq &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-[2px] p-4 animate-fade-in"
            role="dialog"
            aria-modal="true"
          >
            <form
              onSubmit={handleSubmitEvidence}
              className="w-full max-w-lg rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col gap-4 max-h-[90vh] overflow-y-auto shadow-lg animate-scale-in"
            >
              <h3 className="font-headline text-headline-md text-light-on-surface">
                Unggah Bukti Penyaluran (#{evidenceReq.id})
              </h3>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">
                  Bukti Kegiatan Penyaluran (Wajib, JPG/PNG/PDF maks 2 MB)
                </span>
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.pdf"
                  onChange={handleEvidencePhoto}
                  className="px-3 py-2 rounded bg-light-surface border border-dashed border-light-outline-variant font-body text-label-md"
                />
                {evFileError && (
                  <span className="font-body text-label-sm text-error">
                    {evFileError}
                  </span>
                )}
                {evFileName && (
                  <span className="font-mono text-label-sm text-light-on-surface-variant">
                    File: {evFileName}
                  </span>
                )}
                {evPhoto &&
                  (evPhoto.startsWith("data:application/pdf") ? (
                    <div className="mt-2 px-3.5 py-3 rounded border border-light-outline-variant bg-light-surface flex items-center gap-2.5 text-light-primary">
                      <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                        picture_as_pdf
                      </span>
                      <span className="font-body text-body-md text-light-on-surface truncate">
                        {evFileName || "Dokumen PDF bukti penyaluran"}
                      </span>
                    </div>
                  ) : (
                    <img
                      src={evPhoto}
                      alt="Preview bukti"
                      className="mt-2 h-32 w-full object-cover rounded border border-light-outline-variant"
                    />
                  ))}
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md">
                    Tanggal Penyaluran
                  </span>
                  <input
                    type="date"
                    required
                    value={evDate}
                    onChange={(e) => setEvDate(e.target.value)}
                    className="px-3 py-2 rounded bg-light-surface border border-light-outline-variant font-mono text-mono-md"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md">
                    Jumlah Tersalurkan (Pcs)
                  </span>
                  <input
                    type="number"
                    min={1}
                    required
                    value={evQty}
                    onChange={(e) =>
                      setEvQty(Math.max(1, Number(e.target.value) || 1))
                    }
                    className="px-3 py-2 rounded bg-light-surface border border-light-outline-variant font-mono text-mono-md"
                  />
                </label>
              </div>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">Lokasi Penyaluran</span>
                <input
                  type="text"
                  required
                  value={evLokasi}
                  onChange={(e) => setEvLokasi(e.target.value)}
                  className="px-3 py-2 rounded bg-light-surface border border-light-outline-variant font-body text-body-md"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">
                  Laporan Singkat Kegiatan
                </span>
                <textarea
                  rows={3}
                  required
                  value={evLaporan}
                  onChange={(e) => setEvLaporan(e.target.value)}
                  placeholder="Ringkasan kegiatan dan penyerahan bantuan di lapangan"
                  className="px-3 py-2 rounded bg-light-surface border border-light-outline-variant font-body text-body-md"
                />
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEvidenceReq(null)}
                  className="px-4 py-2 rounded bg-light-surface-variant text-light-on-surface font-label text-label-lg"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-lg"
                >
                  Kirim Bukti Penyaluran
                </button>
              </div>
            </form>
          </div>,
          document.body
        )}

      {/* Printable Berita Acara Serah Terima Modal (ORG-8) */}
      {canPortal &&
        bastReq &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-[2px] p-4 animate-fade-in"
            role="dialog"
            aria-modal="true"
          >
            <div className="w-full max-w-xl rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col gap-4 shadow-lg animate-scale-in">
              <div className="flex items-start justify-between border-b border-light-outline-variant pb-4">
                <div>
                  <h3 className="font-headline text-headline-md text-light-on-surface">
                    Berita Acara Serah Terima Bantuan
                  </h3>
                  <p className="font-mono text-mono-md text-light-primary">
                    {bastReq.berita_acara_nomor}
                  </p>
                </div>
                <StatusBadge status={bastReq.status} />
              </div>
              <dl className="grid grid-cols-2 gap-3 font-body text-body-md">
                <div>
                  <dt className="text-label-md text-light-on-surface-variant">
                    Organisasi Penerima
                  </dt>
                  <dd className="font-medium">{currentOrg.nama_organisasi}</dd>
                </div>
                <div>
                  <dt className="text-label-md text-light-on-surface-variant">
                    Penanggung Jawab
                  </dt>
                  <dd>{currentOrg.penanggung_jawab}</dd>
                </div>
                <div>
                  <dt className="text-label-md text-light-on-surface-variant">
                    Kejadian / Lokasi
                  </dt>
                  <dd>
                    {bastReq.jenis_musibah} — {bastReq.lokasi}
                  </dd>
                </div>
                <div>
                  <dt className="text-label-md text-light-on-surface-variant">
                    Tanggal Penyerahan
                  </dt>
                  <dd className="font-mono">
                    {bastReq.tanggal_diserahkan
                      ? formatDate(bastReq.tanggal_diserahkan)
                      : "-"}
                  </dd>
                </div>
              </dl>
              <div className="flex justify-end gap-2 pt-2 no-print">
                <button
                  type="button"
                  onClick={() => setBastReq(null)}
                  className="px-4 py-2 rounded bg-light-surface-variant text-light-on-surface font-label text-label-lg"
                >
                  Tutup
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-lg"
                >
                  Cetak Berita Acara
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
