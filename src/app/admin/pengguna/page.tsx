"use client";

import React, { useState } from "react";
import { useLemariKita } from "@/context/LemariKitaContext";
import { User } from "@/lib/types";
import { StatusBadge } from "@/components/StatusBadge";
import { ConfirmModal } from "@/components/ConfirmModal";

export default function AdminPenggunaPage() {
  const { state, toggleUserStatus } = useLemariKita();
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [targetUser, setTargetUser] = useState<User | null>(null);
  const [reason, setReason] = useState("");

  const filtered = state.users.filter((u) => {
    if (roleFilter !== "ALL" && u.role !== roleFilter) return false;
    if (
      search.trim() &&
      !`${u.nama} ${u.email} ${u.nomor_telepon}`
        .toLowerCase()
        .includes(search.trim().toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-headline text-headline-md sm:text-headline-lg text-light-on-surface">
          Akun Pengguna
        </h1>
      </div>

      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col sm:flex-row gap-3">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari nama, email, atau nomor telepon..."
          className="flex-1 px-3.5 py-2 rounded bg-light-surface border border-light-outline-variant font-body text-body-md"
        />
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="px-3.5 py-2 rounded bg-light-surface border border-light-outline-variant font-body text-body-md"
        >
          <option value="ALL">Semua Peran</option>
          <option value="masyarakat">Masyarakat</option>
          <option value="organisasi">Organisasi</option>
          <option value="admin">Admin</option>
        </select>
      </div>

      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
        <div className="w-full overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface-variant border-b border-light-outline-variant">
              <tr>
                <th className="px-4 py-3 font-label text-label-md">Nama &amp; Email</th>
                <th className="px-4 py-3 font-label text-label-md">Telepon</th>
                <th className="px-4 py-3 font-label text-label-md">Peran</th>
                <th className="px-4 py-3 font-label text-label-md">Status</th>
                <th className="px-4 py-3 font-label text-label-md text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant font-body text-body-md">
              {filtered.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-3">
                    <p className="font-title text-label-lg text-light-on-surface">
                      {u.nama}
                    </p>
                    <p className="text-label-md text-light-on-surface-variant">
                      {u.email}
                    </p>
                    {u.alasan_penangguhan && (
                      <p className="text-label-sm text-error mt-0.5">
                        Alasan: {u.alasan_penangguhan}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3 font-mono text-mono-md">
                    {u.nomor_telepon}
                  </td>
                  <td className="px-4 py-3 capitalize">{u.role}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={u.status_akun} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    {u.role !== "admin" ? (
                      <button
                        type="button"
                        onClick={() => {
                          if (u.status_akun === "ditangguhkan") {
                            toggleUserStatus(u.id);
                          } else {
                            setTargetUser(u);
                          }
                        }}
                        className={`px-3 py-1.5 rounded font-label text-label-md ${
                          u.status_akun === "aktif"
                            ? "bg-error-container text-on-error-container"
                            : "bg-success-container text-on-success-container"
                        }`}
                      >
                        {u.status_akun === "aktif" ? "Tangguhkan" : "Aktifkan"}
                      </button>
                    ) : (
                      <span className="text-label-md text-light-on-surface-variant">
                        —
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <ConfirmModal
        open={Boolean(targetUser)}
        title={`Tangguhkan Akun ${targetUser?.nama}?`}
        description="Akun yang ditangguhkan tidak dapat membuat transaksi baru, namun transaksi yang sedang berjalan tetap dapat diselesaikan (AUTH-6)."
        confirmLabel="Tangguhkan Akun"
        variant="danger"
        requireReason
        reasonValue={reason}
        onReasonChange={setReason}
        reasonPlaceholder="Tuliskan alasan penangguhan akun..."
        onConfirm={() => {
          if (!targetUser) return;
          toggleUserStatus(targetUser.id, reason);
          setTargetUser(null);
          setReason("");
        }}
        onCancel={() => {
          setTargetUser(null);
          setReason("");
        }}
      />
    </div>
  );
}
