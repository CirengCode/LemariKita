"use client";

import React from "react";
import { createPortal } from "react-dom";

interface ConfirmModalProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "primary" | "danger";
  requireReason?: boolean;
  reasonValue?: string;
  onReasonChange?: (val: string) => void;
  reasonPlaceholder?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmModal({
  open,
  title,
  description,
  confirmLabel = "Konfirmasi",
  cancelLabel = "Batal",
  variant = "primary",
  requireReason = false,
  reasonValue = "",
  onReasonChange,
  reasonPlaceholder = "Tuliskan alasan secara jelas...",
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  if (!open || typeof document === "undefined") return null;

  const canConfirm = !requireReason || reasonValue.trim().length > 0;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-[2px] p-4 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
    >
      <div className="w-full max-w-md rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col gap-4 shadow-lg animate-scale-in">
        <div className="flex flex-col gap-1.5">
          <h3
            id="confirm-modal-title"
            className="font-headline text-headline-md text-light-on-surface"
          >
            {title}
          </h3>
          <p className="font-body text-body-md text-light-on-surface-variant">
            {description}
          </p>
        </div>

        {requireReason && onReasonChange && (
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface">
              Alasan (Wajib)
            </span>
            <textarea
              rows={3}
              value={reasonValue}
              onChange={(e) => onReasonChange(e.target.value)}
              placeholder={reasonPlaceholder}
              className="w-full px-3 py-2 rounded bg-light-surface border border-light-outline-variant text-light-on-surface font-body text-body-md focus:border-light-primary focus:outline-none"
            />
          </label>
        )}

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded bg-light-surface-variant text-light-on-surface font-label text-label-lg hover:bg-light-surface-container-highest transition-colors duration-state-change"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={!canConfirm}
            onClick={onConfirm}
            className={`px-4 py-2 rounded font-label text-label-lg transition-colors duration-state-change disabled:opacity-50 ${
              variant === "danger"
                ? "bg-error text-on-error hover:opacity-90"
                : "bg-light-primary text-light-on-primary hover:bg-light-primary-container"
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
