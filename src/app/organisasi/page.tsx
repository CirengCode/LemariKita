"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useLemariKita } from "@/context/LemariKitaContext";
import { StatusBadge } from "@/components/StatusBadge";
import { ConfirmModal } from "@/components/ConfirmModal";

const ASSISTANCE_STEPS = [
  {
    step: "01",
    icon: "how_to_reg",
    title: "Daftar dan Verifikasi",
    desc: "Daftarkan organisasimu dan lengkapi dokumennya. Admin akan memverifikasinya terlebih dahulu.",
  },
  {
    step: "02",
    icon: "add_box",
    title: "Ajukan Kebutuhan",
    desc: "Isi info kejadian dan jumlah kebutuhan dalam satuan lusin, lalu kirim pengajuan.",
  },
  {
    step: "03",
    icon: "fact_check",
    title: "Tinjauan Admin",
    desc: "Admin meninjau pengajuanmu. Jika stok tidak mencukupi, jumlah bisa disesuaikan disertai alasannya, dan kamu dapat menerima atau menolak penyesuaian itu.",
  },
  {
    step: "04",
    icon: "inventory_2",
    title: "Terima Bantuan",
    desc: "Setelah disetujui, bantuan diserahkan dan kamu mengonfirmasi penerimaannya.",
  },
  {
    step: "05",
    icon: "photo_camera",
    title: "Unggah Bukti Penyaluran",
    desc: "Laporkan penyaluran lewat foto kegiatan dan jumlah pakaian yang disalurkan. Pengajuan berikutnya dapat dibuat setelah laporan ini selesai.",
  },
];

function AssistanceGuideSection() {
  return (
    <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 sm:p-6 flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        <h2 className="font-headline text-headline-md text-light-on-surface text-balance">
          Perlu Bantuan Untuk Korban Bencana Alam? Ini Cara Mengajukan Bantuan Pakaian
        </h2>
        <p className="font-body text-body-md text-light-on-surface-variant">
          Ikuti lima langkah berikut untuk mengajukan dan melaporkan penyaluran bantuan pakaian gratis dari LemariKita.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {ASSISTANCE_STEPS.map((item) => (
          <article
            key={item.step}
            className="bg-light-surface border border-light-outline-variant rounded-md p-4 flex flex-col gap-2.5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-mono-md text-light-primary font-semibold">
                LANGKAH {item.step}
              </span>
              <span
                className="material-symbols-outlined text-light-secondary text-[20px]"
                aria-hidden="true"
              >
                {item.icon}
              </span>
            </div>
            <h3 className="font-title text-title-md text-light-on-surface">
              {item.title}
            </h3>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {item.desc}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}

export default function OrganisasiDashboardPage() {
  const {
    state,
    currentUser,
    currentOrg,
    getOrgBlockReason,
    respondAssistanceAdjustment,
  } = useLemariKita();

  const [rejectTargetId, setRejectTargetId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(
    null
  );

  if (!currentUser || currentUser.role !== "organisasi" || !currentOrg) {
    return (
      <div className="flex flex-col gap-8 py-4">
        <div className="max-w-3xl mx-auto py-6 text-center flex flex-col items-center gap-3">
          <h1 className="font-headline text-headline-md sm:text-headline-lg text-light-on-surface">
            Panel Organisasi Sosial
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Silakan masuk menggunakan akun Organisasi Sosial untuk mengelola pengajuan bantuan pakaian, atau daftarkan organisasimu terlebih dahulu.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <Link
              href="/auth"
              className="px-5 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-lg transition-all duration-200 hover:-translate-y-0.5"
            >
              Masuk
            </Link>
            <Link
              href="/auth/daftar"
              className="px-5 py-2.5 rounded bg-light-secondary-container text-light-on-secondary-container border border-light-outline-variant hover:bg-light-surface-container-highest font-label text-label-lg transition-all duration-200 hover:-translate-y-0.5"
            >
              Daftar Organisasi
            </Link>
          </div>
        </div>

        <AssistanceGuideSection />
      </div>
    );
  }

  const myRequests = state.assistance_requests.filter(
    (r) => r.organization_id === currentOrg.id
  );
  const blockReason = getOrgBlockReason(currentOrg.id);
  const adjustmentReq = myRequests.find(
    (r) => r.status === "disetujui_dengan_penyesuaian"
  );
  const pendingEvidenceReq = myRequests.find(
    (r) =>
      r.status === "menunggu_bukti_penyaluran" || r.status === "perlu_perbaikan"
  );
  const pendingReceiptReq = myRequests.find(
    (r) => r.status === "telah_diserahkan"
  );
  const lastRequest = myRequests[0];

  const myDists = state.distributions.filter((d) =>
    myRequests.some((r) => r.id === d.request_id)
  );
  const totalDisalurkan = myDists.reduce((s, d) => s + d.jumlah_diterima, 0);
  const activeCount = myRequests.filter(
    (r) =>
      r.status !== "selesai" &&
      r.status !== "ditolak" &&
      r.status !== "dibatalkan_organisasi"
  ).length;
  const completedCount = myRequests.filter((r) => r.status === "selesai").length;

  const handleAcceptAdjustment = (reqId: string) => {
    const res = respondAssistanceAdjustment(reqId, true);
    if (res.ok) {
      setFeedback({
        ok: true,
        msg: `Penyesuaian #${reqId} diterima. Admin akan melanjutkan alokasi stok pakaian.`,
      });
    }
  };

  const handleRejectAdjustment = () => {
    if (!rejectTargetId) return;
    const res = respondAssistanceAdjustment(rejectTargetId, false);
    setRejectTargetId(null);
    if (res.ok) {
      setFeedback({
        ok: true,
        msg: "Penyesuaian ditolak. Pengajuan dibatalkan dan tidak ada stok yang dialokasikan.",
      });
    }
  };

  return (
    <div className="flex flex-col gap-6 sm:gap-gutter-xl">
      {/* Header & Quick Copy CTA (ORG-1, ORG-9) */}
      <section className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-headline-md sm:text-headline-lg text-light-on-surface">
              Dashboard
            </h1>
          </div>
          <div className="flex flex-wrap gap-2">
            {lastRequest && !blockReason && (
              <Link
                href={`/organisasi/ajukan?copy=${lastRequest.id}`}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-light-secondary-container text-light-on-secondary-container border border-light-outline-variant hover:bg-light-surface-container-highest font-label text-label-lg transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]">
                  content_copy
                </span>
                <span>Ajukan Lagi Seperti Sebelumnya</span>
              </Link>
            )}
            <Link
              href="/organisasi/ajukan"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-lg transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">
                add_box
              </span>
              <span>Ajukan Bantuan Baru</span>
            </Link>
          </div>
        </div>

        {/* Verification & Blocking Banner (ORG-1, ORG-3) */}
        {blockReason && (
          <div className="bg-warning-container border border-light-outline-variant rounded-md p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <span
                className="material-symbols-outlined text-on-warning-container text-[22px] mt-0.5 shrink-0"
                aria-hidden="true"
              >
                assignment_late
              </span>
              <div className="flex flex-col gap-0.5">
                <p className="font-title text-title-md text-on-warning-container">
                  Pengajuan Baru Pending
                </p>
                <p className="font-body text-body-md text-on-warning-container">
                  {blockReason}
                </p>
              </div>
            </div>
            {pendingEvidenceReq && (
              <Link
                href="/organisasi/riwayat"
                className="shrink-0 inline-flex items-center justify-center px-4 py-2 rounded bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface font-label text-label-lg"
              >
                Unggah Bukti Penyaluran
              </Link>
            )}
          </div>
        )}

        {pendingReceiptReq && (
          <div className="bg-light-secondary-container border border-light-outline-variant rounded-md p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <span className="material-symbols-outlined text-light-primary text-[22px] mt-0.5">
                local_shipping
              </span>
              <div>
                <p className="font-title text-title-md text-light-on-secondary-container">
                  Bantuan #{pendingReceiptReq.id} Telah Diserahkan
                </p>
                <p className="font-body text-body-md text-light-on-secondary-container">
                  Silakan konfirmasi penerimaan paket pakaian agar Anda dapat melanjutkan pelaporan bukti penyaluran.
                </p>
              </div>
            </div>
            <Link
              href="/organisasi/riwayat"
              className="shrink-0 px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-lg"
            >
              Konfirmasi Penerimaan
            </Link>
          </div>
        )}
      </section>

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

      {/* Tampilkan panduan tepat di bawah notifikasi untuk organisasi yang belum punya pengajuan */}
      {myRequests.length === 0 && <AssistanceGuideSection />}

      {/* Impact & Active Metrics (ORG-1) */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-gutter-lg items-stretch">
        <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex flex-col gap-1.5">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Total Pakaian Disalurkan
          </span>
          <p className="font-headline text-headline-md sm:text-headline-lg text-light-on-surface tabular-nums">
            {totalDisalurkan} pcs
          </p>
          <span className="font-body text-body-md text-light-on-surface-variant">
            Setara {(totalDisalurkan / 12).toFixed(1)} lusin lintas {myDists.length} penyerahan
          </span>
        </article>

        <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex flex-col gap-1.5">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Pengajuan Aktif
          </span>
          <p className="font-headline text-headline-md sm:text-headline-lg text-light-primary tabular-nums">
            {activeCount} pengajuan
          </p>
          <span className="font-body text-body-md text-light-on-surface-variant">
            {adjustmentReq ? "1 menunggu respons penyesuaian" : "Pantau di Riwayat & Bukti"}
          </span>
        </article>

        <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex flex-col gap-1.5">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Status Pelaporan
          </span>
          <p className="font-headline text-headline-md sm:text-headline-lg text-light-secondary tabular-nums">
            {completedCount} Selesai
          </p>
          <span className="font-body text-body-md text-light-on-surface-variant">
            Berita acara serah terima tersedia
          </span>
        </article>
      </section>

      {/* Pending Adjustment Response Card (ORG-5) */}
      {adjustmentReq && (
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 sm:p-6 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <StatusBadge status={adjustmentReq.status} />
              <h2 className="font-headline text-headline-md text-light-on-surface mt-2">
                Pengajuan Memerlukan Respons (#{adjustmentReq.id})
              </h2>
            </div>
            <span className="font-body text-body-md text-light-on-surface-variant">
              {adjustmentReq.jenis_musibah} • {adjustmentReq.lokasi}
            </span>
          </div>

          {adjustmentReq.alasan_admin && (
            <div className="p-3.5 rounded bg-light-surface border border-light-outline-variant font-body text-body-md text-light-on-surface">
              <strong>Catatan Penyesuaian Admin:</strong> {adjustmentReq.alasan_admin}
            </div>
          )}

          {/* Comparison Table (ORG-5) */}
          <div className="w-full overflow-x-auto border border-light-outline-variant rounded-md">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-variant border-b border-light-outline-variant">
                <tr>
                  <th className="px-4 py-2.5 font-label text-label-md text-light-on-surface-variant">
                    Kategori &amp; Ukuran
                  </th>
                  <th className="px-4 py-2.5 font-label text-label-md text-light-on-surface-variant">
                    Diminta
                  </th>
                  <th className="px-4 py-2.5 font-label text-label-md text-light-on-surface-variant">
                    Disetujui Admin
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant font-body text-body-md">
                {state.assistance_details
                  .filter((d) => d.request_id === adjustmentReq.id)
                  .map((d) => (
                    <tr key={d.id}>
                      <td className="px-4 py-2.5">
                        {d.kategori} ({d.ukuran})
                      </td>
                      <td className="px-4 py-2.5 font-mono tabular-nums">
                        {d.jumlah_diminta_lusin} lusin ({d.jumlah_diminta_pcs} pcs)
                      </td>
                      <td className="px-4 py-2.5 font-mono font-semibold text-light-primary tabular-nums">
                        {d.jumlah_disetujui_pcs ?? d.jumlah_diminta_pcs} pcs
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-1">
            <button
              type="button"
              onClick={() => handleAcceptAdjustment(adjustmentReq.id)}
              className="px-5 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-lg transition-colors"
            >
              Terima Penyesuaian
            </button>
            <button
              type="button"
              onClick={() => setRejectTargetId(adjustmentReq.id)}
              className="px-5 py-2.5 rounded bg-error text-on-error hover:opacity-90 font-label text-label-lg transition-colors"
            >
              Tolak Pengajuan
            </button>
          </div>
        </section>
      )}

      {/* Recent Requests Summary */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 sm:p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Daftar Pengajuan Terbaru
          </h2>
          <Link
            href="/organisasi/riwayat"
            className="font-label text-label-md text-light-primary hover:underline"
          >
            Lihat Semua Riwayat
          </Link>
        </div>

        {myRequests.length === 0 ? (
          <p className="font-body text-body-md text-light-on-surface-variant py-6 text-center">
            Belum ada pengajuan bantuan yang dibuat oleh organisasi Anda.
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            {myRequests.slice(0, 4).map((req) => (
              <div
                key={req.id}
                className="p-4 rounded bg-light-surface border border-light-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex flex-col gap-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-mono-md text-light-primary font-semibold">
                      #{req.id}
                    </span>
                    <StatusBadge status={req.status} />
                  </div>
                  <p className="font-title text-title-md text-light-on-surface">
                    {req.jenis_musibah} — {req.lokasi}
                  </p>
                  <span className="font-body text-label-md text-light-on-surface-variant">
                    Korban terdampak: {req.jumlah_korban} orang/keluarga
                  </span>
                </div>
                <Link
                  href="/organisasi/riwayat"
                  className="font-label text-label-md text-light-primary hover:underline shrink-0"
                >
                  Kelola &amp; Timeline →
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Untuk organisasi yang sudah punya pengajuan, panduan tampil di bawah ringkasan */}
      {myRequests.length > 0 && <AssistanceGuideSection />}

      <ConfirmModal
        open={Boolean(rejectTargetId)}
        title="Tolak Penyesuaian Bantuan?"
        description="Jika Anda menolak penyesuaian jumlah dari admin, pengajuan bantuan ini akan dibatalkan dan tidak ada stok yang dialokasikan."
        confirmLabel="Ya, Tolak & Batalkan"
        variant="danger"
        onConfirm={handleRejectAdjustment}
        onCancel={() => setRejectTargetId(null)}
      />
    </div>
  );
}
