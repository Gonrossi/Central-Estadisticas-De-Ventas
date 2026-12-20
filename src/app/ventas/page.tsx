"use client";

import { useState } from "react";
import { usePanel } from "@/components/contexto-panel";
import { KpiCard } from "@/components/kpi-card";
import { VentasPorCanalTiempo } from "@/components/graficos/ventas-por-canal-tiempo";
import { COLOR_CANAL, NOMBRE_CANAL } from "@/components/etiquetas";
import { CANALES_VENTA, type CanalVenta } from "@/lib/demo/datos";
import { convertir } from "@/lib/metricas";
import { dinero, numero, porcentaje } from "@/lib/formato";
import { variacion } from "@/lib/metricas";

export default function PaginaVentas() {
  const { actual, anterior, moneda } = usePanel();
  const [canalActivo, setCanalActivo] = useState<CanalVenta | "todos">("todos");

  const canalesFiltrados = canalActivo === "todos" ? CANALES_VENTA : [canalActivo];

  const acumular = (dias: typeof actual) => {
    let bruto = 0;
    let neto = 0;
    let ordenes = 0;
    for (const d of dias) {
      for (const c of canalesFiltrados) {
        bruto += convertir(d.ventas[c].bruto, d, moneda);
        neto += convertir(d.ventas[c].neto, d, moneda);
        ordenes += d.ventas[c].ordenes;
      }
    }
    return { bruto, neto, comisiones: bruto - neto, ordenes, ticket: ordenes ? bruto / ordenes : 0 };
  };

  const act = acumular(actual);
  const ant = acumular(anterior);

  const totalBrutoTodos = CANALES_VENTA.reduce(
    (acc, c) =>
      acc + actual.reduce((s, d) => s + convertir(d.ventas[c].bruto, d, moneda), 0),
    0,
  );

  const tablaCanales = CANALES_VENTA.map((c) => {
    const bruto = actual.reduce((s, d) => s + convertir(d.ventas[c].bruto, d, moneda), 0);
    const neto = actual.reduce((s, d) => s + convertir(d.ventas[c].neto, d, moneda), 0);
    const ordenes = actual.reduce((s, d) => s + d.ventas[c].ordenes, 0);
    const comisiones = bruto - neto;
    return {
      canal: c,
      bruto,
      neto,
      comisiones,
      tasaComision: bruto ? comisiones / bruto : 0,
      ordenes,
      ticket: ordenes ? bruto / ordenes : 0,
      participacion: totalBrutoTodos ? bruto / totalBrutoTodos : 0,
    };
  }).sort((a, b) => b.bruto - a.bruto);

  return (
    <div className="space-y-5">
      {/* Filtro por canal */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setCanalActivo("todos")}
          className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
            canalActivo === "todos"
              ? "bg-slate-900 text-white"
              : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
          }`}
        >
          Todos los canales
        </button>
        {CANALES_VENTA.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCanalActivo(c)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              canalActivo === c
                ? "bg-slate-900 text-white"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: COLOR_CANAL[c] }}
            />
            {NOMBRE_CANAL[c]}
          </button>
        ))}
      </div>

      {/* KPIs */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          titulo="Facturación bruta"
          valor={dinero(act.bruto, moneda, true)}
          delta={variacion(act.bruto, ant.bruto)}
        />
        <KpiCard
          titulo="Facturación neta"
          valor={dinero(act.neto, moneda, true)}
          delta={variacion(act.neto, ant.neto)}
          subtitulo={`Comisiones: ${dinero(act.comisiones, moneda, true)}`}
        />
        <KpiCard
          titulo="Órdenes pagadas"
          valor={numero(act.ordenes)}
          delta={variacion(act.ordenes, ant.ordenes)}
        />
        <KpiCard
          titulo="Ticket promedio"
          valor={dinero(act.ticket, moneda)}
          delta={variacion(act.ticket, ant.ticket)}
        />
      </section>

      {/* Gráfico apilado */}
      <VentasPorCanalTiempo dias={actual} moneda={moneda} canalActivo={canalActivo} />

      {/* Tabla comparativa de canales */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
        <div className="mb-4">
          <h2 className="text-sm font-semibold text-slate-900">Desglose por canal de venta</h2>
          <p className="text-xs text-slate-500">
            Comparativa de volumen, comisiones y ticket entre marketplace y tienda propia
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-medium text-slate-500">
                <th className="pb-2.5">Canal</th>
                <th className="pb-2.5 text-right">Órdenes</th>
                <th className="pb-2.5 text-right">Facturación bruta</th>
                <th className="pb-2.5 text-right">Comisiones</th>
                <th className="pb-2.5 text-right">Facturación neta</th>
                <th className="pb-2.5 text-right">Ticket prom.</th>
                <th className="pb-2.5 text-right">Mix</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 tabular-nums">
              {tablaCanales.map((f) => (
                <tr key={f.canal} className="hover:bg-slate-50/70">
                  <td className="py-3 font-medium text-slate-900">
                    <span className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: COLOR_CANAL[f.canal] }}
                      />
                      {NOMBRE_CANAL[f.canal]}
                    </span>
                  </td>
                  <td className="py-3 text-right text-slate-700">{numero(f.ordenes)}</td>
                  <td className="py-3 text-right font-semibold text-slate-900">
                    {dinero(f.bruto, moneda)}
                  </td>
                  <td className="py-3 text-right text-rose-700">
                    −{dinero(f.comisiones, moneda)}{" "}
                    <span className="text-[10px] text-slate-400">
                      ({porcentaje(f.tasaComision)})
                    </span>
                  </td>
                  <td className="py-3 text-right font-medium text-emerald-700">
                    {dinero(f.neto, moneda)}
                  </td>
                  <td className="py-3 text-right text-slate-700">
                    {dinero(f.ticket, moneda)}
                  </td>
                  <td className="py-3 text-right font-medium text-slate-600">
                    {porcentaje(f.participacion)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
