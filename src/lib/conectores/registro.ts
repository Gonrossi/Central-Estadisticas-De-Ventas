import { ga4 } from "./ga4";
import { mercadolibre } from "./mercadolibre";
import { meta } from "./meta";
import { shopify } from "./shopify";
import { tiendanube } from "./tiendanube";
import type { Conector, Plataforma, TipoDato } from "./tipos";

export type CategoriaPlataforma =
  | "marketplaces"
  | "tiendas"
  | "publicidad"
  | "pagos"
  | "trafico_crm"
  | "api";

export interface InfoPlataforma {
  plataforma: Plataforma;
  nombre: string;
  categoria: CategoriaPlataforma;
  metodoAuth: "OAuth 2.0" | "API Key" | "Webhook / API";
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

export const ETIQUETA_CATEGORIA: Record<CategoriaPlataforma, string> = {
  marketplaces: "Marketplaces",
  tiendas: "Tiendas e-commerce",
  publicidad: "Publicidad",
  pagos: "Pagos y finanzas",
  trafico_crm: "Tráfico y retención",
  api: "Webhook / ERP",
};

/** Catálogo completo de 16 plataformas soportadas para LATAM y e-commerce global. */
export const PLATAFORMAS: InfoPlataforma[] = [
  // Marketplaces
  {
    plataforma: "mercadolibre",
    nombre: "Mercado Libre",
    categoria: "marketplaces",
    metodoAuth: "OAuth 2.0",
    tipos: ["ventas"],
    fase: 1,
    color: "#FFE600",
    requisito: "App en Mercado Libre Developers por país (MLA–MPE)",
    descripcion: "Órdenes pagadas, cancelaciones, comisiones, costos de envío Full/Flex y stock por SKU.",
    scopes: ["read", "offline_access"],
    datosExtraidos: ["Órdenes y facturación bruta/neta", "Comisiones y costos de envío ML", "Stock y publicaciones por SKU"],
    cadenciaRecomendada: "Webhooks + cada 15 min",
  },
  {
    plataforma: "amazon",
    nombre: "Amazon LATAM (MX / BR)",
    categoria: "marketplaces",
    metodoAuth: "OAuth 2.0",
    tipos: ["ventas"],
    fase: 3,
    color: "#FF9900",
    requisito: "SP-API Selling Partner App aprobada en Amazon Seller Central",
    descripcion: "Ventas FBA y FBM en Amazon México y Brasil, fees de logística y stock por ASIN/SKU.",
    scopes: ["sellingpartnerapi::orders", "sellingpartnerapi::inventory"],
    datosExtraidos: ["Órdenes FBA / FBM", "Tarifas de referido y FBA", "Inventario por ASIN / SKU"],
    cadenciaRecomendada: "Cada 30 min",
  },
  // Tiendas e-commerce
  {
    plataforma: "tiendanube",
    nombre: "Tiendanube / Nuvemshop",
    categoria: "tiendas",
    metodoAuth: "OAuth 2.0",
    tipos: ["ventas"],
    fase: 1,
    color: "#2C3357",
    requisito: "App partner en Tiendanube Developers (conector OAuth listo)",
    descripcion: "Pedidos de tienda propia, cupones, medios de pago, costos de envío y catálogo SKU.",
    scopes: ["read_orders", "read_products", "read_customers"],
    datosExtraidos: ["Pedidos pagados y cancelados", "Cupones y costos de envío", "Catálogo, clientes y stock SKU"],
    cadenciaRecomendada: "Webhooks + cada 15 min",
  },
  {
    plataforma: "shopify",
    nombre: "Shopify",
    categoria: "tiendas",
    metodoAuth: "OAuth 2.0",
    tipos: ["ventas"],
    fase: 1,
    color: "#95BF47",
    requisito: "App en Shopify Partners (conector OAuth listo)",
    descripcion: "Órdenes direct-to-consumer, reembolsos, cohortes de clientes, márgenes y stock.",
    scopes: ["read_orders", "read_products", "read_analytics"],
    datosExtraidos: ["Ventas brutas, netas y reembolsos", "Clientes recurrentes y LTV", "Variantes y costos unitarios"],
    cadenciaRecomendada: "Webhooks + cada 15 min",
  },
  {
    plataforma: "vtex",
    nombre: "VTEX",
    categoria: "tiendas",
    metodoAuth: "API Key",
    tipos: ["ventas"],
    fase: 2,
    color: "#F71963",
    requisito: "X-VTEX-API-AppKey y AppToken con rol de solo lectura OMS",
    descripcion: "Comercio enterprise omnicanal LATAM: OMS, sellers marketplace, promociones y stock por depósito.",
    scopes: ["oms.orders.read", "catalog.sku.read", "logistics.inventory.read"],
    datosExtraidos: ["Órdenes OMS multi-seller", "Promociones y medios de pago", "Inventario por warehouse"],
    cadenciaRecomendada: "Cada 15 min",
  },
  {
    plataforma: "woocommerce",
    nombre: "WooCommerce",
    categoria: "tiendas",
    metodoAuth: "API Key",
    tipos: ["ventas"],
    fase: 2,
    color: "#7F54B3",
    requisito: "REST API Consumer Key / Secret con permiso solo lectura",
    descripcion: "Pedidos WordPress/WooCommerce, cupones, variantes SKU y clientes recurrentes.",
    scopes: ["wc.orders.read", "wc.products.read", "wc.customers.read"],
    datosExtraidos: ["Órdenes y reembolsos", "Productos y stock SKU", "Historial de recompra por cliente"],
    cadenciaRecomendada: "Cada 30 min",
  },
  // Publicidad
  {
    plataforma: "meta",
    nombre: "Meta Ads",
    categoria: "publicidad",
    metodoAuth: "OAuth 2.0",
    tipos: ["publicidad"],
    fase: 1,
    color: "#0866FF",
    requisito: "App Review (ads_read) + verificación del negocio",
    descripcion: "Inversión diaria, impresiones, clics, CPC y valor de conversión por campaña y anuncio.",
    scopes: ["ads_read", "read_insights", "business_management"],
    datosExtraidos: ["Inversión diaria por campaña", "Clics, impresiones y CTR", "Conversiones y ROAS atribuido"],
    cadenciaRecomendada: "Cada 1 hora (ventana 7D)",
  },
  {
    plataforma: "google_ads",
    nombre: "Google Ads",
    categoria: "publicidad",
    metodoAuth: "OAuth 2.0",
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
    plataforma: "tiktok",
    nombre: "TikTok Ads",
    categoria: "publicidad",
    metodoAuth: "OAuth 2.0",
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
    categoria: "publicidad",
    metodoAuth: "OAuth 2.0",
    tipos: ["publicidad"],
    fase: 3,
    color: "#3483FA",
    requisito: "Acceso a la API de Product Ads (verificar por país)",
    descripcion: "Product Ads dentro de Mercado Libre: ACOS real, inversión por publicación y ventas asistidas.",
    scopes: ["read", "offline_access"],
    datosExtraidos: ["Inversión en Product Ads", "ACOS / ROAS intra-ML", "Ventas directas y asistidas"],
    cadenciaRecomendada: "Cada 6 horas",
  },
  // Pagos y finanzas
  {
    plataforma: "mercadopago",
    nombre: "Mercado Pago",
    categoria: "pagos",
    metodoAuth: "OAuth 2.0",
    tipos: ["pagos"],
    fase: 2,
    color: "#00B1EA",
    requisito: "App en Mercado Pago Developers (permisos de lectura de cobros)",
    descripcion: "Cobros acreditados, comisiones exactas de cuotas sin interés, contracargos y liquidaciones.",
    scopes: ["read", "offline_access"],
    datosExtraidos: ["Cobros netos acreditados", "Costo financiero de cuotas", "Reembolsos y contracargos"],
    cadenciaRecomendada: "Webhooks + cada 30 min",
  },
  {
    plataforma: "stripe",
    nombre: "Stripe",
    categoria: "pagos",
    metodoAuth: "API Key",
    tipos: ["pagos"],
    fase: 2,
    color: "#635BFF",
    requisito: "Restricted API Key con permisos solo lectura en Charges y Balance",
    descripcion: "Pagos internacionales en USD, suscripciones recurrentes, fees de tarjeta y net revenue.",
    scopes: ["charges:read", "balance_transactions:read", "subscriptions:read"],
    datosExtraidos: ["Ingresos netos en USD", "MRR y renovaciones", "Comisiones y disputas"],
    cadenciaRecomendada: "Webhooks + cada 1 hora",
  },
  // Tráfico y retención
  {
    plataforma: "ga4",
    nombre: "Google Analytics 4",
    categoria: "trafico_crm",
    metodoAuth: "OAuth 2.0",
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
    plataforma: "gsc",
    nombre: "Google Search Console",
    categoria: "trafico_crm",
    metodoAuth: "OAuth 2.0",
    tipos: ["trafico"],
    fase: 2,
    color: "#4285F4",
    requisito: "Permiso webmasters.readonly en cuenta de Google",
    descripcion: "Tráfico orgánico no pago, consultas de búsqueda ganadoras, CTR y posición SEO promedio.",
    scopes: ["https://www.googleapis.com/auth/webmasters.readonly"],
    datosExtraidos: ["Clics e impresiones orgánicas", "Consultas de marca vs. genéricas", "CTR y posición por URL"],
    cadenciaRecomendada: "Diario (06:00)",
  },
  {
    plataforma: "klaviyo",
    nombre: "Klaviyo (Email & CRM)",
    categoria: "trafico_crm",
    metodoAuth: "API Key",
    tipos: ["retencion"],
    fase: 2,
    color: "#1F2937",
    requisito: "Private API Key con scopes solo lectura de campañas y flows",
    descripcion: "Ingresos atribuidos a flows de carrito abandonado, campañas de email/SMS y tasa de recompra.",
    scopes: ["campaigns:read", "flows:read", "metrics:read"],
    datosExtraidos: ["Ingresos por email y flows", "Tasa de apertura y clic", "Retención y recompra de base"],
    cadenciaRecomendada: "Cada 6 horas",
  },
  // Webhook / API ERP
  {
    plataforma: "webhook_api",
    nombre: "Webhook / API ERP propio",
    categoria: "api",
    metodoAuth: "Webhook / API",
    tipos: ["personalizado"],
    fase: 2,
    color: "#5B21B6",
    requisito: "Sin aprobación externa: enviá JSON firmado desde Tango, Contabilium, Zapier o Make",
    descripcion: "Ingestá ventas de locales físicos, mayoristas, ERP LATAM o automatizaciones n8n/Make.",
    scopes: ["webhook:ingest", "hmac-sha256"],
    datosExtraidos: ["Ventas de mostrador / mayorista", "Costos reales de reposición ERP", "Eventos personalizados JSON"],
    cadenciaRecomendada: "Tiempo real (Webhook)",
  },
];

const IMPLEMENTADOS: Partial<Record<Plataforma, Conector>> = {
  mercadolibre,
  meta,
  ga4,
  tiendanube,
  shopify,
};

export const PLATAFORMAS_OAUTH_LISTAS = new Set<Plataforma>(
  Object.keys(IMPLEMENTADOS) as Plataforma[],
);

export function obtenerConector(p: Plataforma): Conector {
  const c = IMPLEMENTADOS[p];
  if (!c) throw new Error(`El conector "${p}" todavía no está implementado`);
  return c;
}

export function infoPlataforma(p: Plataforma): InfoPlataforma {
  return PLATAFORMAS.find((x) => x.plataforma === p)!;
}
