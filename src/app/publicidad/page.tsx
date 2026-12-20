"use client";

import { useMemo, useState } from "react";
import {
  ArrowDownUp,
  Info,
  Megaphone,
  MousePointerClick,
  Target,
  TrendingUp,
} from "lucide-react";
import { usePanel } from "@/components/contexto-panel";
import { KpiCard } from "@/components/kpi-card";
import { InversionPorPlataforma } from "@/components/graficos/inversion-por-plataforma";
import { BADGE_ADS, COLOR_ADS, NOMBRE_ADS } from "@/components/etiquetas";
import { CANALES_ADS, type CanalAds } from "@/lib/demo/datos";
import { decimal, dinero, numero } from "@/lib/formato";
import { convertir, variacion } from "@/lib/metricas";

type CampoOrdenAds = "gasto" | "clics" | "cpc" | "conversiones" | "roas";

export default function PaginaPublicidad() {
  const {
    marca,
    actual,
    resumenActual,
    resumenAnterior,
    moneda,
    factorPeriodo,
    cambioPromedio,
  } = usePanel();
  const [filtro, setFiltro] = useState<CanalAds | "todas">("todas");
  const [ordenPor, setOrdenPor] = useState<CampoOrdenAds>("gasto");
  const [ordenAsc, setOrdenAsc] = useState(false);

  const totalClicsAct = CANALES_ADS.reduce((s, p) => s + resumenActual.porAds[p].clics, 0);
  const totalClicsAnt = CANALES_ADS.reduce((s, p) => s + resumenAnterior.porAds[p].clics, 0);
  const totalValorAct = CANALES_ADS.reduce((s, p) => s + resumenActual.porAds[p].valor, 0);
  const totalValorAnt = CANALES_ADS.reduce((s, p) => s + resumenAnterior.porAds[p].valor, 0);

  const roasAct = resumenActual.inversion ? totalValorAct / resumenActual.inversion : 0;
  const roasAnt = resumenAnterior.inversion ? totalValorAnt / resumenAnterior.inversion : 0;
  const cpcAct = totalClicsAct ? resumenActual.inversion / totalClicsAct : 0;
  const cpcAnt = totalClicsAnt ? resumenAnterior.inversion / totalClicsAnt : 0;

  const sparkInv = useMemo(() => {
    const paso = Math.max(1, Math.floor(actual.length / 22));
    return actual
      .filter((_, i) => i % paso === 0 || i === actual.length - 1)
      .map((d) => CANALES_ADS.reduce((s, p) => s + convertir(d.ads[p].gasto, d, moneda), 0));
  }, [actual, moneda]);

  function cambiarOrden(campo: CampoOrdenAds) {
    if (ordenPor === campo) {
      setOrdenAsc((prev) => !prev);
    } else {
      setOrdenPor(campo);
      setOrdenAsc(false);
    }
  }

  const campanas = useMemo(() => {
    const aMoneda = (montoARS: number) =>
      moneda === "USD" ? montoARS / cambioPromedio : montoARS;

    return marca.campanas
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
      .sort((a, b) => (ordenAsc ? a[ordenPor] - b[ordenPor] : b[ordenPor] - a[ordenPor]));
  }, [marca.campanas, filtro, moneda, cambioPromedio, factorPeriodo, ordenPor, ordenAsc]);

  const botonOrden = (campo: CampoOrdenAds, etiqueta: string) => (
    <button
      type="button"
      onClick={() => cambiarOrden(campo)}
      className={`inline-flex items-center gap-1 transition hover:text-slate-900 ${
        ordenPor === campo ? "text-slate-950" : "text-slate-500"
      }`}
    >
      {etiqueta}
      <ArrowDownUp className="h-3 w-3 opacity-60" />
    </button>
  );

  return (
    <div className="space-y-5">
      {/* KPIs */}
      <section className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          titulo="Inversión publicitaria"
          valor={dinero(resumenActual.inversion, moneda, true)}
          delta={variacion(resumenActual.inversion, resumenAnterior.inversion)}
          icono={Megaphone}
          tono="volt"
          sparkline={sparkInv}
          neutro
          destacada
        />
        <KpiCard
          titulo="MER global"
          valor={`${decimal(resumenActual.mer)}x`}
          delta={variacion(resumenActual.mer, resumenAnterior.mer)}
          subtitulo="Incluye ventas en Mercado Libre"
          icono={TrendingUp}
          tono="vermilion"
        />
        <KpiCard
          titulo="ROAS reportado"
          valor={`${decimal(roasAct)}x`}
          delta={variacion(roasAct, roasAnt)}
          subtitulo="Valor atribuido por las redes"
          icono={Target}
          tono="emerald"
        />
        <KpiCard
          titulo="CPC promedio"
          valor={dinero(cpcAct, moneda, false, moneda === "USD" ? 2 : 0)}
          delta={variacion(cpcAct, cpcAnt)}
          subtitulo={`${numero(totalClicsAct)} clics totales`}
          icono={MousePointerClick}
          tono="blue"
          invertirColor
        />
      </section>

      {/* Gráfico por plataforma */}
      <InversionPorPlataforma resumen={resumenActual} moneda={moneda} />

      {/* Tabla de campañas ordenable */}
      <section className="card-elevated rounded-2xl p-4 sm:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-950">Rendimiento por campaña</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Hacé clic en las columnas para ordenar · ventana de re-sincronización de 3–7 días
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setFiltro("todas")}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                filtro === "todas"
                  ? "bg-slate-950 text-white shadow-xs"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              Todas
            </button>
            {CANALES_ADS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setFiltro(p)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  filtro === p
                    ? "bg-slate-950 text-white shadow-xs"
                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: COLOR_ADS[p] }}
                />
                {NOMBRE_ADS[p]}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-semibold text-slate-500">
                <th className="pb-2.5">Plataforma</th>
                <th className="pb-2.5">Campaña</th>
                <th className="pb-2.5 text-right">{botonOrden("gasto", "Inversión")}</th>
                <th className="pb-2.5 text-right">{botonOrden("clics", "Clics")}</th>
                <th className="pb-2.5 text-right">{botonOrden("cpc", "CPC")}</th>
                <th className="pb-2.5 text-right">{botonOrden("conversiones", "Conv.")}</th>
                <th className="pb-2.5 text-right">Valor rep.</th>
                <th className="pb-2.5 text-right">{botonOrden("roas", "ROAS")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 tabular-nums">
              {campanas.map((c) => (
                <tr key={`${c.plataforma}-${c.nombre}`} className="hover:bg-slate-50/70">
                  <td className="py-3">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ${BADGE_ADS[c.plataforma]}`}
                    >
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: COLOR_ADS[c.plataforma] }}
                      />
                      {NOMBRE_ADS[c.plataforma]}
                    </span>
                  </td>
                  <td className="py-3 pr-2 font-semibold text-slate-900">{c.nombre}</td>
                  <td className="py-3 text-right font-medium text-slate-800">
                    {dinero(c.gasto, moneda)}
                  </td>
                  <td className="py-3 text-right text-slate-600">{numero(c.clics)}</td>
                  <td className="py-3 text-right text-slate-600">
                    {dinero(c.cpc, moneda, false, moneda === "USD" ? 2 : 0)}
                  </td>
                  <td className="py-3 text-right text-slate-600">{numero(c.conversiones)}</td>
                  <td className="py-3 text-right font-semibold text-slate-900">
                    {dinero(c.valor, moneda)}
                  </td>
                  <td className="py-3 text-right">
                    <span
                      className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        c.roas >= 3
                          ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70"
                          : c.roas >= 2
                            ? "bg-amber-50 text-amber-800 ring-1 ring-amber-200/70"
                            : "bg-rose-50 text-rose-700 ring-1 ring-rose-200/70"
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

        <div className="mt-4 flex gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/90 p-3 text-[11px] leading-relaxed text-slate-600">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
          <p>
            Cada red se atribuye conversiones con su propia ventana (p. ej. 7 días clic / 1 día
            vista en Meta), por lo que la suma puede superponerse. Usá el{" "}
            <strong className="text-slate-800">MER global</strong> como referencia real de caja.
          </p>
        </div>
      </section>
    </div>
  );
}
