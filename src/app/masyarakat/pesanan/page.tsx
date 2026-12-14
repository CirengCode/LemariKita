"use client";

import React, { useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useLemariKita } from "@/context/LemariKitaContext";
import { formatDate, formatRupiah } from "@/lib/constants";
import { Order } from "@/lib/types";
import { StatusBadge } from "@/components/StatusBadge";
import { ConfirmModal } from "@/components/ConfirmModal";

export default function PesananInvoicePage() {
  const { state, currentUser, cancelOrderByUser } = useLemariKita();
  const [invoiceOrder, setInvoiceOrder] = useState<Order | null>(null);
  const [cancelTargetId, setCancelTargetId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(
    null
  );

  if (!currentUser || currentUser.role !== "masyarakat") {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 text-center flex flex-col items-center gap-3">
        <h1 className="font-headline text-headline-md text-light-on-surface">
          Riwayat Pesanan &amp; Invoice
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant">
          Silakan masuk sebagai Masyarakat Umum untuk melihat pesanan dan invoice kontribusi Anda.
        </p>
        <Link
          href="/auth"
          className="px-5 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg"
        >
          Masuk ke Akun
        </Link>
      </div>
    );
  }

  const myOrders = state.orders.filter((o) => o.user_id === currentUser.id);

  const handleConfirmCancel = () => {
    if (!cancelTargetId) return;
    const res = cancelOrderByUser(cancelTargetId);
    setCancelTargetId(null);
    if (res.ok) {
      setFeedback({
        ok: true,
        msg: "Pesanan berhasil dibatalkan. Stok pakaian dikembalikan ke status Tersedia.",
      });
    } else {
      setFeedback({ ok: false, msg: res.error || "Gagal membatalkan pesanan." });
    }
  };

  return (
    <div className="max-w-7xl w-full mx-auto px-4 sm:px-gutter-lg py-5 sm:py-gutter-xl flex flex-col gap-6 sm:gap-gutter-xl">
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-md sm:text-headline-lg text-light-on-surface">
            Riwayat Pesanan &amp; Invoice Kontribusi
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Pantau status pesanan Anda, batalkan pesanan sebelum diproses admin, atau cetak invoice kontribusi sosial.
          </p>
        </div>
        <Link
          href="/masyarakat/katalog"
          className="px-4 py-2.5 rounded bg-light-secondary-container text-light-on-secondary-container border border-light-outline-variant font-label text-label-lg w-fit"
        >
          Kembali ke Katalog
        </Link>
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

      {myOrders.length === 0 ? (
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-10 text-center flex flex-col items-center gap-2">
          <span className="material-symbols-outlined text-[36px] text-light-on-surface-variant">
            receipt_long
          </span>
          <p className="font-title text-title-md text-light-on-surface">
            Belum ada riwayat pesanan
          </p>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Pesanan pakaian yang Anda checkout akan muncul di sini beserta invoice kontribusi.
          </p>
        </div>
      ) : (
        <section className="flex flex-col gap-4">
          {myOrders.map((order) => {
            const details = state.order_details.filter(
              (d) => d.order_id === order.id
            );
            const shipment = state.shipments.find(
              (s) => s.order_id === order.id
            );
            const canCancel = order.status === "menunggu_konfirmasi";

            return (
              <article
                key={order.id}
                className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex flex-col gap-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-light-outline-variant pb-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-title-md text-light-primary font-semibold">
                      {order.id}
                    </span>
                    <span className="font-mono text-label-md text-light-on-surface-variant">
                      ({order.nomor_invoice})
                    </span>
                    <StatusBadge status={order.status} />
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {canCancel && (
                      <button
                        type="button"
                        onClick={() => setCancelTargetId(order.id)}
                        className="px-3.5 py-1.5 rounded bg-error-container text-on-error-container hover:opacity-90 font-label text-label-md"
                      >
                        Batalkan Pesanan
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setInvoiceOrder(order)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-md"
                    >
                      <span className="material-symbols-outlined text-[16px]">
                        receipt
                      </span>
                      <span>Lihat &amp; Cetak Invoice</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                  <div className="md:col-span-7 flex flex-col gap-2">
                    <span className="font-label text-label-md text-light-on-surface-variant">
                      Daftar Pakaian ({details.length} pcs)
                    </span>
                    <ul className="flex flex-col gap-2">
                      {details.map((d) => {
                        const item = state.clothing_items.find(
                          (i) => i.id === d.clothing_item_id
                        );
                        return (
                          <li
                            key={d.id}
                            className="flex items-center justify-between gap-2 p-2.5 rounded bg-light-surface border border-light-outline-variant"
                          >
                            <div className="flex flex-col">
                              <span className="font-title text-label-lg text-light-on-surface">
                                {item?.nama ?? d.clothing_item_id}
                              </span>
                              <span className="font-body text-label-md text-light-on-surface-variant">
                                {item?.kategori} • Ukuran {item?.ukuran} • #{d.clothing_item_id}
                              </span>
                            </div>
                            <span className="font-mono text-mono-md text-light-primary tabular-nums">
                              {formatRupiah(d.kontribusi)}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>

                  <div className="md:col-span-5 bg-light-surface border border-light-outline-variant rounded-md p-4 flex flex-col gap-2">
                    <div className="flex justify-between font-body text-body-md">
                      <span className="text-light-on-surface-variant">Tanggal</span>
                      <span className="font-mono">{formatDate(order.tanggal)}</span>
                    </div>
                    <div className="flex justify-between font-body text-body-md">
                      <span className="text-light-on-surface-variant">Penerimaan</span>
                      <span>
                        {order.metode_penerimaan === "ambil_langsung"
                          ? "Ambil Langsung di Hub"
                          : "Kirim ke Alamat"}
                      </span>
                    </div>
                    {shipment?.kurir && (
                      <div className="flex justify-between font-body text-body-md">
                        <span className="text-light-on-surface-variant">Kurir &amp; Resi</span>
                        <span className="font-mono text-light-primary">
                          {shipment.kurir} • {shipment.nomor_resi}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between font-body text-body-md">
                      <span className="text-light-on-surface-variant">Kontribusi + Sukarela</span>
                      <span className="font-mono tabular-nums">
                        {formatRupiah(order.total_kontribusi + order.tambahan_sukarela)}
                      </span>
                    </div>
                    <div className="flex justify-between font-body text-body-md">
                      <span className="text-light-on-surface-variant">Ongkos Kirim</span>
                      <span className="font-mono tabular-nums">
                        {formatRupiah(order.ongkir)}
                      </span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-light-outline-variant font-title text-title-md">
                      <span>Total Bayar</span>
                      <span className="font-mono text-light-primary tabular-nums">
                        {formatRupiah(order.total_bayar)}
                      </span>
                    </div>
                    {order.alasan_batal && (
                      <p className="font-body text-label-md text-error pt-1">
                        Catatan pembatalan: {order.alasan_batal}
                      </p>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* Cancel Order Confirmation Modal (ORD-7, SYS-2) */}
      <ConfirmModal
        open={Boolean(cancelTargetId)}
        title="Batalkan Pesanan?"
        description="Pesanan yang dibatalkan tidak dapat dipulihkan, dan seluruh pakaian di dalamnya akan kembali berstatus Tersedia di katalog."
        confirmLabel="Ya, Batalkan Pesanan"
        variant="danger"
        onConfirm={handleConfirmCancel}
        onCancel={() => setCancelTargetId(null)}
      />

      {/* Printable Invoice Kontribusi Modal (ORD-8) */}
      {typeof document !== "undefined" &&
        invoiceOrder &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-[2px] p-4 animate-fade-in"
            role="dialog"
            aria-modal="true"
          >
            <div className="w-full max-w-xl rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col gap-4 max-h-[90vh] overflow-y-auto shadow-lg animate-scale-in">
            <div className="flex items-start justify-between gap-3 border-b border-light-outline-variant pb-4">
              <div className="flex items-center gap-2.5">
                <img src="/logo-lemarikita.svg" alt="LemariKita" className="w-9 h-9" />
                <div>
                  <h2 className="font-headline text-headline-md text-light-on-surface">
                    Invoice Kontribusi Sosial
                  </h2>
                  <p className="font-mono text-mono-md text-light-primary">
                    {invoiceOrder.nomor_invoice}
                  </p>
                </div>
              </div>
              <StatusBadge status={invoiceOrder.status} />
            </div>

            <dl className="grid grid-cols-2 gap-3 font-body text-body-md">
              <div>
                <dt className="text-label-md text-light-on-surface-variant">Pemesan</dt>
                <dd className="font-medium text-light-on-surface">{currentUser.nama}</dd>
              </div>
              <div>
                <dt className="text-label-md text-light-on-surface-variant">Tanggal Pesanan</dt>
                <dd className="font-mono">{formatDate(invoiceOrder.tanggal)}</dd>
              </div>
              <div>
                <dt className="text-label-md text-light-on-surface-variant">Metode Penerimaan</dt>
                <dd>
                  {invoiceOrder.metode_penerimaan === "ambil_langsung"
                    ? "Ambil Langsung di Hub"
                    : "Kirim ke Alamat"}
                </dd>
              </div>
              <div>
                <dt className="text-label-md text-light-on-surface-variant">ID Pesanan</dt>
                <dd className="font-mono">{invoiceOrder.id}</dd>
              </div>
            </dl>

            <div className="border border-light-outline-variant rounded-md overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-light-surface-variant border-b border-light-outline-variant">
                  <tr>
                    <th className="px-3 py-2 font-label text-label-md">Pakaian</th>
                    <th className="px-3 py-2 font-label text-label-md text-right">
                      Kontribusi
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant font-body text-body-md">
                  {state.order_details
                    .filter((d) => d.order_id === invoiceOrder.id)
                    .map((d) => {
                      const item = state.clothing_items.find(
                        (i) => i.id === d.clothing_item_id
                      );
                      return (
                        <tr key={d.id}>
                          <td className="px-3 py-2">
                            {item?.nama ?? d.clothing_item_id} ({item?.ukuran})
                          </td>
                          <td className="px-3 py-2 font-mono text-right tabular-nums">
                            {formatRupiah(d.kontribusi)}
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col gap-1.5 text-body-md border-t border-light-outline-variant pt-3">
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant">Kontribusi Dasar</span>
                <span className="font-mono tabular-nums">
                  {formatRupiah(invoiceOrder.total_kontribusi)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant">Tambahan Sukarela</span>
                <span className="font-mono tabular-nums">
                  {formatRupiah(invoiceOrder.tambahan_sukarela)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant">Ongkos Kirim</span>
                <span className="font-mono tabular-nums">
                  {formatRupiah(invoiceOrder.ongkir)}
                </span>
              </div>
              <div className="flex justify-between font-title text-title-md pt-2 border-t border-light-outline-variant">
                <span>Total Pembayaran</span>
                <span className="font-mono text-light-primary tabular-nums">
                  {formatRupiah(invoiceOrder.total_bayar)}
                </span>
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-2 no-print">
              <button
                type="button"
                onClick={() => setInvoiceOrder(null)}
                className="px-4 py-2 rounded bg-light-surface-variant text-light-on-surface font-label text-label-lg"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-lg"
              >
                <span className="material-symbols-outlined text-[18px]">print</span>
                <span>Cetak Invoice</span>
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
