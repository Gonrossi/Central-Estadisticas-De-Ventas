"use client";

import { useMemo, useState } from "react";
import { DollarSign, Download, Percent, Receipt, ShoppingBag } from "lucide-react";
import { usePanel } from "@/components/contexto-panel";
import { KpiCard } from "@/components/kpi-card";
import { VentasPorCanalTiempo } from "@/components/graficos/ventas-por-canal-tiempo";
import { CascadaRentabilidad } from "@/components/graficos/cascada-rentabilidad";
import { MapaSemanal } from "@/components/graficos/mapa-semanal";
import { BADGE_CANAL, COLOR_CANAL, NOMBRE_CANAL } from "@/components/etiquetas";
import { CANALES_VENTA, type CanalVenta } from "@/lib/demo/datos";
import { convertir, variacion } from "@/lib/metricas";
import { dinero, numero, porcentaje } from "@/lib/formato";
import { exportarVentasCSV } from "@/lib/exportar";

export default function PaginaVentas() {
  const { marca, actual, anterior, resumenActual, moneda } = usePanel();
  const [canalActivo, setCanalActivo] = useState<CanalVenta | "todos">("todos");
  const [vistaGrafico, setVistaGrafico] = useState<"evolucion" | "semanal">("evolucion");

  const canalesFiltrados = useMemo(
    () => (canalActivo === "todos" ? CANALES_VENTA : [canalActivo]),
    [canalActivo],
  );

  const { act, ant, sparkBruto, sparkNeto, sparkOrdenes } = useMemo(() => {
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
      return {
        bruto,
        neto,
        comisiones: bruto - neto,
        ordenes,
        ticket: ordenes ? bruto / ordenes : 0,
      };
    };

    const paso = Math.max(1, Math.floor(actual.length / 22));
    const muestra = actual.filter((_, i) => i % paso === 0 || i === actual.length - 1);

    return {
      act: acumular(actual),
      ant: acumular(anterior),
      sparkBruto: muestra.map((d) =>
        canalesFiltrados.reduce((s, c) => s + convertir(d.ventas[c].bruto, d, moneda), 0),
      ),
      sparkNeto: muestra.map((d) =>
        canalesFiltrados.reduce((s, c) => s + convertir(d.ventas[c].neto, d, moneda), 0),
      ),
      sparkOrdenes: muestra.map((d) =>
        canalesFiltrados.reduce((s, c) => s + d.ventas[c].ordenes, 0),
      ),
    };
  }, [actual, anterior, canalesFiltrados, moneda]);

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
      {/* Filtro por canal + cambio de vista + exportar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCanalActivo("todos")}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
              canalActivo === "todos"
                ? "bg-[#5b21b6] text-white shadow-xs"
                : "border border-[#e6e3ec] bg-white text-[#524c63] hover:bg-[#f9f8fc]"
            }`}
          >
            Todos los canales
          </button>
          {CANALES_VENTA.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCanalActivo(c)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                canalActivo === c
                  ? "bg-[#5b21b6] text-white shadow-xs"
                  : "border border-[#e6e3ec] bg-white text-[#524c63] hover:bg-[#f9f8fc]"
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

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-xl border border-[#e6e3ec] bg-[#f2eff7] p-0.5">
            <button
              type="button"
              onClick={() => setVistaGrafico("evolucion")}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                vistaGrafico === "evolucion"
                  ? "bg-white text-[#0b0914] shadow-xs"
                  : "text-[#70688a]"
              }`}
            >
              Evolución diaria
            </button>
            <button
              type="button"
              onClick={() => setVistaGrafico("semanal")}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                vistaGrafico === "semanal"
                  ? "bg-white text-[#0b0914] shadow-xs"
                  : "text-[#70688a]"
              }`}
            >
              Ritmo semanal
            </button>
          </div>
          <button
            type="button"
            onClick={() => exportarVentasCSV(marca, actual, moneda)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#e6e3ec] bg-white px-3 py-1.5 text-xs font-bold text-[#0b0914] transition hover:bg-[#f4f1fc]"
          >
            <Download className="h-3.5 w-3.5 text-[#5b21b6]" />
            CSV
          </button>
        </div>
      </div>

      {/* KPIs */}
      <section className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          titulo="Facturación bruta"
          valor={dinero(act.bruto, moneda, true)}
          delta={variacion(act.bruto, ant.bruto)}
          icono={DollarSign}
          tono="mint"
          sparkline={sparkBruto}
          destacada
        />
        <KpiCard
          titulo="Facturación neta"
          valor={dinero(act.neto, moneda, true)}
          delta={variacion(act.neto, ant.neto)}
          subtitulo={`Comisiones: −${dinero(act.comisiones, moneda, true)}`}
          icono={Percent}
          tono="emerald"
          sparkline={sparkNeto}
        />
        <KpiCard
          titulo="Órdenes pagadas"
          valor={numero(act.ordenes)}
          delta={variacion(act.ordenes, ant.ordenes)}
          icono={ShoppingBag}
          tono="indigo"
          sparkline={sparkOrdenes}
        />
        <KpiCard
          titulo="Ticket promedio"
          valor={dinero(act.ticket, moneda)}
          delta={variacion(act.ticket, ant.ticket)}
          subtitulo={canalActivo === "todos" ? "Promedio ponderado" : NOMBRE_CANAL[canalActivo]}
          icono={Receipt}
          tono="amber"
        />
      </section>

      {/* Gráfico principal (evolución o mapa semanal) */}
      {vistaGrafico === "evolucion" ? (
        <VentasPorCanalTiempo dias={actual} moneda={moneda} canalActivo={canalActivo} />
      ) : (
        <MapaSemanal dias={actual} moneda={moneda} />
      )}

      {/* Cascada de rentabilidad operativa */}
      <CascadaRentabilidad resumen={resumenActual} moneda={moneda} />

      {/* Tabla comparativa de canales */}
      <section className="card-elevated rounded-2xl p-4 sm:p-5">
        <div className="mb-4">
          <h2 className="text-sm font-semibold text-slate-950">Desglose por canal de venta</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Comparativa de volumen, comisiones y ticket entre marketplace y tienda propia
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-semibold text-slate-500">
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
                  <td className="py-3">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ${BADGE_CANAL[f.canal]}`}
                    >
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: COLOR_CANAL[f.canal] }}
                      />
                      {NOMBRE_CANAL[f.canal]}
                    </span>
                  </td>
                  <td className="py-3 text-right text-slate-700">{numero(f.ordenes)}</td>
                  <td className="py-3 text-right font-bold text-slate-950">
                    {dinero(f.bruto, moneda)}
                  </td>
                  <td className="py-3 text-right text-rose-700">
                    −{dinero(f.comisiones, moneda)}{" "}
                    <span className="text-[10px] text-slate-400">
                      ({porcentaje(f.tasaComision)})
                    </span>
                  </td>
                  <td className="py-3 text-right font-semibold text-emerald-700">
                    {dinero(f.neto, moneda)}
                  </td>
                  <td className="py-3 text-right text-slate-700">
                    {dinero(f.ticket, moneda)}
                  </td>
                  <td className="py-3 text-right font-semibold text-slate-700">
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
