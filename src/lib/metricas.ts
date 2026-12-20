import {
  CANALES_ADS,
  CANALES_VENTA,
  type CanalAds,
  type CanalVenta,
  type DiaDemo,
} from "./demo/datos";

export type Moneda = "ARS" | "USD";
export type Periodo = 7 | 30 | 90;

export interface Resumen {
  facturacion: number;
  neto: number;
  ordenes: number;
  ticket: number;
  inversion: number;
  mer: number;
  sesiones: number;
  conversion: number; // órdenes web / sesiones
  porCanal: Record<CanalVenta, { ordenes: number; bruto: number }>;
  porAds: Record<CanalAds, { gasto: number; clics: number; impresiones: number; conversiones: number; valor: number }>;
}

/** Convierte un monto en ARS a la moneda elegida usando el cambio del día. */
export function convertir(montoARS: number, dia: DiaDemo, moneda: Moneda): number {
  return moneda === "USD" ? montoARS / dia.cambio : montoARS;
}

export function resumir(dias: DiaDemo[], moneda: Moneda): Resumen {
  const porCanal = Object.fromEntries(
    CANALES_VENTA.map((c) => [c, { ordenes: 0, bruto: 0 }]),
  ) as Resumen["porCanal"];
  const porAds = Object.fromEntries(
    CANALES_ADS.map((c) => [c, { gasto: 0, clics: 0, impresiones: 0, conversiones: 0, valor: 0 }]),
  ) as Resumen["porAds"];

  let neto = 0;
  let sesiones = 0;
  let ordenesWeb = 0;

  for (const d of dias) {
    for (const c of CANALES_VENTA) {
      porCanal[c].ordenes += d.ventas[c].ordenes;
      porCanal[c].bruto += convertir(d.ventas[c].bruto, d, moneda);
      neto += convertir(d.ventas[c].neto, d, moneda);
    }
    for (const c of CANALES_ADS) {
      const a = d.ads[c];
      porAds[c].gasto += convertir(a.gasto, d, moneda);
      porAds[c].valor += convertir(a.valor, d, moneda);
      porAds[c].clics += a.clics;
      porAds[c].impresiones += a.impresiones;
      porAds[c].conversiones += a.conversiones;
    }
    sesiones += d.sesiones;
    ordenesWeb += d.conversionesWeb;
  }

  const facturacion = CANALES_VENTA.reduce((s, c) => s + porCanal[c].bruto, 0);
  const ordenes = CANALES_VENTA.reduce((s, c) => s + porCanal[c].ordenes, 0);
  const inversion = CANALES_ADS.reduce((s, c) => s + porAds[c].gasto, 0);

  return {
    facturacion,
    neto,
    ordenes,
    ticket: ordenes ? facturacion / ordenes : 0,
    inversion,
    mer: inversion ? facturacion / inversion : 0,
    sesiones,
    conversion: sesiones ? ordenesWeb / sesiones : 0,
    porCanal,
    porAds,
  };
}

/** Devuelve el período actual y el anterior de igual duración. */
export function cortarPeriodo(dias: DiaDemo[], periodo: Periodo) {
  return {
    actual: dias.slice(-periodo),
    anterior: dias.slice(-periodo * 2, -periodo),
  };
}

export function variacion(actual: number, anterior: number): number | null {
  if (!anterior) return null;
  return (actual - anterior) / anterior;
}
