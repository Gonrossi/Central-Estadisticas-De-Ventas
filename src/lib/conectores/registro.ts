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
  descripcion: string;
  scopes: string[];
  datosExtraidos: string[];
  cadenciaRecomendada: string;
}

/** Catálogo de plataformas soportadas (implementadas o planificadas). */
export const PLATAFORMAS: InfoPlataforma[] = [
  {
    plataforma: "mercadolibre",
    nombre: "Mercado Libre",
    tipos: ["ventas"],
    fase: 1,
    color: "#FFE600",
    requisito: "App en Mercado Libre Developers por país",
    descripcion: "Órdenes pagadas, cancelaciones, comisiones por venta, costos de envío y stock por SKU.",
    scopes: ["read", "offline_access"],
    datosExtraidos: ["Órdenes y facturación bruta/neta", "Comisiones y cargos ML", "Stock y publicaciones por SKU"],
    cadenciaRecomendada: "Webhooks + cada 15 min",
  },
  {
    plataforma: "meta",
    nombre: "Meta Ads",
    tipos: ["publicidad"],
    fase: 1,
    color: "#0866FF",
    requisito: "App Review (ads_read) + verificación del negocio",
    descripcion: "Inversión diaria, impresiones, clics, CPC y valor de conversión reportado por campaña.",
    scopes: ["ads_read", "read_insights", "business_management"],
    datosExtraidos: ["Inversión diaria por campaña", "Clics, impresiones y CTR", "Conversiones y ROAS atribuido"],
    cadenciaRecomendada: "Cada 1 hora (ventana 7D)",
  },
  {
    plataforma: "ga4",
    nombre: "Google Analytics 4",
    tipos: ["trafico"],
    fase: 1,
    color: "#F9AB00",
    requisito: "Verificación OAuth de Google",
    descripcion: "Sesiones, usuarios únicos, embudo e-commerce y atribución por fuente / medio UTM.",
    scopes: ["https://www.googleapis.com/auth/analytics.readonly"],
    datosExtraidos: ["Sesiones y usuarios activos", "Fuente / medio y campañas UTM", "Eventos de checkout y compra"],
    cadenciaRecomendada: "Cada 1 hora",
  },
  {
    plataforma: "google_ads",
    nombre: "Google Ads",
    tipos: ["publicidad"],
    fase: 2,
    color: "#34A853",
    requisito: "Developer token con acceso Basic",
    descripcion: "Campañas Search, Shopping y Performance Max con costo diario y valor de conversión.",
    scopes: ["https://www.googleapis.com/auth/adwords"],
    datosExtraidos: ["Costo diario por campaña", "Clics, CPC y conversiones", "ROAS Search & PMax"],
    cadenciaRecomendada: "Cada 1 hora",
  },
  {
    plataforma: "tiendanube",
    nombre: "Tiendanube",
    tipos: ["ventas"],
    fase: 2,
    color: "#2C3357",
    requisito: "Registro como partner de Tiendanube",
    descripcion: "Pedidos de tienda propia, descuentos, medios de pago, costos de envío y catálogo SKU.",
    scopes: ["read_orders", "read_products", "read_customers"],
    datosExtraidos: ["Pedidos pagados y cancelados", "Cupones y costo de pasarela", "Catálogo e inventario SKU"],
    cadenciaRecomendada: "Webhooks + cada 15 min",
  },
  {
    plataforma: "shopify",
    nombre: "Shopify",
    tipos: ["ventas"],
    fase: 2,
    color: "#95BF47",
    requisito: "Revisión de datos protegidos de clientes",
    descripcion: "Órdenes direct-to-consumer, reembolsos, márgenes por variante y estado de stock.",
    scopes: ["read_orders", "read_products", "read_analytics"],
    datosExtraidos: ["Ventas brutas, netas y reembolsos", "Variantes y costos unitarios", "Stock por depósito"],
    cadenciaRecomendada: "Webhooks + cada 15 min",
  },
  {
    plataforma: "tiktok",
    nombre: "TikTok Ads",
    tipos: ["publicidad"],
    fase: 3,
    color: "#FE2C55",
    requisito: "Aprobación de app en TikTok for Developers",
    descripcion: "Gasto de Spark Ads y campañas de catálogo, CTR, reproducciones y compras atribuidas.",
    scopes: ["ad.read", "report.read"],
    datosExtraidos: ["Inversión diaria TikTok Ads", "Clics y costo por adquisición", "Valor de compras reportado"],
    cadenciaRecomendada: "Cada 6 horas",
  },
  {
    plataforma: "mercado_ads",
    nombre: "Mercado Ads",
    tipos: ["publicidad"],
    fase: 3,
    color: "#3483FA",
    requisito: "Acceso a la API de Product Ads (verificar por país)",
    descripcion: "Product Ads dentro de Mercado Libre: ACOS real, inversión por publicación y ventas asistidas.",
    scopes: ["read", "offline_access"],
    datosExtraidos: ["Inversión en Product Ads", "ACOS / ROAS intra-ML", "Ventas directas y asistidas"],
    cadenciaRecomendada: "Cada 6 horas",
  },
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
