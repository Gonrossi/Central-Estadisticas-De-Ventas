import type { CanalAds, CanalVenta } from "@/lib/demo/datos";

export const NOMBRE_CANAL: Record<CanalVenta, string> = {
  mercadolibre: "Mercado Libre",
  tiendanube: "Tiendanube",
  shopify: "Shopify",
};

export const COLOR_CANAL: Record<CanalVenta, string> = {
  mercadolibre: "#eab308",
  tiendanube: "#2563eb",
  shopify: "#16a34a",
};

export const NOMBRE_ADS: Record<CanalAds, string> = {
  meta: "Meta Ads",
  google_ads: "Google Ads",
  tiktok: "TikTok Ads",
};

export const COLOR_ADS: Record<CanalAds, string> = {
  meta: "#2563eb",
  google_ads: "#10b981",
  tiktok: "#f43f5e",
};
