"use client";

import { usePanel } from "@/components/contexto-panel";
import { KpiCard } from "@/components/kpi-card";
import { TraficoTiempo } from "@/components/graficos/trafico-tiempo";
import { compacto, numero, porcentaje } from "@/lib/formato";
import { variacion } from "@/lib/metricas";

export default function PaginaTrafico() {
  const { marca, actual, anterior, resumenActual, resumenAnterior, factorPeriodo } = usePanel();

  const usuariosAct = actual.reduce((s, d) => s + d.usuarios, 0);
  const usuariosAnt = anterior.reduce((s, d) => s + d.usuarios, 0);
  const convWebAct = actual.reduce((s, d) => s + d.conversionesWeb, 0);
  const convWebAnt = anterior.reduce((s, d) => s + d.conversionesWeb, 0);

  const fuentes = marca.fuentesTrafico.map((f) => {
    const sesiones = Math.round(f.sesiones * factorPeriodo);
    const conversiones = Math.round(f.conversiones * factorPeriodo);
    return {
      fuente: f.fuente,
      sesiones,
      conversiones,
      tasa: sesiones ? conversiones / sesiones : 0,
    };
  });

  const totalSesionesFuentes = fuentes.reduce((s, f) => s + f.sesiones, 0) || 1;

  return (
    <div className="space-y-5">
      {/* KPIs */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          titulo="Sesiones web (GA4)"
          valor={compacto(resumenActual.sesiones)}
          delta={variacion(resumenActual.sesiones, resumenAnterior.sesiones)}
          subtitulo={`${numero(resumenActual.sesiones)} sesiones`}
        />
        <KpiCard
          titulo="Usuarios únicos"
          valor={compacto(usuariosAct)}
          delta={variacion(usuariosAct, usuariosAnt)}
        />
        <KpiCard
          titulo="Órdenes en tienda propia"
          valor={numero(convWebAct)}
          delta={variacion(convWebAct, convWebAnt)}
          subtitulo="Tiendanube + Shopify"
        />
        <KpiCard
          titulo="Tasa de conversión web"
          valor={porcentaje(resumenActual.conversion)}
          delta={variacion(resumenActual.conversion, resumenAnterior.conversion)}
          subtitulo="Órdenes web / sesiones GA4"
        />
      </section>

      {/* Gráfico de tráfico */}
      <TraficoTiempo dias={actual} />

      {/* Tabla fuente / medio */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
        <div className="mb-4">
          <h2 className="text-sm font-semibold text-slate-900">
            Adquisición por fuente / medio
          </h2>
          <p className="text-xs text-slate-500">
            Atribución UTM en sitio web propio (Google Analytics 4)
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[540px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-medium text-slate-500">
                <th className="pb-2.5">Fuente / Medio</th>
                <th className="pb-2.5 pr-6 text-right">Sesiones</th>
                <th className="pb-2.5 pl-2">Participación</th>
                <th className="pb-2.5 text-right">Conversiones</th>
                <th className="pb-2.5 text-right">Tasa conv.</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 tabular-nums">
              {fuentes.map((f) => {
                const share = f.sesiones / totalSesionesFuentes;
                return (
                  <tr key={f.fuente} className="hover:bg-slate-50/70">
                    <td className="py-3 font-mono text-xs font-medium text-slate-800">
                      {f.fuente}
                    </td>
                    <td className="py-3 pr-6 text-right text-slate-700">{numero(f.sesiones)}</td>
                    <td className="w-44 py-3 pr-4 pl-2">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-indigo-500"
                            style={{ width: `${Math.min(100, share * 100)}%` }}
                          />
                        </div>
                        <span className="w-10 text-right text-[11px] text-slate-500">
                          {porcentaje(share)}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 text-right font-medium text-slate-800">
                      {numero(f.conversiones)}
                    </td>
                    <td className="py-3 text-right font-semibold text-emerald-700">
                      {porcentaje(f.tasa)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
