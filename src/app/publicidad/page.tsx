"use client";

import { useState } from "react";
import { Info } from "lucide-react";
import { usePanel } from "@/components/contexto-panel";
import { KpiCard } from "@/components/kpi-card";
import { InversionPorPlataforma } from "@/components/graficos/inversion-por-plataforma";
import { COLOR_ADS, NOMBRE_ADS } from "@/components/etiquetas";
import { CANALES_ADS, type CanalAds } from "@/lib/demo/datos";
import { decimal, dinero, numero } from "@/lib/formato";
import { variacion } from "@/lib/metricas";

export default function PaginaPublicidad() {
  const { marca, resumenActual, resumenAnterior, moneda, factorPeriodo, cambioPromedio } =
    usePanel();
  const [filtro, setFiltro] = useState<CanalAds | "todas">("todas");

  const totalClicsAct = CANALES_ADS.reduce((s, p) => s + resumenActual.porAds[p].clics, 0);
  const totalClicsAnt = CANALES_ADS.reduce((s, p) => s + resumenAnterior.porAds[p].clics, 0);
  const totalValorAct = CANALES_ADS.reduce((s, p) => s + resumenActual.porAds[p].valor, 0);
  const totalValorAnt = CANALES_ADS.reduce((s, p) => s + resumenAnterior.porAds[p].valor, 0);

  const roasAct = resumenActual.inversion ? totalValorAct / resumenActual.inversion : 0;
  const roasAnt = resumenAnterior.inversion ? totalValorAnt / resumenAnterior.inversion : 0;
  const cpcAct = totalClicsAct ? resumenActual.inversion / totalClicsAct : 0;
  const cpcAnt = totalClicsAnt ? resumenAnterior.inversion / totalClicsAnt : 0;

  const aMoneda = (montoARS: number) =>
    moneda === "USD" ? montoARS / cambioPromedio : montoARS;

  const campanas = marca.campanas
    .filter((c) => filtro === "todas" || c.plataforma === filtro)
    .map((c) => {
      const gasto = aMoneda(c.gasto * factorPeriodo);
      const valor = aMoneda(c.valor * factorPeriodo);
      const clics = Math.round(c.clics * factorPeriodo);
      const conversiones = Math.round(c.conversiones * factorPeriodo);
      return {
        ...c,
        gasto,
        valor,
        clics,
        conversiones,
        cpc: clics ? gasto / clics : 0,
        roas: gasto ? valor / gasto : 0,
      };
    })
    .sort((a, b) => b.gasto - a.gasto);

  return (
    <div className="space-y-5">
      {/* KPIs */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          titulo="Inversión publicitaria"
          valor={dinero(resumenActual.inversion, moneda, true)}
          delta={variacion(resumenActual.inversion, resumenAnterior.inversion)}
          neutro
        />
        <KpiCard
          titulo="MER global"
          valor={`${decimal(resumenActual.mer)}x`}
          delta={variacion(resumenActual.mer, resumenAnterior.mer)}
          subtitulo="Incluye ventas en Mercado Libre"
        />
        <KpiCard
          titulo="ROAS reportado"
          valor={`${decimal(roasAct)}x`}
          delta={variacion(roasAct, roasAnt)}
          subtitulo="Valor atribuido por las redes"
        />
        <KpiCard
          titulo="CPC promedio"
          valor={dinero(cpcAct, moneda, false, moneda === "USD" ? 2 : 0)}
          delta={variacion(cpcAct, cpcAnt)}
          subtitulo={`${numero(totalClicsAct)} clics totales`}
          invertirColor
        />
      </section>

      {/* Gráfico por plataforma */}
      <InversionPorPlataforma resumen={resumenActual} moneda={moneda} />

      {/* Tabla de campañas */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Rendimiento por campaña</h2>
            <p className="text-xs text-slate-500">
              Ordenado por inversión del período · re-sincronización de ventana de atribución (3–7 días)
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setFiltro("todas")}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium ${
                filtro === "todas"
                  ? "bg-slate-900 text-white"
                  : "border border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              Todas
            </button>
            {CANALES_ADS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setFiltro(p)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium ${
                  filtro === p
                    ? "bg-slate-900 text-white"
                    : "border border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                {NOMBRE_ADS[p]}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-medium text-slate-500">
                <th className="pb-2.5">Plataforma</th>
                <th className="pb-2.5">Campaña</th>
                <th className="pb-2.5 text-right">Inversión</th>
                <th className="pb-2.5 text-right">Clics</th>
                <th className="pb-2.5 text-right">CPC</th>
                <th className="pb-2.5 text-right">Conv.</th>
                <th className="pb-2.5 text-right">Valor rep.</th>
                <th className="pb-2.5 text-right">ROAS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 tabular-nums">
              {campanas.map((c) => (
                <tr key={`${c.plataforma}-${c.nombre}`} className="hover:bg-slate-50/70">
                  <td className="py-3">
                    <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: COLOR_ADS[c.plataforma] }}
                      />
                      {NOMBRE_ADS[c.plataforma]}
                    </span>
                  </td>
                  <td className="py-3 font-medium text-slate-900">{c.nombre}</td>
                  <td className="py-3 text-right text-slate-700">
                    {dinero(c.gasto, moneda)}
                  </td>
                  <td className="py-3 text-right text-slate-600">{numero(c.clics)}</td>
                  <td className="py-3 text-right text-slate-600">
                    {dinero(c.cpc, moneda, false, moneda === "USD" ? 2 : 0)}
                  </td>
                  <td className="py-3 text-right text-slate-600">{numero(c.conversiones)}</td>
                  <td className="py-3 text-right font-medium text-slate-800">
                    {dinero(c.valor, moneda)}
                  </td>
                  <td className="py-3 text-right">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        c.roas >= 3
                          ? "bg-emerald-50 text-emerald-700"
                          : c.roas >= 2
                            ? "bg-amber-50 text-amber-800"
                            : "bg-rose-50 text-rose-700"
                      }`}
                    >
                      {decimal(c.roas)}x
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex gap-2 rounded-lg bg-slate-50 p-3 text-[11px] text-slate-600">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
          <p>
            Cada plataforma publicitaria se atribuye ventas con su propia ventana (p. ej. 7 días
            clic / 1 día vista en Meta), por lo que la suma de valores reportados puede
            superponerse. Usá el <strong>MER global</strong> como referencia real de caja.
          </p>
        </div>
      </section>
    </div>
  );
}
