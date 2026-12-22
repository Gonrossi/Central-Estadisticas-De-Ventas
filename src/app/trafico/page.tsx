"use client";

import { useMemo } from "react";
import { Activity, Download, MousePointerClick, ShoppingBag, Users } from "lucide-react";
import { usePanel } from "@/components/contexto-panel";
import { KpiCard } from "@/components/kpi-card";
import { TraficoTiempo } from "@/components/graficos/trafico-tiempo";
import { EmbudoConversion } from "@/components/graficos/embudo-conversion";
import { compacto, numero, porcentaje } from "@/lib/formato";
import { variacion } from "@/lib/metricas";
import { exportarTraficoCSV } from "@/lib/exportar";

export default function PaginaTrafico() {
  const { marca, actual, anterior, resumenActual, resumenAnterior, factorPeriodo } = usePanel();

  const { usuariosAct, usuariosAnt, convWebAct, convWebAnt, sparkSesiones, sparkConv } =
    useMemo(() => {
      const paso = Math.max(1, Math.floor(actual.length / 22));
      const muestra = actual.filter((_, i) => i % paso === 0 || i === actual.length - 1);
      return {
        usuariosAct: actual.reduce((s, d) => s + d.usuarios, 0),
        usuariosAnt: anterior.reduce((s, d) => s + d.usuarios, 0),
        convWebAct: actual.reduce((s, d) => s + d.conversionesWeb, 0),
        convWebAnt: anterior.reduce((s, d) => s + d.conversionesWeb, 0),
        sparkSesiones: muestra.map((d) => d.sesiones),
        sparkConv: muestra.map((d) => d.conversionesWeb),
      };
    }, [actual, anterior]);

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
      <section className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          titulo="Sesiones web (GA4)"
          valor={compacto(resumenActual.sesiones)}
          delta={variacion(resumenActual.sesiones, resumenAnterior.sesiones)}
          subtitulo={`${numero(resumenActual.sesiones)} sesiones`}
          icono={Activity}
          tono="mint"
          sparkline={sparkSesiones}
          destacada
        />
        <KpiCard
          titulo="Usuarios únicos"
          valor={compacto(usuariosAct)}
          delta={variacion(usuariosAct, usuariosAnt)}
          subtitulo="Visitantes en tienda propia"
          icono={Users}
          tono="blue"
        />
        <KpiCard
          titulo="Órdenes en tienda propia"
          valor={numero(convWebAct)}
          delta={variacion(convWebAct, convWebAnt)}
          subtitulo="Tiendanube + Shopify"
          icono={ShoppingBag}
          tono="emerald"
          sparkline={sparkConv}
        />
        <KpiCard
          titulo="Tasa de conversión web"
          valor={porcentaje(resumenActual.conversion)}
          delta={variacion(resumenActual.conversion, resumenAnterior.conversion)}
          subtitulo="Órdenes web / sesiones GA4"
          icono={MousePointerClick}
          tono="amber"
        />
      </section>

      {/* Gráfico de tráfico + Embudo de conversión */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <TraficoTiempo dias={actual} />
        </div>
        <div className="xl:col-span-5">
          <EmbudoConversion
            sesiones={resumenActual.sesiones}
            usuarios={usuariosAct}
            ordenesWeb={convWebAct}
          />
        </div>
      </div>

      {/* Tabla fuente / medio */}
      <section className="card-elevated rounded-2xl p-4 sm:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-slate-950">
              Adquisición por fuente / medio
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Atribución UTM en sitio web propio (Google Analytics 4)
            </p>
          </div>
          <button
            type="button"
            onClick={() => exportarTraficoCSV(marca, factorPeriodo)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#e6e3ec] bg-white px-3 py-1.5 text-xs font-bold text-[#0b0914] transition hover:bg-[#f4f1fc]"
          >
            <Download className="h-3.5 w-3.5 text-[#5b21b6]" />
            Exportar CSV
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-semibold text-slate-500">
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
                    <td className="py-3 pr-6 text-right font-medium text-slate-700">
                      {numero(f.sesiones)}
                    </td>
                    <td className="w-48 py-3 pr-4 pl-2">
                      <div className="flex items-center gap-2.5">
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-[#5b21b6]"
                            style={{ width: `${Math.min(100, share * 100)}%` }}
                          />
                        </div>
                        <span className="w-11 text-right text-[11px] font-medium text-slate-500">
                          {porcentaje(share)}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 text-right font-semibold text-slate-900">
                      {numero(f.conversiones)}
                    </td>
                    <td className="py-3 text-right">
                      <span className="inline-flex rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                        {porcentaje(f.tasa)}
                      </span>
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
