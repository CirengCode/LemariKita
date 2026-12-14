"use client";

import React, { useState } from "react";
import { createPortal } from "react-dom";
import { useLemariKita } from "@/context/LemariKitaContext";
import { formatDate, formatRupiah } from "@/lib/constants";
import { Order } from "@/lib/types";
import { StatusBadge } from "@/components/StatusBadge";
import { ConfirmModal } from "@/components/ConfirmModal";

export default function AdminPesananPage() {
  const { state, confirmOrderPayment, rejectOrderPayment, updateOrderStatus } =
    useLemariKita();

  const [rejectOrderId, setRejectOrderId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [shipOrder, setShipOrder] = useState<Order | null>(null);
  const [kurir, setKurir] = useState("JNE Reguler");
  const [resi, setResi] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleConfirmReject = () => {
    if (!rejectOrderId) return;
    rejectOrderPayment(rejectOrderId, rejectReason);
    setFeedback(
      `Pesanan ${rejectOrderId} ditolak/dibatalkan dan stok dikembalikan ke Tersedia.`
    );
    setRejectOrderId(null);
    setRejectReason("");
  };

  const handleMarkShipped = (e: React.FormEvent) => {
    e.preventDefault();
    if (!shipOrder) return;
    updateOrderStatus(shipOrder.id, "dikirim", {
      kurir: kurir.trim(),
      nomor_resi: resi.trim(),
    });
    setFeedback(
      `Pesanan ${shipOrder.id} ditandai Dikirim (${kurir} — ${resi}).`
    );
    setShipOrder(null);
    setResi("");
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-headline text-headline-md sm:text-headline-lg text-light-on-surface">
          Pesanan
        </h1>
      </div>

      {feedback && (
        <div className="p-4 rounded-md bg-success-container text-on-success-container font-body text-body-md">
          {feedback}
        </div>
      )}

      <div className="flex flex-col gap-4">
        {state.orders.map((order) => {
          const buyer = state.users.find((u) => u.id === order.user_id);
          const payment = state.payments.find((p) => p.order_id === order.id);
          const shipment = state.shipments.find((s) => s.order_id === order.id);
          const details = state.order_details.filter(
            (d) => d.order_id === order.id
          );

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
                    {order.nomor_invoice}
                  </span>
                  <StatusBadge status={order.status} />
                </div>

                <div className="flex flex-wrap gap-2">
                  {order.status === "menunggu_konfirmasi" && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          confirmOrderPayment(order.id);
                          setFeedback(`Pesanan ${order.id} dikonfirmasi → Barang Diproses.`);
                        }}
                        className="px-3.5 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-label-md"
                      >
                        Konfirmasi Barang Diproses
                      </button>
                      <button
                        type="button"
                        onClick={() => setRejectOrderId(order.id)}
                        className="px-3.5 py-1.5 rounded bg-error-container text-on-error-container font-label text-label-md"
                      >
                        Batalkan Pesanan
                      </button>
                    </>
                  )}

                  {order.status === "diproses" && (
                    <>
                      {order.metode_penerimaan === "ambil_langsung" ? (
                        <button
                          type="button"
                          onClick={() => {
                            updateOrderStatus(order.id, "siap_diambil");
                            setFeedback(`Pesanan ${order.id} ditandai Siap Diambil.`);
                          }}
                          className="px-3.5 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-label-md"
                        >
                          Tandai Siap Diambil
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setShipOrder(order);
                            setKurir(shipment?.kurir || "JNE Reguler");
                            setResi(shipment?.nomor_resi || "");
                          }}
                          className="px-3.5 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-label-md"
                        >
                          Input Kurir &amp; Resi (Kirim)
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setRejectOrderId(order.id)}
                        className="px-3 py-1.5 rounded bg-error-container text-on-error-container font-label text-label-md"
                      >
                        Batalkan
                      </button>
                    </>
                  )}

                  {(order.status === "siap_diambil" ||
                    order.status === "dikirim") && (
                    <button
                      type="button"
                      onClick={() => {
                        updateOrderStatus(order.id, "selesai");
                        setFeedback(
                          `Pesanan ${order.id} selesai. Stok item berpindah ke Dikeluarkan.`
                        );
                      }}
                      className="px-3.5 py-1.5 rounded bg-success text-on-success font-label text-label-md"
                    >
                      Tandai Selesai
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-body text-body-md">
                <div>
                  <span className="font-label text-label-md text-light-on-surface-variant block">
                    Pemesan &amp; Tanggal
                  </span>
                  <p className="font-medium text-light-on-surface">
                    {buyer?.nama ?? order.user_id}
                  </p>
                  <p className="font-mono text-label-md text-light-on-surface-variant">
                    {formatDate(order.tanggal)} • {details.length} pcs
                  </p>
                </div>

                <div>
                  <span className="font-label text-label-md text-light-on-surface-variant block">
                    Total Pembayaran
                  </span>
                  <p className="font-mono text-light-primary font-semibold tabular-nums">
                    {formatRupiah(order.total_bayar)}
                  </p>
                  <p className="text-label-md text-light-on-surface-variant">
                    Bukti: {payment?.bukti_bayar || "—"}
                  </p>
                </div>

                <div>
                  <span className="font-label text-label-md text-light-on-surface-variant block">
                    Penerimaan
                  </span>
                  <p>
                    {order.metode_penerimaan === "ambil_langsung"
                      ? "Ambil Langsung di Hub"
                      : `Kirim: ${order.alamat_tujuan || "-"}`}
                  </p>
                  {shipment?.nomor_resi && (
                    <p className="font-mono text-label-md text-light-primary">
                      {shipment.kurir} • {shipment.nomor_resi}
                    </p>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Cancel Order Modal */}
      <ConfirmModal
        open={Boolean(rejectOrderId)}
        title="Batalkan Pesanan?"
        description="Pesanan akan dibatalkan dan seluruh pakaian di dalamnya otomatis dikembalikan ke status Tersedia."
        confirmLabel="Batalkan Pesanan"
        variant="danger"
        requireReason
        reasonValue={rejectReason}
        onReasonChange={setRejectReason}
        reasonPlaceholder="Tuliskan alasan pembatalan pesanan (mis. barang tidak sesuai)..."
        onConfirm={handleConfirmReject}
        onCancel={() => {
          setRejectOrderId(null);
          setRejectReason("");
        }}
      />

      {/* Manual Courier & Resi Modal */}
      {typeof document !== "undefined" &&
        shipOrder &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-[2px] p-4 animate-fade-in"
            role="dialog"
            aria-modal="true"
          >
          <form
            onSubmit={handleMarkShipped}
            className="w-full max-w-md rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col gap-4 shadow-lg animate-scale-in"
          >
            <h3 className="font-headline text-headline-md text-light-on-surface">
              Input Kurir &amp; Nomor Resi ({shipOrder.id})
            </h3>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md">Nama Kurir / Ekspedisi</span>
              <input
                type="text"
                required
                value={kurir}
                onChange={(e) => setKurir(e.target.value)}
                placeholder="Nama ekspedisi / kurir"
                className="px-3 py-2 rounded bg-light-surface border border-light-outline-variant font-body text-body-md"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md">Nomor Resi (Manual)</span>
              <input
                type="text"
                required
                value={resi}
                onChange={(e) => setResi(e.target.value)}
                placeholder="Nomor resi pengiriman"
                className="px-3 py-2 rounded bg-light-surface border border-light-outline-variant font-body text-body-md tabular-nums"
              />
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShipOrder(null)}
                className="px-4 py-2 rounded bg-light-surface-variant text-light-on-surface font-label text-label-lg"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-lg"
              >
                Simpan &amp; Tandai Dikirim
              </button>
            </div>
          </form>
        </div>,
        document.body
      )}
    </div>
  );
}
