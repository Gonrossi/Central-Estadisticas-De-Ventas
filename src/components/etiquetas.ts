import type { CanalAds, CanalVenta } from "@/lib/demo/datos";

export const NOMBRE_CANAL: Record<CanalVenta, string> = {
  mercadolibre: "Mercado Libre",
  tiendanube: "Tiendanube",
  shopify: "Shopify",
};

export const COLOR_CANAL: Record<CanalVenta, string> = {
  mercadolibre: "#f5b800",
  tiendanube: "#2563eb",
  shopify: "#10b981",
};

export const BADGE_CANAL: Record<CanalVenta, string> = {
  mercadolibre: "bg-amber-50 text-amber-800 ring-amber-200/70",
  tiendanube: "bg-blue-50 text-blue-700 ring-blue-200/70",
  shopify: "bg-emerald-50 text-emerald-700 ring-emerald-200/70",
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

export const BADGE_ADS: Record<CanalAds, string> = {
  meta: "bg-blue-50 text-blue-700 ring-blue-200/70",
  google_ads: "bg-emerald-50 text-emerald-700 ring-emerald-200/70",
  tiktok: "bg-rose-50 text-rose-700 ring-rose-200/70",
};
