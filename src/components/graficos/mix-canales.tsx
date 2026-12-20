"use client";

import { CANALES_VENTA } from "@/lib/demo/datos";
import { dinero, numero, porcentaje } from "@/lib/formato";
import type { Moneda, Resumen } from "@/lib/metricas";
import { COLOR_CANAL, NOMBRE_CANAL } from "../etiquetas";

interface Props {
  resumen: Resumen;
  moneda: Moneda;
}

export function MixCanales({ resumen, moneda }: Props) {
  const total = resumen.facturacion || 1;
  const filas = CANALES_VENTA.map((canal) => {
    const datos = resumen.porCanal[canal];
    return {
      canal,
      nombre: NOMBRE_CANAL[canal],
      color: COLOR_CANAL[canal],
      bruto: datos.bruto,
      ordenes: datos.ordenes,
      participacion: datos.bruto / total,
    };
  }).sort((a, b) => b.bruto - a.bruto);

  return (
    <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
      <div>
        <h2 className="text-sm font-semibold text-slate-900">Mix de ventas por canal</h2>
        <p className="text-xs text-slate-500">Participación sobre la facturación bruta</p>

        {/* Barra apilada horizontal */}
        <div className="mt-4 flex h-3 w-full overflow-hidden rounded-full bg-slate-100">
          {filas.map((f) => (
            <div
              key={f.canal}
              style={{ width: `${Math.max(1, f.participacion * 100)}%`, backgroundColor: f.color }}
              title={`${f.nombre}: ${porcentaje(f.participacion)}`}
            />
          ))}
        </div>

        <div className="mt-5 space-y-3.5">
          {filas.map((f) => (
            <div key={f.canal} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 font-medium text-slate-800">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: f.color }}
                  />
                  {f.nombre}
                </span>
                <span className="font-semibold text-slate-900 tabular-nums">
                  {dinero(f.bruto, moneda, true)}
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-500 tabular-nums">
                <span>{numero(f.ordenes)} órdenes</span>
                <span>{porcentaje(f.participacion)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-5 rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
        <div className="flex items-center justify-between">
          <span>Facturación neta estimada</span>
          <span className="font-semibold text-slate-900 tabular-nums">
            {dinero(resumen.neto, moneda, true)}
          </span>
        </div>
        <p className="mt-1 text-[11px] text-slate-500">
          Descuenta comisiones de marketplace y pasarelas de pago.
        </p>
      </div>
    </div>
  );
}
