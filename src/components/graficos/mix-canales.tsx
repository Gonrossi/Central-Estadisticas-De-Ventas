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
  const comisiones = Math.max(0, resumen.facturacion - resumen.neto);
  const tasaComision = comisiones / total;

  const filas = CANALES_VENTA.map((canal) => {
    const datos = resumen.porCanal[canal];
    return {
      canal,
      nombre: NOMBRE_CANAL[canal],
      color: COLOR_CANAL[canal],
      bruto: datos.bruto,
      ordenes: datos.ordenes,
      ticket: datos.ordenes ? datos.bruto / datos.ordenes : 0,
      participacion: datos.bruto / total,
    };
  }).sort((a, b) => b.bruto - a.bruto);

  return (
    <div className="card-elevated flex flex-col justify-between rounded-2xl p-4 sm:p-5">
      <div>
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-slate-950">Mix de ventas por canal</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Participación sobre la facturación bruta
            </p>
          </div>
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 tabular-nums">
            {numero(resumen.ordenes)} órd.
          </span>
        </div>

        {/* Barra apilada horizontal */}
        <div className="mt-4 flex h-3 w-full gap-0.5 overflow-hidden rounded-full bg-slate-100 p-0.5">
          {filas.map((f) => (
            <div
              key={f.canal}
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${Math.max(2, f.participacion * 100)}%`,
                backgroundColor: f.color,
              }}
              title={`${f.nombre}: ${porcentaje(f.participacion)}`}
            />
          ))}
        </div>

        <div className="mt-5 space-y-4">
          {filas.map((f) => (
            <div key={f.canal} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 font-semibold text-slate-800">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: f.color }}
                  />
                  {f.nombre}
                </span>
                <span className="font-bold text-slate-950 tabular-nums">
                  {dinero(f.bruto, moneda, true)}
                </span>
              </div>

              {/* Barra individual proporcional */}
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${Math.min(100, f.participacion * 100)}%`,
                    backgroundColor: f.color,
                  }}
                />
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-500 tabular-nums">
                <span>
                  {numero(f.ordenes)} órd. · ticket {dinero(f.ticket, moneda)}
                </span>
                <span className="font-semibold text-slate-700">
                  {porcentaje(f.participacion)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-5 rounded-xl border border-slate-200/80 bg-slate-50/90 p-3.5 text-xs">
        <div className="flex items-center justify-between">
          <span className="font-medium text-slate-600">Facturación neta estimada</span>
          <span className="font-bold text-emerald-700 tabular-nums">
            {dinero(resumen.neto, moneda, true)}
          </span>
        </div>
        <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500 tabular-nums">
          <span>Comisiones y pasarelas</span>
          <span className="text-rose-600">
            −{dinero(comisiones, moneda, true)} ({porcentaje(tasaComision)})
          </span>
        </div>
      </div>
    </div>
  );
}
