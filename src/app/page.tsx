import type { Metadata } from "next";
import { WebInicio } from "@/components/web-inicio";

export const metadata: Metadata = {
  title: "Unifique — Analítica unificada de ventas y publicidad para LATAM",
  description:
    "Centralizá Mercado Libre, Meta Ads, Google Analytics 4, Google Ads, Tiendanube, Shopify y TikTok Ads con MER real, conversión ARS/USD y reportes PDF con el logo de tu empresa.",
};

export default function PaginaInicioRaiz() {
  return <WebInicio />;
}
