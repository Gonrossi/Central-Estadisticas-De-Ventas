import type { Moneda } from "./metricas";

const cacheMoneda = new Map<string, Intl.NumberFormat>();

export function dinero(
  valor: number,
  moneda: Moneda,
  compacto = false,
  decimales?: number,
): string {
  const maxDec = decimales ?? (compacto ? 1 : 0);
  const clave = `${moneda}-${compacto}-${maxDec}`;
  let f = cacheMoneda.get(clave);
  if (!f) {
    f = new Intl.NumberFormat("es-AR", {
      style: "currency",
      currency: moneda,
      minimumFractionDigits: decimales ?? 0,
      maximumFractionDigits: maxDec,
      notation: compacto ? "compact" : "standard",
    });
    cacheMoneda.set(clave, f);
  }
  return f.format(valor);
}

const fNumero = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 });
const fCompacto = new Intl.NumberFormat("es-AR", { notation: "compact", maximumFractionDigits: 1 });
const fPorcentaje = new Intl.NumberFormat("es-AR", { style: "percent", maximumFractionDigits: 1 });
const fDecimal = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 2, minimumFractionDigits: 2 });

export const numero = (v: number) => fNumero.format(v);
export const compacto = (v: number) => fCompacto.format(v);
export const porcentaje = (v: number) => fPorcentaje.format(v);
export const decimal = (v: number) => fDecimal.format(v);

export function fechaCorta(iso: string): string {
  const [, m, d] = iso.split("-");
  return `${d}/${m}`;
}
