"use client";

import React from "react";
import Link from "next/link";

interface AuthSplitLayoutProps {
  backLabel: string;
  backHref?: string;
  onBackClick?: () => void;
  maxWidthClass?: string;
  children: React.ReactNode;
}

export function AuthSplitLayout({
  backLabel,
  backHref,
  onBackClick,
  maxWidthClass = "max-w-md",
  children,
}: AuthSplitLayoutProps) {
  const renderBackControl = (mobile = false) => {
    const cls = mobile
      ? "inline-flex items-center gap-1 font-label text-label-md text-light-on-secondary-container hover:text-light-primary transition-colors"
      : "inline-flex items-center gap-2 font-label text-label-lg text-light-on-surface-variant hover:text-light-primary hover:underline transition-colors";
    const iconSize = mobile ? "text-[16px]" : "text-[18px]";

    if (onBackClick) {
      return (
        <button type="button" onClick={onBackClick} className={cls}>
          <span
            className={`material-symbols-outlined ${iconSize}`}
            aria-hidden="true"
          >
            arrow_back
          </span>
          <span>{backLabel}</span>
        </button>
      );
    }

    return (
      <Link href={backHref || "/"} className={cls}>
        <span
          className={`material-symbols-outlined ${iconSize}`}
          aria-hidden="true"
        >
          arrow_back
        </span>
        <span>{backLabel}</span>
      </Link>
    );
  };

  return (
    <div className="min-h-screen w-full flex flex-col lg:grid lg:grid-cols-12 bg-light-surface-container-lowest">
      {/* Mobile Full-Bleed Branded Top Section */}
      <section className="lg:hidden bg-light-secondary-container px-5 pt-5 pb-10 flex flex-col gap-4">
        <div className="flex items-center justify-end">
          {renderBackControl(true)}
        </div>
        <div className="flex flex-col items-center justify-center py-2">
          <Link href="/" aria-label="Beranda LemariKita">
            <img
              src="/logo-lemarikita-full.svg"
              alt="Logo Resmi LemariKita"
              className="w-40 h-40 object-contain"
            />
          </Link>
        </div>
      </section>

      {/* Desktop Left Full-Bleed Branded Panel */}
      <section className="hidden lg:flex lg:col-span-6 bg-light-secondary-container p-10 lg:p-16 items-center justify-center relative overflow-hidden">
        <Link href="/" aria-label="Beranda LemariKita">
          <img
            src="/logo-lemarikita-full.svg"
            alt="Logo Resmi LemariKita"
            className="w-80 h-80 lg:w-96 lg:h-96 object-contain transition-transform duration-300 hover:scale-[1.02]"
          />
        </Link>
      </section>

      {/* Right Full-Bleed Form Panel (Desktop) / Sheet (Mobile) */}
      <section className="flex-1 lg:col-span-6 bg-light-surface-container-lowest rounded-t-xl -mt-5 lg:rounded-none lg:mt-0 px-5 pt-7 pb-8 sm:p-12 lg:p-16 flex flex-col justify-between">
        <div className="hidden lg:flex justify-end">
          {renderBackControl(false)}
        </div>

        <div
          className={`w-full ${maxWidthClass} mx-auto my-auto py-2 lg:py-6 flex flex-col gap-6 animate-page-enter`}
        >
          {children}
        </div>
      </section>
    </div>
  );
}
