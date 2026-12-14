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

      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-3 transition-shadow duration-200 hover:shadow-sm">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="group relative flex-1 flex items-center">
            <span
              className="material-symbols-outlined absolute left-3 text-light-on-surface-variant text-[18px] pointer-events-none transition-all duration-200 group-hover:text-light-primary/80 group-focus-within:text-light-primary group-focus-within:scale-110"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama, email, atau nomor telepon"
              className={`w-full pl-9 ${search ? "pr-8" : "pr-3.5"} py-2 rounded border font-body text-body-md transition-all duration-200 hover:border-light-primary/60 focus:border-light-primary focus:ring-2 focus:ring-light-primary/15 focus:bg-light-surface-container-lowest focus:outline-none ${
                search
                  ? "bg-light-secondary-container/30 border-light-primary/60"
                  : "bg-light-surface border-light-outline-variant"
              }`}
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Hapus pencarian"
                className="absolute right-2 p-0.5 rounded-full text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-variant transition-colors animate-scale-in"
              >
                <span className="material-symbols-outlined text-[15px] block" aria-hidden="true">
                  close
                </span>
              </button>
            )}
          </div>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className={`px-3.5 py-2 rounded border font-body text-body-md cursor-pointer transition-all duration-200 hover:border-light-primary/60 focus:border-light-primary focus:ring-2 focus:ring-light-primary/15 focus:outline-none ${
              roleFilter !== "ALL"
                ? "bg-light-secondary-container/40 border-light-primary/60 text-light-on-secondary-container font-medium"
                : "bg-light-surface border-light-outline-variant text-light-on-surface"
            }`}
          >
            <option value="ALL">Semua Peran</option>
            <option value="masyarakat">Masyarakat</option>
            <option value="organisasi">Organisasi</option>
            <option value="admin">Admin</option>
          </select>
        </div>

        {(search.trim() !== "" || roleFilter !== "ALL") && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-light-outline-variant/70 animate-fade-in">
            <span className="font-body text-label-md text-light-on-surface-variant">
              Menampilkan{" "}
              <strong className="font-mono text-light-on-surface tabular-nums">
                {filtered.length}
              </strong>{" "}
              akun pengguna
            </span>
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setRoleFilter("ALL");
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-surface border border-light-outline-variant text-light-primary hover:bg-light-secondary-container/50 hover:border-light-primary/60 font-label text-label-sm transition-all duration-200 active:scale-95"
            >
              <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                restart_alt
              </span>
              <span>Reset Filter</span>
            </button>
          </div>
        )}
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
