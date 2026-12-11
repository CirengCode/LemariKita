import type { Metadata } from "next";
import "./globals.css";
import { LemariKitaProvider } from "@/context/LemariKitaContext";
import { AppShell } from "@/components/AppShell";

export const metadata: Metadata = {
  title: "LemariKita | Platform Pengelolaan & Penyaluran Pakaian Layak Pakai",
  description:
    "Platform web terpadu untuk donasi, pemeriksaan fisik per item, inventaris pusat 1 pcs 1 stok, katalog kontribusi sosial Rp10.000, dan bantuan gratis bagi organisasi sosial.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Afacad+Flux:wght@400..700&family=Instrument+Sans:wght@400..700&family=Source+Code+Pro:wght@400..600&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=block"
          rel="stylesheet"
        />
      </head>
      <body className="bg-light-background text-light-on-background font-body antialiased">
        <LemariKitaProvider>
          <AppShell>{children}</AppShell>
        </LemariKitaProvider>
      </body>
    </html>
  );
}
