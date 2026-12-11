"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useLemariKita } from "@/context/LemariKitaContext";
import { getInitials } from "@/lib/constants";
import { StatusBadge } from "./StatusBadge";

function RouteProgressBar({ pathname }: { pathname: string }) {
  return (
    <div
      key={`route-bar-${pathname}`}
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 z-50 h-[2.5px] bg-light-primary pointer-events-none animate-route-progress"
    />
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { state, currentUser, currentOrg, logout } = useLemariKita();
  const [activeSection, setActiveSection] = useState<string>("beranda");
  const [cartBump, setCartBump] = useState(false);
  const prevCartCountRef = useRef(state.cart.length);

  useEffect(() => {
    if (state.cart.length > prevCartCountRef.current) {
      const startTimer = setTimeout(() => setCartBump(true), 240);
      const endTimer = setTimeout(() => setCartBump(false), 720);
      prevCartCountRef.current = state.cart.length;
      return () => {
        clearTimeout(startTimer);
        clearTimeout(endTimer);
      };
    }
    prevCartCountRef.current = state.cart.length;
  }, [state.cart.length]);

  useEffect(() => {
    if (pathname !== "/") return;

    const sectionIds = ["tentang-kami", "cara-kerja"];
    const handleScroll = () => {
      if (window.scrollY < 160) {
        setActiveSection("beranda");
        return;
      }
      let current = "beranda";
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 160) {
            current = id;
          }
        }
      }
      setActiveSection(current);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [pathname]);

  const handleHomeSectionClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    sectionId?: string
  ) => {
    if (pathname !== "/") return;
    e.preventDefault();
    if (!sectionId) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      window.history.replaceState(null, "", "/");
      setActiveSection("beranda");
      return;
    }
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      window.history.replaceState(null, "", `/#${sectionId}`);
      setActiveSection(sectionId);
    }
  };

  const isAuthRoute = pathname.startsWith("/auth");
  const isAdminRoute = pathname.startsWith("/admin");
  const isOrgRoute = pathname.startsWith("/organisasi");

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  // --- AUTH SHELL (Full-Bleed Split Screen) ---
  if (isAuthRoute) {
    return (
      <div className="min-h-screen flex flex-col bg-light-surface-container-lowest text-light-on-background">
        <RouteProgressBar pathname={pathname} />
        <main className="flex-1 flex flex-col">
          <div key={pathname} className="flex-1 flex flex-col animate-page-enter">
            {children}
          </div>
        </main>
      </div>
    );
  }

  // --- ADMIN SHELL (Desktop Sidebar + Mobile Top Bar & Horizontal Nav) ---
  if (isAdminRoute) {
    const pendingDonations = state.clothing_donations.filter(
      (d) => d.status === "menunggu_penyerahan" || d.status === "sedang_diperiksa"
    ).length;
    const pendingOrders = state.orders.filter(
      (o) => o.status === "menunggu_konfirmasi" || o.status === "diproses"
    ).length;
    const pendingAssistance =
      state.assistance_requests.filter(
        (r) =>
          r.status === "menunggu_pemeriksaan" ||
          r.status === "sedang_ditinjau" ||
          r.status === "disetujui" ||
          r.status === "menunggu_bukti_penyaluran"
      ).length +
      state.organizations.filter((o) => o.status_verifikasi === "menunggu_verifikasi")
        .length;

    const adminNav = [
      { href: "/admin", label: "Dashboard", shortLabel: "Dashboard", icon: "dashboard", badge: 0 },
      { href: "/admin/donasi", label: "Periksa Donasi", shortLabel: "Donasi", icon: "fact_check", badge: pendingDonations },
      { href: "/admin/inventaris", label: "Inventaris Donasi", shortLabel: "Inventaris", icon: "inventory_2", badge: 0 },
      { href: "/admin/pesanan", label: "Pesanan", shortLabel: "Pesanan", icon: "receipt_long", badge: pendingOrders },
      { href: "/admin/bantuan", label: "Bantuan Organisasi", shortLabel: "Bantuan", icon: "diversity_3", badge: pendingAssistance },
      { href: "/admin/pengguna", label: "Akun Pengguna", shortLabel: "Pengguna", icon: "group", badge: 0 },
      { href: "/admin/laporan", label: "Laporan Sistem", shortLabel: "Laporan", icon: "analytics", badge: 0 },
      { href: "/admin/pengaturan", label: "Pengaturan & Ongkir", shortLabel: "Pengaturan", icon: "settings", badge: 0 },
    ];

    return (
      <div className="min-h-screen flex flex-col lg:flex-row bg-light-background text-light-on-background">
        <RouteProgressBar pathname={pathname} />
        {/* Mobile Admin Header */}
        <header className="lg:hidden sticky top-0 z-30 bg-light-surface border-b border-light-outline-variant">
          <div className="px-4 h-14 flex items-center justify-between gap-2">
            <Link href="/admin" className="flex items-center gap-2 text-light-primary">
              <img
                src="/logo-lemarikita.svg"
                alt="Logo LemariKita"
                className="w-9 h-9 object-contain shrink-0"
              />
              <div className="flex flex-col">
                <span className="font-headline text-title-md text-light-on-surface leading-tight">
                  LemariKita
                </span>
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Panel Admin
                </span>
              </div>
            </Link>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleLogout}
                className="px-2.5 py-1.5 rounded text-light-on-surface-variant hover:bg-light-surface-variant font-label text-label-md"
              >
                Keluar
              </button>
              <span className="w-8 h-8 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center font-label text-label-md shrink-0">
                {getInitials(currentUser?.nama || "Admin Utama")}
              </span>
            </div>
          </div>
          <nav
            className="px-4 py-2 border-t border-light-outline-variant flex items-center gap-2 overflow-x-auto"
            aria-label="Navigasi admin mobile"
          >
            {adminNav.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded font-label text-label-md transition-colors duration-state-change ${
                    active
                      ? "bg-light-secondary-container text-light-on-secondary-container"
                      : "text-light-on-surface-variant hover:bg-light-surface-variant"
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    {item.icon}
                  </span>
                  <span>{item.shortLabel}</span>
                  {item.badge > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm tabular-nums">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </header>

        {/* Desktop Admin Sidebar */}
        <aside className="hidden lg:flex w-64 shrink-0 bg-light-surface border-r border-light-outline-variant p-5 flex-col justify-between gap-6 sticky top-0 h-screen overflow-y-auto">
          <div className="flex flex-col gap-6">
            <Link href="/" className="flex items-center gap-2.5 text-light-primary">
              <img
                src="/logo-lemarikita.svg"
                alt="Logo LemariKita"
                className="w-10 h-10 object-contain shrink-0"
              />
              <div className="flex flex-col">
                <span className="font-headline text-title-lg text-light-on-surface leading-tight">
                  LemariKita
                </span>
                <span className="font-label text-label-md text-light-on-surface-variant">
                  Panel Admin
                </span>
              </div>
            </Link>

            <nav className="flex flex-col gap-1" aria-label="Navigasi admin">
              {adminNav.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center justify-between px-3.5 py-2.5 rounded font-label text-label-lg transition-all duration-200 ease-out ${
                      active
                        ? "bg-light-secondary-container text-light-on-secondary-container shadow-sm"
                        : "text-light-on-surface-variant hover:bg-light-surface-variant hover:translate-x-0.5"
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                        {item.icon}
                      </span>
                      <span>{item.label}</span>
                    </span>
                    {item.badge > 0 && (
                      <span
                        className={`px-2 py-0.5 rounded-full font-label text-label-md tabular-nums ${
                          active
                            ? "bg-light-primary text-light-on-primary"
                            : "bg-light-surface-variant text-light-on-surface-variant"
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex flex-col gap-2">
            <div className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-3.5 flex items-center gap-3">
              <span className="w-8 h-8 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center font-label text-label-md shrink-0">
                {getInitials(currentUser?.nama || "Admin Utama")}
              </span>
              <div className="flex flex-col min-w-0">
                <span className="font-label text-label-md text-light-on-surface truncate">
                  {currentUser?.nama || "Admin Utama"}
                </span>
                <span className="font-body text-label-md text-light-on-surface-variant truncate">
                  {currentUser?.email || "admin@lemarikita.id"}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-variant font-label text-label-md transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                logout
              </span>
              <span>Keluar</span>
            </button>
          </div>
        </aside>

        <main className="flex-1 min-w-0 p-4 sm:p-gutter-lg lg:p-gutter-xl w-full">
          <div key={pathname} className="animate-page-enter">
            {children}
          </div>
        </main>
      </div>
    );
  }

  // --- ORGANISASI SHELL (Desktop Sidebar + Mobile Top Bar & Horizontal Nav) ---
  if (isOrgRoute) {
    const orgNav = [
      { href: "/organisasi", label: "Dashboard", shortLabel: "Dashboard", icon: "dashboard" },
      { href: "/organisasi/ajukan", label: "Ajukan Bantuan", shortLabel: "Ajukan Bantuan", icon: "add_box" },
      { href: "/organisasi/riwayat", label: "Riwayat & Bukti", shortLabel: "Riwayat & Bukti", icon: "history" },
      { href: "/organisasi/profil", label: "Profil Lembaga", shortLabel: "Profil", icon: "corporate_fare" },
    ];

    return (
      <div className="min-h-screen flex flex-col lg:flex-row bg-light-background text-light-on-background">
        <RouteProgressBar pathname={pathname} />
        {/* Mobile Org Header */}
        <header className="lg:hidden sticky top-0 z-30 bg-light-surface border-b border-light-outline-variant">
          <div className="px-4 h-14 flex items-center justify-between gap-2">
            <Link href="/organisasi" className="flex items-center gap-2 text-light-primary">
              <img
                src="/logo-lemarikita.svg"
                alt="Logo LemariKita"
                className="w-9 h-9 object-contain shrink-0"
              />
              <div className="flex flex-col">
                <span className="font-headline text-title-md text-light-on-surface leading-tight">
                  LemariKita
                </span>
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Panel Organisasi
                </span>
              </div>
            </Link>
            <div className="flex items-center gap-2">
              {currentOrg && <StatusBadge status={currentOrg.status_verifikasi} />}
              <button
                type="button"
                onClick={handleLogout}
                aria-label="Keluar"
                className="p-1.5 rounded text-light-on-surface-variant hover:bg-light-surface-variant"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  logout
                </span>
              </button>
            </div>
          </div>
          <nav
            className="px-4 py-2 border-t border-light-outline-variant flex items-center gap-2 overflow-x-auto"
            aria-label="Navigasi organisasi mobile"
          >
            {orgNav.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded font-label text-label-md transition-colors duration-state-change ${
                    active
                      ? "bg-light-secondary-container text-light-on-secondary-container"
                      : "text-light-on-surface-variant hover:bg-light-surface-variant"
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    {item.icon}
                  </span>
                  <span>{item.shortLabel}</span>
                </Link>
              );
            })}
          </nav>
        </header>

        {/* Desktop Org Sidebar */}
        <aside className="hidden lg:flex w-72 shrink-0 bg-light-surface border-r border-light-outline-variant p-5 flex-col justify-between gap-6 sticky top-0 h-screen overflow-y-auto">
          <div className="flex flex-col gap-6">
            <Link href="/" className="flex items-center gap-2.5 text-light-primary">
              <img
                src="/logo-lemarikita.svg"
                alt="Logo LemariKita"
                className="w-10 h-10 object-contain shrink-0"
              />
              <div className="flex flex-col">
                <span className="font-headline text-title-lg text-light-on-surface leading-tight">
                  LemariKita
                </span>
                <span className="font-label text-label-md text-light-on-surface-variant">
                  Panel Organisasi
                </span>
              </div>
            </Link>

            <nav className="flex flex-col gap-1.5" aria-label="Navigasi organisasi">
              {orgNav.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-3 px-3.5 py-2.5 rounded font-label text-label-lg transition-all duration-200 ease-out ${
                      active
                        ? "bg-light-secondary-container text-light-on-secondary-container shadow-sm"
                        : "text-light-on-surface-variant hover:bg-light-surface-variant hover:translate-x-0.5"
                    }`}
                  >
                    <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex flex-col gap-2">
            {currentOrg && (
              <div className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-3.5 flex flex-col gap-2">
                <p className="font-label text-label-lg text-light-on-surface">
                  {currentOrg.nama_organisasi}
                </p>
                <div>
                  <StatusBadge status={currentOrg.status_verifikasi} />
                </div>
              </div>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-variant font-label text-label-md transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                logout
              </span>
              <span>Keluar</span>
            </button>
          </div>
        </aside>

        <main className="flex-1 min-w-0 p-4 sm:p-gutter-lg lg:p-gutter-xl w-full">
          <div key={pathname} className="animate-page-enter">
            {children}
          </div>
        </main>
      </div>
    );
  }

  // --- PUBLIC & MASYARAKAT SHELL ---
  const isMasyarakat = currentUser?.role === "masyarakat";

  return (
    <div className="min-h-screen flex flex-col bg-light-background text-light-on-background">
      <RouteProgressBar pathname={pathname} />
      <header className="sticky top-0 z-30 bg-light-surface/95 backdrop-blur-sm border-b border-light-outline-variant transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-gutter-lg h-14 sm:h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5 text-light-primary">
            <img
              src="/logo-lemarikita.svg"
              alt="Logo LemariKita"
              className="w-9 h-9 sm:w-10 sm:h-10 object-contain shrink-0"
            />
            <span className="font-headline text-title-lg sm:text-headline-md text-light-on-surface">
              LemariKita
            </span>
          </Link>

          {/* Desktop Navigation */}
          {isMasyarakat ? (
            <nav className="hidden md:flex items-center gap-6" aria-label="Menu masyarakat">
              {[
                { href: "/masyarakat/katalog", label: "Katalog" },
                { href: "/masyarakat/donasi", label: "Donasi Saya" },
                { href: "/masyarakat/pesanan", label: "Pesanan & Invoice" },
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`font-label text-label-lg transition-colors duration-state-change ${
                    pathname === item.href
                      ? "text-light-primary"
                      : "text-light-on-surface-variant hover:text-light-primary"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          ) : (
            <nav className="hidden md:flex items-center gap-6" aria-label="Navigasi utama">
              <Link
                href="/"
                onClick={(e) => handleHomeSectionClick(e)}
                className={`font-label text-label-lg transition-colors duration-state-change ${
                  pathname === "/" && activeSection === "beranda"
                    ? "text-light-primary"
                    : "text-light-on-surface-variant hover:text-light-primary"
                }`}
              >
                Beranda
              </Link>
              <Link
                href="/#tentang-kami"
                onClick={(e) => handleHomeSectionClick(e, "tentang-kami")}
                className={`font-label text-label-lg transition-colors duration-state-change ${
                  pathname === "/" && activeSection === "tentang-kami"
                    ? "text-light-primary"
                    : "text-light-on-surface-variant hover:text-light-primary"
                }`}
              >
                Tentang Kami
              </Link>
              <Link
                href="/#cara-kerja"
                onClick={(e) => handleHomeSectionClick(e, "cara-kerja")}
                className={`font-label text-label-lg transition-colors duration-state-change ${
                  pathname === "/" && activeSection === "cara-kerja"
                    ? "text-light-primary"
                    : "text-light-on-surface-variant hover:text-light-primary"
                }`}
              >
                Cara Kerja
              </Link>
              <Link
                href="/masyarakat/katalog"
                className={`font-label text-label-lg transition-colors duration-state-change ${
                  pathname.startsWith("/masyarakat/katalog")
                    ? "text-light-primary"
                    : "text-light-on-surface-variant hover:text-light-primary"
                }`}
              >
                Katalog
              </Link>
            </nav>
          )}

          {/* Right Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            {currentUser ? (
              <>
                {isMasyarakat && (
                  <Link
                    id="navbar-cart-pill"
                    href="/masyarakat/keranjang"
                    className={`inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-full bg-light-surface-container-lowest border text-light-on-surface hover:border-light-primary transition-all duration-200 ${
                      cartBump
                        ? "animate-cart-bump border-light-primary ring-2 ring-light-primary/25 bg-light-secondary-container/40"
                        : "border-light-outline-variant"
                    }`}
                  >
                    <span
                      className="material-symbols-outlined text-[16px] sm:text-[18px] text-light-primary"
                      aria-hidden="true"
                    >
                      shopping_bag
                    </span>
                    <span className="font-label text-label-md">Keranjang</span>
                    <span
                      role="status"
                      className="inline-flex items-center justify-center min-w-5 h-5 sm:min-w-6 sm:h-6 px-1.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm sm:text-label-md tabular-nums"
                    >
                      {state.cart.length}
                    </span>
                  </Link>
                )}

                {currentUser.role === "admin" && (
                  <Link
                    href="/admin"
                    className="px-3.5 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors"
                  >
                    Panel Admin
                  </Link>
                )}

                {currentUser.role === "organisasi" && (
                  <Link
                    href="/organisasi"
                    className="px-3.5 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors"
                  >
                    Panel Organisasi
                  </Link>
                )}

                <div className="flex items-center gap-2 pl-2 border-l border-light-outline-variant">
                  <Link
                    href={
                      isMasyarakat
                        ? "/masyarakat/profil"
                        : currentUser.role === "organisasi"
                        ? "/organisasi/profil"
                        : "/admin"
                    }
                    title={isMasyarakat ? "Profil Saya" : "Profil"}
                    className={`flex items-center gap-2 px-1.5 py-1 rounded-full transition-colors ${
                      pathname === "/masyarakat/profil"
                        ? "bg-light-secondary-container/70"
                        : "hover:bg-light-surface-variant"
                    }`}
                  >
                    {currentUser.foto_profil ? (
                      <img
                        src={currentUser.foto_profil}
                        alt={currentUser.nama}
                        className="w-8 h-8 rounded-full object-cover border border-light-outline-variant shrink-0"
                      />
                    ) : (
                      <span className="w-8 h-8 rounded-full bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center font-label text-label-md shrink-0">
                        {getInitials(currentUser.nama)}
                      </span>
                    )}
                    <span className="hidden sm:inline font-label text-label-md text-light-on-surface pr-1">
                      {currentUser.nama}
                    </span>
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    title="Keluar"
                    className="p-1.5 rounded text-light-on-surface-variant hover:text-error hover:bg-light-surface-variant transition-colors"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      logout
                    </span>
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link
                  href="/auth"
                  className="inline-flex items-center justify-center px-3 sm:px-4 py-2 rounded text-light-primary hover:bg-light-surface-variant font-label text-label-md sm:text-label-lg transition-colors duration-state-change"
                >
                  Masuk
                </Link>
                <Link
                  href="/auth/daftar"
                  className="inline-flex items-center justify-center px-3.5 sm:px-5 py-2 sm:py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-md sm:text-label-lg transition-colors duration-state-change"
                >
                  Daftar Akun
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Mobile Horizontal Sub-Navigation */}
        {isMasyarakat ? (
          <nav
            className="md:hidden px-4 py-2 border-t border-light-outline-variant flex items-center gap-5 overflow-x-auto"
            aria-label="Menu masyarakat mobile"
          >
            {[
              { href: "/masyarakat/katalog", label: "Katalog" },
              { href: "/masyarakat/donasi", label: "Donasi Saya" },
              { href: "/masyarakat/pesanan", label: "Pesanan & Invoice" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`shrink-0 font-label text-label-md ${
                  pathname === item.href
                    ? "text-light-primary"
                    : "text-light-on-surface-variant"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        ) : (
          <nav
            className="md:hidden px-4 py-2 border-t border-light-outline-variant flex items-center gap-5 overflow-x-auto"
            aria-label="Navigasi publik mobile"
          >
            <Link
              href="/"
              onClick={(e) => handleHomeSectionClick(e)}
              className={`shrink-0 font-label text-label-md transition-colors ${
                pathname === "/" && activeSection === "beranda"
                  ? "text-light-primary"
                  : "text-light-on-surface-variant"
              }`}
            >
              Beranda
            </Link>
            <Link
              href="/#tentang-kami"
              onClick={(e) => handleHomeSectionClick(e, "tentang-kami")}
              className={`shrink-0 font-label text-label-md transition-colors ${
                pathname === "/" && activeSection === "tentang-kami"
                  ? "text-light-primary"
                  : "text-light-on-surface-variant"
              }`}
            >
              Tentang Kami
            </Link>
            <Link
              href="/#cara-kerja"
              onClick={(e) => handleHomeSectionClick(e, "cara-kerja")}
              className={`shrink-0 font-label text-label-md transition-colors ${
                pathname === "/" && activeSection === "cara-kerja"
                  ? "text-light-primary"
                  : "text-light-on-surface-variant"
              }`}
            >
              Cara Kerja
            </Link>
            <Link
              href="/masyarakat/katalog"
              className={`shrink-0 font-label text-label-md ${
                pathname.startsWith("/masyarakat/katalog")
                  ? "text-light-primary"
                  : "text-light-on-surface-variant"
              }`}
            >
              Katalog
            </Link>
          </nav>
        )}
      </header>

      {/* Suspended Account Notice Banner (AUTH-6) */}
      {currentUser?.status_akun === "ditangguhkan" && (
        <div className="bg-error-container border-b border-light-outline-variant px-4 py-2.5">
          <div className="max-w-7xl mx-auto flex items-center gap-2 text-on-error-container font-body text-body-md">
            <span className="material-symbols-outlined text-[18px] shrink-0" aria-hidden="true">
              block
            </span>
            <span>
              <strong>Akun Ditangguhkan:</strong> Anda tidak dapat membuat transaksi baru, namun transaksi yang sedang berjalan tetap dapat diselesaikan.
              {currentUser.alasan_penangguhan ? ` Alasan: ${currentUser.alasan_penangguhan}` : ""}
            </span>
          </div>
        </div>
      )}

      <main className="flex-1">
        <div key={pathname} className="animate-page-enter">
          {children}
        </div>
      </main>

      <footer className="border-t border-light-outline-variant bg-light-surface py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-gutter-lg flex items-center justify-center sm:justify-start text-light-on-surface-variant font-body text-body-md">
          <span>
            © 2026 LemariKita — Pengelolaan &amp; Penyaluran Pakaian Layak Pakai.
          </span>
        </div>
      </footer>
    </div>
  );
}
