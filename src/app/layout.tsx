import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ProveedorPanel } from "@/components/contexto-panel";
import { Shell } from "@/components/shell";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Unifique — Analítica unificada de ventas y publicidad",
  description:
    "Plataforma SaaS para Latinoamérica que centraliza Mercado Libre, Meta Ads, Google Analytics 4, Google Ads, Tiendanube, Shopify y TikTok Ads.",
  icons: {
    icon: "/brand/unifique-isotipo.svg",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <ProveedorPanel>
          <Shell>{children}</Shell>
        </ProveedorPanel>
      </body>
    </html>
  );
}
