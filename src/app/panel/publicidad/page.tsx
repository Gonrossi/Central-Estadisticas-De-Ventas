"use client";

import { useMemo, useState } from "react";
import {
  ArrowDownUp,
  Download,
  Info,
  Megaphone,
  MousePointerClick,
  Search,
  Sliders,
  Target,
  TrendingUp,
} from "lucide-react";
import { usePanel } from "@/components/contexto-panel";
import { KpiCard } from "@/components/kpi-card";
import { InversionPorPlataforma } from "@/components/graficos/inversion-por-plataforma";
import { BADGE_ADS, COLOR_ADS, NOMBRE_ADS } from "@/components/etiquetas";
import { CANALES_ADS, type CanalAds } from "@/lib/demo/datos";
import { decimal, dinero, numero, porcentaje } from "@/lib/formato";
import { convertir, variacion } from "@/lib/metricas";
import { exportarCampanasCSV } from "@/lib/exportar";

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
  const [busqueda, setBusqueda] = useState("");
  const [ordenPor, setOrdenPor] = useState<CampoOrdenAds>("gasto");
  const [ordenAsc, setOrdenAsc] = useState(false);
  const [escalaPresupuesto, setEscalaPresupuesto] = useState(0); // -25 a +50 (%)
  const [optimizarMix, setOptimizarMix] = useState(true);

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

    const q = busqueda.trim().toLowerCase();
    return marca.campanas
      .filter((c) => filtro === "todas" || c.plataforma === filtro)
      .filter((c) => !q || c.nombre.toLowerCase().includes(q))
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
  }, [marca.campanas, filtro, busqueda, moneda, cambioPromedio, factorPeriodo, ordenPor, ordenAsc]);

  // Simulación de presupuesto: considera rendimientos decrecientes leves al escalar y ganancia de reasignación.
  const simulacion = useMemo(() => {
    const redes = CANALES_ADS.map((p) => {
      const a = resumenActual.porAds[p];
      return { p, gasto: a.gasto, valor: a.valor, roas: a.gasto > 0 ? a.valor / a.gasto : 0 };
    }).sort((a, b) => b.roas - a.roas);

    const mejor = redes[0];
    const menor = redes[redes.length - 1];
    const factor = 1 + escalaPresupuesto / 100;
    const nuevaInversion = resumenActual.inversion * factor;
    const elasticidad = escalaPresupuesto > 0 ? 1 - (escalaPresupuesto / 100) * 0.14 : 1 + Math.abs(escalaPresupuesto / 100) * 0.08;
    const bonoReasignacion =
      optimizarMix && menor && mejor && mejor.roas > menor.roas
        ? menor.gasto * 0.25 * (mejor.roas - menor.roas) * 0.75
        : 0;
    const valorProyectado = totalValorAct * factor * elasticidad + bonoReasignacion;
    const factProyectada =
      resumenActual.facturacion + (valorProyectado - totalValorAct) * 0.85;
    const merProyectado = nuevaInversion > 0 ? factProyectada / nuevaInversion : 0;

    return {
      mejor,
      menor,
      nuevaInversion,
      valorProyectado,
      factProyectada,
      merProyectado,
      deltaFact: factProyectada - resumenActual.facturacion,
    };
  }, [resumenActual, totalValorAct, escalaPresupuesto, optimizarMix]);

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
          tono="mint"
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
          tono="violet"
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

      {/* Gráfico por plataforma + Simulador interactivo de presupuesto */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <InversionPorPlataforma resumen={resumenActual} moneda={moneda} />
        </div>

        <section className="flex flex-col justify-between rounded-2xl border border-[#2a2245] bg-[#0b0914] p-5 text-white shadow-lg shadow-[#161226]/20 xl:col-span-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sliders className="h-4 w-4 text-[#00e5a0]" />
                <h2 className="text-sm font-black tracking-tight">Simulador de presupuesto Ads</h2>
              </div>
              <span className="rounded-full bg-[#5b21b6]/40 px-2.5 py-0.5 text-[10px] font-extrabold text-[#c4b5fd] ring-1 ring-[#6d28d9]/60">
                PROYECCIÓN
              </span>
            </div>
            <p className="mt-1 text-xs text-[#b7b0ce]">
              Estimá el impacto en facturación y MER antes de subir o reasignar tu pauta.
            </p>

            <div className="mt-5 space-y-4">
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#b7b0ce]">Ajuste de inversión global</span>
                  <span className="font-black text-[#00e5a0] tabular-nums">
                    {escalaPresupuesto > 0 ? `+${escalaPresupuesto}%` : `${escalaPresupuesto}%`}
                  </span>
                </div>
                <input
                  type="range"
                  min={-25}
                  max={50}
                  step={5}
                  value={escalaPresupuesto}
                  onChange={(e) => setEscalaPresupuesto(Number(e.target.value))}
                  aria-label="Porcentaje de ajuste de presupuesto publicitario"
                  className="mt-2 w-full accent-[#00e5a0]"
                />
                <div className="flex justify-between text-[10px] text-[#8e86a8]">
                  <span>−25% (ahorro)</span>
                  <span>Actual</span>
                  <span>+50% (escala)</span>
                </div>
              </div>

              <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-[#241e3b] bg-[#161226] p-3 text-xs">
                <input
                  type="checkbox"
                  checked={optimizarMix}
                  onChange={(e) => setOptimizarMix(e.target.checked)}
                  className="mt-0.5 h-3.5 w-3.5 rounded accent-[#00e5a0]"
                />
                <span className="text-[#d4d0e2]">
                  Reasignar 25% desde{" "}
                  <strong className="text-white">
                    {simulacion.menor ? NOMBRE_ADS[simulacion.menor.p] : "menor ROAS"}
                  </strong>{" "}
                  hacia{" "}
                  <strong className="text-[#00e5a0]">
                    {simulacion.mejor ? NOMBRE_ADS[simulacion.mejor.p] : "mejor ROAS"}
                  </strong>
                </span>
              </label>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-2.5 border-t border-[#241e3b] pt-4 tabular-nums">
            <div className="rounded-xl bg-[#161226] p-2.5">
              <p className="text-[10px] text-[#8e86a8]">Inversión est.</p>
              <p className="mt-1 text-sm font-black text-white">
                {dinero(simulacion.nuevaInversion, moneda, true)}
              </p>
            </div>
            <div className="rounded-xl bg-[#161226] p-2.5">
              <p className="text-[10px] text-[#8e86a8]">Facturación est.</p>
              <p className="mt-1 text-sm font-black text-[#00e5a0]">
                {dinero(simulacion.factProyectada, moneda, true)}
              </p>
              <p className="text-[10px] text-[#b7b0ce]">
                {simulacion.deltaFact >= 0 ? "+" : ""}
                {dinero(simulacion.deltaFact, moneda, true)}
              </p>
            </div>
            <div className="rounded-xl bg-[#161226] p-2.5">
              <p className="text-[10px] text-[#8e86a8]">MER proyectado</p>
              <p className="mt-1 text-sm font-black text-[#c4b5fd]">
                {decimal(simulacion.merProyectado)}x
              </p>
              <p className="text-[10px] text-[#b7b0ce]">
                vs. {decimal(resumenActual.mer)}x ({porcentaje((simulacion.merProyectado - resumenActual.mer) / Math.max(0.01, resumenActual.mer))})
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Tabla de campañas ordenable */}
      <section className="card-elevated rounded-2xl p-4 sm:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-950">Rendimiento por campaña</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Hacé clic en las columnas para ordenar · ventana de re-sincronización de 3–7 días
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute top-2 left-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                type="search"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar campaña..."
                className="w-44 rounded-xl border border-[#e6e3ec] bg-[#f9f8fc] py-1.5 pr-3 pl-8 text-xs text-[#0b0914] focus:border-[#5b21b6] focus:bg-white focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={() => setFiltro("todas")}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                filtro === "todas"
                  ? "bg-[#5b21b6] text-white shadow-xs"
                  : "border border-[#e6e3ec] bg-white text-[#524c63] hover:bg-[#f9f8fc]"
              }`}
            >
              Todas
            </button>
            {CANALES_ADS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setFiltro(p)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                  filtro === p
                    ? "bg-[#5b21b6] text-white shadow-xs"
                    : "border border-[#e6e3ec] bg-white text-[#524c63] hover:bg-[#f9f8fc]"
                }`}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: COLOR_ADS[p] }}
                />
                {NOMBRE_ADS[p]}
              </button>
            ))}

            <button
              type="button"
              onClick={() => exportarCampanasCSV(marca, moneda, factorPeriodo, cambioPromedio)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#e6e3ec] bg-white px-3 py-1.5 text-xs font-bold text-[#0b0914] transition hover:bg-[#f4f1fc]"
            >
              <Download className="h-3.5 w-3.5 text-[#5b21b6]" />
              CSV
            </button>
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
