import {
  CANALES_ADS,
  CANALES_VENTA,
  type DiaDemo,
  type MarcaDemo,
} from "@/lib/demo/datos";
import { convertir, type Moneda, type Resumen } from "@/lib/metricas";
import { decimal, dinero, numero, porcentaje } from "@/lib/formato";

function escaparCelda(valor: string | number): string {
  const s = String(valor ?? "");
  if (/[;"\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

/**
 * Descarga un archivo CSV con BOM UTF-8 y separador `;` (compatible con Excel en español).
 */
export function descargarCSV(
  nombreArchivo: string,
  encabezados: string[],
  filas: (string | number)[][],
) {
  const lineas = [
    encabezados.map(escaparCelda).join(";"),
    ...filas.map((f) => f.map(escaparCelda).join(";")),
  ];
  const blob = new Blob([`\uFEFF${lineas.join("\r\n")}`], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const enlace = document.createElement("a");
  enlace.href = url;
  enlace.download = nombreArchivo.endsWith(".csv") ? nombreArchivo : `${nombreArchivo}.csv`;
  document.body.appendChild(enlace);
  enlace.click();
  document.body.removeChild(enlace);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function slug(texto: string): string {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function exportarVentasCSV(
  marca: MarcaDemo,
  dias: DiaDemo[],
  moneda: Moneda,
) {
  const encabezados = [
    "Fecha",
    "Moneda",
    "TC ARS/USD",
    "ML Ordenes",
    "ML Bruto",
    "Tiendanube Ordenes",
    "Tiendanube Bruto",
    "Shopify Ordenes",
    "Shopify Bruto",
    "Facturacion Bruta Total",
    "Facturacion Neta Total",
    "Inversion Ads Total",
    "MER Diario",
  ];

  const filas = dias.map((d) => {
    const mlB = Math.round(convertir(d.ventas.mercadolibre.bruto, d, moneda));
    const tnB = Math.round(convertir(d.ventas.tiendanube.bruto, d, moneda));
    const shB = Math.round(convertir(d.ventas.shopify.bruto, d, moneda));
    const bruto = mlB + tnB + shB;
    const neto = Math.round(
      CANALES_VENTA.reduce((s, c) => s + convertir(d.ventas[c].neto, d, moneda), 0),
    );
    const ads = Math.round(
      CANALES_ADS.reduce((s, c) => s + convertir(d.ads[c].gasto, d, moneda), 0),
    );
    const mer = ads > 0 ? (bruto / ads).toFixed(2).replace(".", ",") : "0";
    return [
      d.fecha,
      moneda,
      d.cambio.toFixed(1).replace(".", ","),
      d.ventas.mercadolibre.ordenes,
      mlB,
      d.ventas.tiendanube.ordenes,
      tnB,
      d.ventas.shopify.ordenes,
      shB,
      bruto,
      neto,
      ads,
      mer,
    ];
  });

  descargarCSV(`unifique-ventas-${slug(marca.nombre)}-${dias.length}d-${moneda}.csv`, encabezados, filas);
}

export function exportarCampanasCSV(
  marca: MarcaDemo,
  moneda: Moneda,
  factorPeriodo: number,
  cambioPromedio: number,
) {
  const aMoneda = (montoARS: number) =>
    moneda === "USD" ? montoARS / cambioPromedio : montoARS;
  const encabezados = [
    "Plataforma",
    "Campana",
    `Inversion (${moneda})`,
    "Clics",
    `CPC (${moneda})`,
    "Conversiones",
    `Valor Atribuido (${moneda})`,
    "ROAS Reportado",
  ];
  const filas = marca.campanas.map((c) => {
    const gasto = aMoneda(c.gasto * factorPeriodo);
    const valor = aMoneda(c.valor * factorPeriodo);
    const clics = Math.round(c.clics * factorPeriodo);
    const conv = Math.round(c.conversiones * factorPeriodo);
    const cpc = clics ? gasto / clics : 0;
    const roas = gasto ? valor / gasto : 0;
    return [
      c.plataforma,
      c.nombre,
      Math.round(gasto),
      clics,
      cpc.toFixed(2).replace(".", ","),
      conv,
      Math.round(valor),
      roas.toFixed(2).replace(".", ","),
    ];
  });
  descargarCSV(`unifique-campanas-${slug(marca.nombre)}-${moneda}.csv`, encabezados, filas);
}

export function exportarTraficoCSV(marca: MarcaDemo, factorPeriodo: number) {
  const encabezados = ["Fuente / Medio", "Sesiones", "Conversiones Web", "Tasa Conversion %"];
  const filas = marca.fuentesTrafico.map((f) => {
    const sesiones = Math.round(f.sesiones * factorPeriodo);
    const conv = Math.round(f.conversiones * factorPeriodo);
    const tasa = sesiones ? ((conv / sesiones) * 100).toFixed(2).replace(".", ",") : "0";
    return [f.fuente, sesiones, conv, `${tasa}%`];
  });
  descargarCSV(`unifique-trafico-${slug(marca.nombre)}.csv`, encabezados, filas);
}

export function exportarProductosCSV(
  marca: MarcaDemo,
  moneda: Moneda,
  factorPeriodo: number,
  cambioPromedio: number,
) {
  const aMoneda = (montoARS: number) =>
    moneda === "USD" ? montoARS / cambioPromedio : montoARS;
  const encabezados = [
    "SKU",
    "Producto",
    "Unidades ML",
    "Unidades Tiendanube",
    "Unidades Shopify",
    "Unidades Totales",
    `Ingresos (${moneda})`,
    "Margen %",
    "Stock Actual",
    "Tendencia %",
  ];
  const filas = marca.productos.map((p) => {
    const ml = Math.round(p.unidades.mercadolibre * factorPeriodo);
    const tn = Math.round(p.unidades.tiendanube * factorPeriodo);
    const sh = Math.round(p.unidades.shopify * factorPeriodo);
    const tot = ml + tn + sh;
    const ing = Math.round(aMoneda(tot * p.precio));
    const margen = p.precio > 0 ? (((p.precio - p.costo) / p.precio) * 100).toFixed(1).replace(".", ",") : "0";
    return [p.sku, p.titulo, ml, tn, sh, tot, ing, `${margen}%`, p.stock, `${p.tendencia}%`];
  });
  descargarCSV(`unifique-productos-${slug(marca.nombre)}-${moneda}.csv`, encabezados, filas);
}

export function generarResumenTextoWhatsApp(
  marca: MarcaDemo,
  resumen: Resumen,
  periodo: number,
  moneda: Moneda,
): string {
  const total = resumen.facturacion || 1;
  const mlPct = porcentaje(resumen.porCanal.mercadolibre.bruto / total);
  const tnPct = porcentaje(resumen.porCanal.tiendanube.bruto / total);
  const shPct = porcentaje(resumen.porCanal.shopify.bruto / total);
  const contribucion = resumen.neto - resumen.inversion;
  const stockBajo = marca.productos.filter((p) => p.stock <= 15).length;

  return [
    `📊 *Reporte Ejecutivo — ${marca.nombre}*`,
    `Período: últimos ${periodo} días (${moneda}) · Sitio ${marca.sitioML}`,
    ``,
    `• *Facturación bruta:* ${dinero(resumen.facturacion, moneda, true)}`,
    `• *Facturación neta:* ${dinero(resumen.neto, moneda, true)}`,
    `• *Inversión Ads:* ${dinero(resumen.inversion, moneda, true)}`,
    `• *MER global:* ${decimal(resumen.mer)}x`,
    `• *Contribución post-Ads:* ${dinero(contribucion, moneda, true)}`,
    `• *Órdenes pagadas:* ${numero(resumen.ordenes)} (Ticket prom. ${dinero(resumen.ticket, moneda)})`,
    ``,
    `🏪 *Mix de canales:* ML ${mlPct} · Tiendanube ${tnPct} · Shopify ${shPct}`,
    `⚠️ *Alertas de stock:* ${stockBajo} SKUs con 15 u. o menos`,
    ``,
    `Generado con Unifique.`,
  ].join("\n");
}
