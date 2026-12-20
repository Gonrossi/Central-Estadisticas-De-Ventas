import { ga4 } from "./ga4";
import { mercadolibre } from "./mercadolibre";
import { meta } from "./meta";
import type { Conector, Plataforma, TipoDato } from "./tipos";

export interface InfoPlataforma {
  plataforma: Plataforma;
  nombre: string;
  tipos: TipoDato[];
  fase: 1 | 2 | 3;
  color: string;
  /** Requisito externo que puede demorar el lanzamiento. */
  requisito: string;
}

/** Catálogo de plataformas soportadas (implementadas o planificadas). */
export const PLATAFORMAS: InfoPlataforma[] = [
  { plataforma: "mercadolibre", nombre: "Mercado Libre", tipos: ["ventas"], fase: 1, color: "#FFE600", requisito: "App en Mercado Libre Developers por país" },
  { plataforma: "meta", nombre: "Meta Ads", tipos: ["publicidad"], fase: 1, color: "#0866FF", requisito: "App Review (ads_read) + verificación del negocio" },
  { plataforma: "ga4", nombre: "Google Analytics 4", tipos: ["trafico"], fase: 1, color: "#F9AB00", requisito: "Verificación OAuth de Google" },
  { plataforma: "google_ads", nombre: "Google Ads", tipos: ["publicidad"], fase: 2, color: "#34A853", requisito: "Developer token con acceso Basic" },
  { plataforma: "tiendanube", nombre: "Tiendanube", tipos: ["ventas"], fase: 2, color: "#2C3357", requisito: "Registro como partner de Tiendanube" },
  { plataforma: "shopify", nombre: "Shopify", tipos: ["ventas"], fase: 2, color: "#95BF47", requisito: "Revisión de datos protegidos de clientes" },
  { plataforma: "tiktok", nombre: "TikTok Ads", tipos: ["publicidad"], fase: 3, color: "#FE2C55", requisito: "Aprobación de app en TikTok for Developers" },
  { plataforma: "mercado_ads", nombre: "Mercado Ads", tipos: ["publicidad"], fase: 3, color: "#3483FA", requisito: "Acceso a la API de Product Ads (verificar por país)" },
];

const IMPLEMENTADOS: Partial<Record<Plataforma, Conector>> = {
  mercadolibre,
  meta,
  ga4,
};

export function obtenerConector(p: Plataforma): Conector {
  const c = IMPLEMENTADOS[p];
  if (!c) throw new Error(`El conector "${p}" todavía no está implementado`);
  return c;
}

export function infoPlataforma(p: Plataforma): InfoPlataforma {
  return PLATAFORMAS.find((x) => x.plataforma === p)!;
}
