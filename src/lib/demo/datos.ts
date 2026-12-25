/**
 * Datos de DEMOSTRACIÓN deterministas (no reales) para diseñar el panel
 * antes de conectar las APIs. Se reemplazarán por consultas a la base.
 */

import type { Plataforma } from "@/lib/conectores/tipos";

export type CanalVenta = "mercadolibre" | "tiendanube" | "shopify";
export type CanalAds = "meta" | "google_ads" | "tiktok";

export const CANALES_VENTA: CanalVenta[] = ["mercadolibre", "tiendanube", "shopify"];
export const CANALES_ADS: CanalAds[] = ["meta", "google_ads", "tiktok"];

export interface VentaDia {
  ordenes: number;
  bruto: number;
  neto: number;
}

export interface AdsDia {
  gasto: number;
  impresiones: number;
  clics: number;
  conversiones: number;
  valor: number;
}

export interface DiaDemo {
  fecha: string; // YYYY-MM-DD
  /** ARS por 1 USD. */
  cambio: number;
  ventas: Record<CanalVenta, VentaDia>;
  ads: Record<CanalAds, AdsDia>;
  sesiones: number;
  usuarios: number;
  conversionesWeb: number;
}

export interface ProductoDemo {
  sku: string;
  titulo: string;
  unidades: Record<CanalVenta, number>;
  precio: number;
  costo: number;
  stock: number;
  tendencia: number; // variación % vs período anterior
}

export interface CampanaDemo {
  plataforma: CanalAds;
  nombre: string;
  gasto: number;
  clics: number;
  conversiones: number;
  valor: number;
}

export interface FuenteTraficoDemo {
  fuente: string;
  sesiones: number;
  conversiones: number;
}

/** Último día con datos (fijo para que el demo sea reproducible). */
export const FECHA_FIN = "2026-12-19";
const DIAS = 180;

function generador(semilla: number) {
  let a = semilla;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function sumarDias(iso: string, n: number): string {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

const TICKET: Record<CanalVenta, number> = { mercadolibre: 38000, tiendanube: 52000, shopify: 61000 };
const ORDENES_BASE: Record<CanalVenta, number> = { mercadolibre: 42, tiendanube: 14, shopify: 6 };
const COMISION: Record<CanalVenta, number> = { mercadolibre: 0.16, tiendanube: 0.04, shopify: 0.05 };
const GASTO_BASE: Record<CanalAds, number> = { meta: 210000, google_ads: 130000, tiktok: 45000 };
const ROAS_BASE: Record<CanalAds, number> = { meta: 3.4, google_ads: 4.1, tiktok: 1.9 };
const CPC: Record<CanalAds, number> = { meta: 180, google_ads: 260, tiktok: 95 };

function generarDias(): DiaDemo[] {
  const r = generador(20261219);
  const inicio = sumarDias(FECHA_FIN, -(DIAS - 1));
  const dias: DiaDemo[] = [];

  for (let i = 0; i < DIAS; i++) {
    const fecha = sumarDias(inicio, i);
    const d = new Date(`${fecha}T12:00:00Z`);
    const dow = d.getUTCDay();
    const finde = dow === 0 || dow === 6 ? 0.82 : 1;
    const crecimiento = 1 + i / DIAS * 0.35;
    // Picos comerciales: Hot Sale (mayo), CyberMonday (noviembre), fiestas (diciembre).
    const mes = d.getUTCMonth();
    const diaMes = d.getUTCDate();
    const pico =
      (mes === 10 && diaMes >= 3 && diaMes <= 5 ? 2.3 : 1) *
      (mes === 11 && diaMes >= 10 ? 1.4 : 1);
    const cambio = 1290 + i * 0.9 + r() * 6;

    const ventas = {} as Record<CanalVenta, VentaDia>;
    for (const c of CANALES_VENTA) {
      const ordenes = Math.round(ORDENES_BASE[c] * finde * crecimiento * pico * (0.8 + r() * 0.4));
      const bruto = Math.round(ordenes * TICKET[c] * (0.9 + r() * 0.2) * (1 + i * 0.0012));
      ventas[c] = { ordenes, bruto, neto: Math.round(bruto * (1 - COMISION[c])) };
    }

    const ads = {} as Record<CanalAds, AdsDia>;
    for (const c of CANALES_ADS) {
      const gasto = Math.round(GASTO_BASE[c] * crecimiento * Math.sqrt(pico) * (0.85 + r() * 0.3));
      const clics = Math.round(gasto / (CPC[c] * (0.85 + r() * 0.3)));
      const valor = Math.round(gasto * ROAS_BASE[c] * (0.75 + r() * 0.5));
      ads[c] = {
        gasto,
        impresiones: Math.round(clics * (55 + r() * 40)),
        clics,
        conversiones: Math.round(valor / 55000),
        valor,
      };
    }

    const sesiones = Math.round(2400 * finde * crecimiento * Math.sqrt(pico) * (0.85 + r() * 0.3));
    dias.push({
      fecha,
      cambio,
      ventas,
      ads,
      sesiones,
      usuarios: Math.round(sesiones * 0.78),
      conversionesWeb: ventas.tiendanube.ordenes + ventas.shopify.ordenes,
    });
  }
  return dias;
}

export const DIAS_DEMO: DiaDemo[] = generarDias();

export const PRODUCTOS_DEMO: ProductoDemo[] = [
  { sku: "ZAP-RUN-42", titulo: "Zapatillas running Pro", unidades: { mercadolibre: 412, tiendanube: 133, shopify: 41 }, precio: 89000, costo: 41000, stock: 58, tendencia: 18 },
  { sku: "MOC-URB-01", titulo: "Mochila urbana 25 L", unidades: { mercadolibre: 538, tiendanube: 96, shopify: 22 }, precio: 46000, costo: 19500, stock: 12, tendencia: 9 },
  { sku: "BOT-TER-750", titulo: "Botella térmica 750 ml", unidades: { mercadolibre: 961, tiendanube: 155, shopify: 37 }, precio: 21000, costo: 7800, stock: 240, tendencia: 31 },
  { sku: "CAMP-WIND-M", titulo: "Campera rompevientos", unidades: { mercadolibre: 211, tiendanube: 88, shopify: 39 }, precio: 112000, costo: 52000, stock: 4, tendencia: -6 },
  { sku: "REL-SMART-2", titulo: "Reloj deportivo GPS", unidades: { mercadolibre: 147, tiendanube: 61, shopify: 33 }, precio: 239000, costo: 151000, stock: 19, tendencia: -14 },
  { sku: "MED-COMP-3P", titulo: "Medias de compresión x3", unidades: { mercadolibre: 1204, tiendanube: 212, shopify: 18 }, precio: 14500, costo: 4300, stock: 510, tendencia: 4 },
  { sku: "GOR-TRAIL", titulo: "Gorra trail ultraliviana", unidades: { mercadolibre: 388, tiendanube: 41, shopify: 12 }, precio: 18900, costo: 6100, stock: 77, tendencia: -2 },
];

export const CAMPANAS_DEMO: CampanaDemo[] = [
  { plataforma: "meta", nombre: "Remarketing catálogo", gasto: 4100000, clics: 21800, conversiones: 412, valor: 19800000 },
  { plataforma: "meta", nombre: "Prospección — intereses running", gasto: 6900000, clics: 41200, conversiones: 298, valor: 16100000 },
  { plataforma: "meta", nombre: "Reels — lanzamiento zapatillas", gasto: 3200000, clics: 19500, conversiones: 101, valor: 7400000 },
  { plataforma: "google_ads", nombre: "Search — marca", gasto: 1800000, clics: 9800, conversiones: 288, valor: 14900000 },
  { plataforma: "google_ads", nombre: "Performance Max — tienda", gasto: 5600000, clics: 20100, conversiones: 341, valor: 18300000 },
  { plataforma: "google_ads", nombre: "Search — genéricas", gasto: 2900000, clics: 10300, conversiones: 96, valor: 5600000 },
  { plataforma: "tiktok", nombre: "Spark Ads — creadores", gasto: 2100000, clics: 23100, conversiones: 61, valor: 4200000 },
  { plataforma: "tiktok", nombre: "Video shopping — botella", gasto: 1400000, clics: 15400, conversiones: 29, valor: 2100000 },
];

export const FUENTES_TRAFICO_DEMO: FuenteTraficoDemo[] = [
  { fuente: "google / organic", sesiones: 98200, conversiones: 812 },
  { fuente: "facebook / paid", sesiones: 71400, conversiones: 655 },
  { fuente: "google / cpc", sesiones: 54300, conversiones: 701 },
  { fuente: "(direct) / (none)", sesiones: 41100, conversiones: 498 },
  { fuente: "instagram / social", sesiones: 33800, conversiones: 187 },
  { fuente: "tiktok / paid", sesiones: 21900, conversiones: 74 },
  { fuente: "email / newsletter", sesiones: 9600, conversiones: 233 },
];

export interface ConexionDemo {
  plataforma: Plataforma;
  estado: "activa" | "reconectar" | "no_conectada";
  cuenta?: string;
  sitio?: string;
  ultimoSync?: string;
  nota?: string;
  frecuencia?: "15m" | "1h" | "6h" | "24h";
  ventanaDias?: 30 | 90 | 180;
  registrosSync?: number;
}

export interface SyncLogDemo {
  id: string;
  plataforma: ConexionDemo["plataforma"];
  fecha: string;
  tipo: "incremental" | "backfill" | "webhook";
  estado: "ok" | "error";
  registros: number;
  duracionMs: number;
  detalle: string;
}

export type FondoLogoMarca = "claro" | "oscuro" | "transparente";

export interface MarcaDemo {
  id: string;
  nombre: string;
  rubro: string;
  pais: string;
  sitioML: string;
  logoUrl?: string;
  logoFondo?: FondoLogoMarca;
  esPersonalizada?: boolean;
  dias: DiaDemo[];
  productos: ProductoDemo[];
  campanas: CampanaDemo[];
  fuentesTrafico: FuenteTraficoDemo[];
  conexiones: ConexionDemo[];
}

function escalarDias(base: DiaDemo[], factorML: number, factorWeb: number, factorAds: number): DiaDemo[] {
  return base.map((d) => ({
    ...d,
    ventas: {
      mercadolibre: {
        ordenes: Math.max(1, Math.round(d.ventas.mercadolibre.ordenes * factorML)),
        bruto: Math.round(d.ventas.mercadolibre.bruto * factorML * 0.92),
        neto: Math.round(d.ventas.mercadolibre.neto * factorML * 0.92),
      },
      tiendanube: {
        ordenes: Math.max(1, Math.round(d.ventas.tiendanube.ordenes * factorWeb)),
        bruto: Math.round(d.ventas.tiendanube.bruto * factorWeb * 1.08),
        neto: Math.round(d.ventas.tiendanube.neto * factorWeb * 1.08),
      },
      shopify: {
        ordenes: Math.max(1, Math.round(d.ventas.shopify.ordenes * factorWeb * 0.65)),
        bruto: Math.round(d.ventas.shopify.bruto * factorWeb * 0.7),
        neto: Math.round(d.ventas.shopify.neto * factorWeb * 0.7),
      },
    },
    ads: {
      meta: {
        gasto: Math.round(d.ads.meta.gasto * factorAds * 1.1),
        impresiones: Math.round(d.ads.meta.impresiones * factorAds * 1.05),
        clics: Math.round(d.ads.meta.clics * factorAds * 1.08),
        conversiones: Math.round(d.ads.meta.conversiones * factorAds * 1.15),
        valor: Math.round(d.ads.meta.valor * factorAds * 1.18),
      },
      google_ads: {
        gasto: Math.round(d.ads.google_ads.gasto * factorAds * 0.7),
        impresiones: Math.round(d.ads.google_ads.impresiones * factorAds * 0.7),
        clics: Math.round(d.ads.google_ads.clics * factorAds * 0.72),
        conversiones: Math.round(d.ads.google_ads.conversiones * factorAds * 0.75),
        valor: Math.round(d.ads.google_ads.valor * factorAds * 0.78),
      },
      tiktok: {
        gasto: Math.round(d.ads.tiktok.gasto * factorAds * 0.5),
        impresiones: Math.round(d.ads.tiktok.impresiones * factorAds * 0.55),
        clics: Math.round(d.ads.tiktok.clics * factorAds * 0.52),
        conversiones: Math.round(d.ads.tiktok.conversiones * factorAds * 0.5),
        valor: Math.round(d.ads.tiktok.valor * factorAds * 0.52),
      },
    },
    sesiones: Math.round(d.sesiones * factorWeb * 0.9),
    usuarios: Math.round(d.usuarios * factorWeb * 0.9),
    conversionesWeb:
      Math.max(1, Math.round(d.ventas.tiendanube.ordenes * factorWeb)) +
      Math.max(1, Math.round(d.ventas.shopify.ordenes * factorWeb * 0.65)),
  }));
}

export const MARCAS_DEMO: MarcaDemo[] = [
  {
    id: "norte-deportivo",
    nombre: "Norte Deportivo",
    rubro: "Indumentaria y aire libre",
    pais: "Argentina",
    sitioML: "MLA",
    dias: DIAS_DEMO,
    productos: PRODUCTOS_DEMO,
    campanas: CAMPANAS_DEMO,
    fuentesTrafico: FUENTES_TRAFICO_DEMO,
    conexiones: [
      { plataforma: "mercadolibre", estado: "activa", cuenta: "NORTEDEPORTIVO_OFICIAL", sitio: "MLA", ultimoSync: "Hace 12 min" },
      { plataforma: "meta", estado: "activa", cuenta: "Ad Account · Norte AR", ultimoSync: "Hace 18 min" },
      { plataforma: "ga4", estado: "activa", cuenta: "nortedeportivo.com.ar (GA4)", ultimoSync: "Hace 25 min" },
      { plataforma: "google_ads", estado: "activa", cuenta: "MCC · Norte Deportivo", ultimoSync: "Hace 30 min" },
      { plataforma: "tiendanube", estado: "activa", cuenta: "nortedeportivo.mitiendanube.com", ultimoSync: "Hace 12 min" },
      { plataforma: "shopify", estado: "activa", cuenta: "norte-latam.myshopify.com", ultimoSync: "Hace 42 min" },
      { plataforma: "mercadopago", estado: "activa", cuenta: "Mercado Pago · Norte AR", ultimoSync: "Hace 14 min" },
      { plataforma: "tiktok", estado: "reconectar", cuenta: "TikTok · Norte AR", ultimoSync: "Hace 2 días", nota: "Token vencido — requiere nueva autorización" },
      { plataforma: "mercado_ads", estado: "no_conectada", nota: "Disponible en Fase 3" },
    ],
  },
  {
    id: "casa-botanica",
    nombre: "Casa Botánica",
    rubro: "Hogar y decoración",
    pais: "Argentina",
    sitioML: "MLA",
    dias: escalarDias(DIAS_DEMO, 0.45, 1.18, 0.72),
    productos: [
      { sku: "MAC-CER-24", titulo: "Maceta cerámica artesanal 24 cm", unidades: { mercadolibre: 295, tiendanube: 380, shopify: 62 }, precio: 34500, costo: 13200, stock: 31, tendencia: 24 },
      { sku: "LAM-LINO-B", titulo: "Lámpara de mesa lino beige", unidades: { mercadolibre: 148, tiendanube: 214, shopify: 49 }, precio: 78000, costo: 34000, stock: 9, tendencia: 15 },
      { sku: "MAN-ALG-XL", titulo: "Manta waffle algodón natural", unidades: { mercadolibre: 204, tiendanube: 290, shopify: 38 }, precio: 56000, costo: 22500, stock: 64, tendencia: 7 },
      { sku: "DIF-EUC-250", titulo: "Difusor aromático eucalipto 250 ml", unidades: { mercadolibre: 410, tiendanube: 512, shopify: 71 }, precio: 19500, costo: 6200, stock: 145, tendencia: 19 },
      { sku: "BAN-ROB-40", titulo: "Bandeja de roble macizo", unidades: { mercadolibre: 89, tiendanube: 112, shopify: 19 }, precio: 64000, costo: 29000, stock: 6, tendencia: -8 },
    ],
    campanas: [
      { plataforma: "meta", nombre: "Catálogo dinámico — deco hogar", gasto: 4600000, clics: 27400, conversiones: 438, valor: 22900000 },
      { plataforma: "meta", nombre: "Carrusel — renovación living", gasto: 3100000, clics: 18900, conversiones: 184, valor: 10200000 },
      { plataforma: "google_ads", nombre: "Shopping — iluminación y macetas", gasto: 2450000, clics: 11200, conversiones: 196, valor: 11400000 },
      { plataforma: "google_ads", nombre: "Search — Casa Botánica", gasto: 920000, clics: 5600, conversiones: 152, valor: 8300000 },
      { plataforma: "tiktok", nombre: "UGC — armado de rincón verde", gasto: 980000, clics: 11400, conversiones: 34, valor: 2350000 },
    ],
    fuentesTrafico: [
      { fuente: "instagram / social", sesiones: 64200, conversiones: 612 },
      { fuente: "facebook / paid", sesiones: 58900, conversiones: 594 },
      { fuente: "google / organic", sesiones: 49800, conversiones: 441 },
      { fuente: "google / cpc", sesiones: 29400, conversiones: 338 },
      { fuente: "(direct) / (none)", sesiones: 26300, conversiones: 311 },
      { fuente: "email / newsletter", sesiones: 14100, conversiones: 289 },
    ],
    conexiones: [
      { plataforma: "mercadolibre", estado: "activa", cuenta: "CASABOTANICA_AR", sitio: "MLA", ultimoSync: "Hace 9 min" },
      { plataforma: "meta", estado: "activa", cuenta: "Ad Account · Casa Botánica", ultimoSync: "Hace 14 min" },
      { plataforma: "ga4", estado: "activa", cuenta: "casabotanica.com.ar (GA4)", ultimoSync: "Hace 21 min" },
      { plataforma: "google_ads", estado: "activa", cuenta: "Google Ads · Casa Botánica", ultimoSync: "Hace 35 min" },
      { plataforma: "tiendanube", estado: "activa", cuenta: "casabotanica.com.ar", ultimoSync: "Hace 9 min" },
      { plataforma: "shopify", estado: "no_conectada", nota: "Esta marca vende solo por Tiendanube y ML" },
      { plataforma: "tiktok", estado: "activa", cuenta: "TikTok · Casa Botánica", ultimoSync: "Hace 1 h" },
      { plataforma: "mercado_ads", estado: "no_conectada", nota: "Disponible en Fase 3" },
    ],
  },
];

export function obtenerMarcaDemo(id?: string): MarcaDemo {
  return MARCAS_DEMO.find((m) => m.id === id) ?? MARCAS_DEMO[0];
}

function hashTexto(texto: string): number {
  let h = 2166136261;
  for (let i = 0; i < texto.length; i++) {
    h ^= texto.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export interface NuevaMarcaInput {
  id?: string;
  nombre: string;
  rubro: string;
  pais: string;
  sitioML: string;
  logoUrl?: string;
  logoFondo?: FondoLogoMarca;
}

/**
 * Construye una marca personalizada con serie determinista de 180 días para
 * probar de inmediato el portal multi-empresa y los reportes con logo propio.
 */
export function crearMarcaPersonalizada(input: NuevaMarcaInput): MarcaDemo {
  const limpio = input.nombre.trim() || "Mi Empresa";
  const slugBase = limpio
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const h = hashTexto(`${limpio}-${input.sitioML}`);
  const id = input.id ?? `${slugBase || "empresa"}-${(h % 9000) + 1000}`;

  const factorML = 0.55 + (h % 70) / 100;
  const factorWeb = 0.65 + ((h >> 4) % 85) / 100;
  const factorAds = 0.6 + ((h >> 8) % 65) / 100;
  const prefijoSku = (slugBase.slice(0, 3) || "EMP").toUpperCase();
  const handle = (slugBase.replace(/-/g, "") || "empresa").slice(0, 18);

  return {
    id,
    nombre: limpio,
    rubro: input.rubro.trim() || "Comercio electrónico",
    pais: input.pais || "Argentina",
    sitioML: input.sitioML || "MLA",
    logoUrl: input.logoUrl,
    logoFondo: input.logoFondo ?? "claro",
    esPersonalizada: true,
    dias: escalarDias(DIAS_DEMO, factorML, factorWeb, factorAds),
    productos: PRODUCTOS_DEMO.slice(0, 5).map((p, idx) => ({
      ...p,
      sku: `${prefijoSku}-${101 + idx}`,
      unidades: {
        mercadolibre: Math.max(8, Math.round(p.unidades.mercadolibre * factorML)),
        tiendanube: Math.max(4, Math.round(p.unidades.tiendanube * factorWeb)),
        shopify: Math.max(2, Math.round(p.unidades.shopify * factorWeb * 0.8)),
      },
    })),
    campanas: CAMPANAS_DEMO.slice(0, 6).map((c) => ({
      ...c,
      gasto: Math.round(c.gasto * factorAds),
      valor: Math.round(c.valor * factorAds),
      clics: Math.round(c.clics * factorAds),
      conversiones: Math.max(5, Math.round(c.conversiones * factorAds)),
    })),
    fuentesTrafico: FUENTES_TRAFICO_DEMO.map((f) => ({
      ...f,
      sesiones: Math.round(f.sesiones * factorWeb),
      conversiones: Math.max(4, Math.round(f.conversiones * factorWeb)),
    })),
    conexiones: [
      { plataforma: "mercadolibre", estado: "activa", cuenta: `${handle.toUpperCase()}_OFICIAL`, sitio: input.sitioML || "MLA", ultimoSync: "Hace 10 min", frecuencia: "15m", ventanaDias: 180, registrosSync: 1840 },
      { plataforma: "meta", estado: "activa", cuenta: `Ad Account · ${limpio}`, ultimoSync: "Hace 16 min", frecuencia: "1h", ventanaDias: 90, registrosSync: 620 },
      { plataforma: "ga4", estado: "activa", cuenta: `${handle}.com (GA4)`, ultimoSync: "Hace 22 min", frecuencia: "1h", ventanaDias: 180, registrosSync: 1210 },
      { plataforma: "google_ads", estado: "no_conectada", nota: "Lista para vincular en Fase 2" },
      { plataforma: "tiendanube", estado: "activa", cuenta: `${handle}.mitiendanube.com`, ultimoSync: "Hace 15 min", frecuencia: "15m", ventanaDias: 180, registrosSync: 940 },
      { plataforma: "shopify", estado: "no_conectada", nota: "Opcional si usás tienda propia Shopify" },
      { plataforma: "tiktok", estado: "no_conectada", nota: "Disponible en Fase 3" },
      { plataforma: "mercado_ads", estado: "no_conectada", nota: "Disponible en Fase 3" },
    ],
  };
}

export function generarLogsSyncIniciales(marca: MarcaDemo): SyncLogDemo[] {
  const logs: SyncLogDemo[] = [];
  const horarios = ["19/12 · 15:48", "19/12 · 15:30", "19/12 · 14:45", "19/12 · 13:15", "19/12 · 09:00"];
  let idx = 0;
  for (const c of marca.conexiones) {
    if (c.estado === "no_conectada") continue;
    logs.push({
      id: `${marca.id}-${c.plataforma}-1`,
      plataforma: c.plataforma,
      fecha: horarios[idx % horarios.length],
      tipo: c.plataforma === "mercadolibre" ? "webhook" : "incremental",
      estado: c.estado === "reconectar" ? "error" : "ok",
      registros: c.estado === "reconectar" ? 0 : (c.registrosSync ?? 320 + idx * 145),
      duracionMs: c.estado === "reconectar" ? 410 : 820 + idx * 190,
      detalle:
        c.estado === "reconectar"
          ? c.nota ?? "Token vencido — requiere re-autorización OAuth"
          : `Sincronización incremental completada (${c.cuenta ?? c.plataforma})`,
    });
    idx++;
  }
  return logs;
}

