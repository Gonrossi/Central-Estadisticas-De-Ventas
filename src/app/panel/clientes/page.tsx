"use client";

import { useMemo, useState } from "react";
import { Award, Repeat, Sparkles, UserPlus, Users } from "lucide-react";
import { usePanel } from "@/components/contexto-panel";
import { KpiCard } from "@/components/kpi-card";
import { decimal, dinero, numero, porcentaje } from "@/lib/formato";
import { variacion } from "@/lib/metricas";

const MESES_COHORTE = ["Jul 26", "Ago 26", "Sep 26", "Oct 26", "Nov 26", "Dic 26"];
const RETENCION_BASE = [
  [1.0, 0.34, 0.25, 0.21, 0.18, 0.16],
  [1.0, 0.36, 0.27, 0.22, 0.19, null],
  [1.0, 0.38, 0.29, 0.24, null, null],
  [1.0, 0.41, 0.31, null, null, null],
  [1.0, 0.44, null, null, null, null],
  [1.0, null, null, null, null, null],
];

export default function PaginaClientes() {
  const { marca, resumenActual, resumenAnterior, moneda } = usePanel();
  const [modoCohorte, setModoCohorte] = useState<"pct" | "ltv">("pct");

  const metricas = useMemo(() => {
    const tasaRecompra = marca.id === "casa-botanica" ? 0.39 : 0.32;
    const tasaRecompraAnt = tasaRecompra - 0.024;
    const ordenesNuevas = Math.max(1, Math.round(resumenActual.ordenes * (1 - tasaRecompra)));
    const ordenesRecurrentes = Math.max(0, resumenActual.ordenes - ordenesNuevas);
    const ordenesNuevasAnt = Math.max(1, Math.round(resumenAnterior.ordenes * (1 - tasaRecompraAnt)));

    const cac = ordenesNuevas > 0 ? resumenActual.inversion / ordenesNuevas : 0;
    const cacAnt = ordenesNuevasAnt > 0 ? resumenAnterior.inversion / ordenesNuevasAnt : 0;

    // LTV estimado a 180 días en base al ticket promedio y frecuencia de compra por cohorte.
    const comprasPromedio180d = 1 + tasaRecompra * 2.35;
    const ltv = resumenActual.ticket * comprasPromedio180d;
    const ltvAnt = resumenAnterior.ticket * (1 + tasaRecompraAnt * 2.25);

    const ratioLtvCac = cac > 0 ? ltv / cac : 0;
    const ratioLtvCacAnt = cacAnt > 0 ? ltvAnt / cacAnt : 0;

    const factorMarca = marca.id === "casa-botanica" ? 1.09 : 1.0;

    const cohortes = MESES_COHORTE.map((mes, idx) => {
      const clientesIniciales = Math.round((ordenesNuevas / 1.1) * (0.84 + idx * 0.05));
      const celdas = RETENCION_BASE[idx].map((val, col) => {
        if (val === null) return null;
        const pct = col === 0 ? 1 : Math.min(0.65, val * factorMarca);
        const ltvAcum = resumenActual.ticket * (1 + col * pct * 1.15);
        return { pct, ltvAcum };
      });
      return { mes, clientesIniciales, celdas };
    });

    const ingresoRecurrente = resumenActual.facturacion * (tasaRecompra * 1.08);
    const ingresoNuevo = Math.max(0, resumenActual.facturacion - ingresoRecurrente);

    return {
      tasaRecompra,
      tasaRecompraAnt,
      ordenesNuevas,
      ordenesRecurrentes,
      cac,
      cacAnt,
      ltv,
      ltvAnt,
      ratioLtvCac,
      ratioLtvCacAnt,
      cohortes,
      ingresoNuevo,
      ingresoRecurrente,
    };
  }, [marca.id, resumenActual, resumenAnterior]);

  function estiloCelda(pct: number, esMes0: boolean): string {
    if (esMes0) return "bg-[#0b0914] text-white font-black";
    if (pct >= 0.4) return "bg-[#5b21b6] text-white font-extrabold";
    if (pct >= 0.3) return "bg-[#5b21b6]/75 text-white font-bold";
    if (pct >= 0.22) return "bg-[#5b21b6]/40 text-[#0b0914] font-bold";
    return "bg-[#f4f1fc] text-[#3f3b4d] font-semibold";
  }

  return (
    <div className="space-y-5">
      {/* KPIs de LTV, CAC y Retención */}
      <section className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          titulo="LTV promedio (180D)"
          valor={dinero(metricas.ltv, moneda)}
          delta={variacion(metricas.ltv, metricas.ltvAnt)}
          subtitulo="Valor acumulado por cliente"
          icono={Award}
          tono="mint"
          destacada
        />
        <KpiCard
          titulo="CAC combinado"
          valor={dinero(metricas.cac, moneda)}
          delta={variacion(metricas.cac, metricas.cacAnt)}
          subtitulo={`${numero(metricas.ordenesNuevas)} clientes nuevos`}
          icono={UserPlus}
          tono="teal"
          invertirColor
        />
        <KpiCard
          titulo="Ratio LTV / CAC"
          valor={`${decimal(metricas.ratioLtvCac)}x`}
          delta={variacion(metricas.ratioLtvCac, metricas.ratioLtvCacAnt)}
          subtitulo="Benchmark saludable: ≥ 3,0x"
          icono={Users}
          tono="violet"
        />
        <KpiCard
          titulo="Tasa de recompra"
          valor={porcentaje(metricas.tasaRecompra)}
          delta={variacion(metricas.tasaRecompra, metricas.tasaRecompraAnt)}
          subtitulo={`${numero(metricas.ordenesRecurrentes)} órdenes recurrentes`}
          icono={Repeat}
          tono="emerald"
        />
      </section>

      {/* Matriz Heatmap de Cohortes de Retención */}
      <section className="card-elevated rounded-2xl p-4 sm:p-5">
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-[#0b0914]">
              Matriz de cohortes de retención y LTV acumulado
            </h2>
            <p className="mt-0.5 text-xs text-[#70688a]">
              Seguimiento mensual de qué porcentaje de clientes vuelve a comprar tras su primera
              orden (estilo Triple Whale / Polar)
            </p>
          </div>

          <div className="inline-flex rounded-xl border border-[#e6e3ec] bg-[#f2eff7] p-0.5">
            <button
              type="button"
              onClick={() => setModoCohorte("pct")}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                modoCohorte === "pct"
                  ? "bg-[#5b21b6] text-white shadow-xs"
                  : "text-[#70688a] hover:text-[#0b0914]"
              }`}
            >
              % Retención
            </button>
            <button
              type="button"
              onClick={() => setModoCohorte("ltv")}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                modoCohorte === "ltv"
                  ? "bg-[#0b0914] text-[#00e5a0] shadow-xs"
                  : "text-[#70688a] hover:text-[#0b0914]"
              }`}
            >
              LTV acumulado ({moneda})
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-separate border-spacing-1.5 text-xs tabular-nums">
            <thead>
              <tr className="text-[11px] font-bold text-[#70688a]">
                <th className="py-1 text-left">Cohorte</th>
                <th className="py-1 text-right pr-2">Nuevos</th>
                <th className="py-1 text-center">Mes 0</th>
                <th className="py-1 text-center">Mes 1</th>
                <th className="py-1 text-center">Mes 2</th>
                <th className="py-1 text-center">Mes 3</th>
                <th className="py-1 text-center">Mes 4</th>
                <th className="py-1 text-center">Mes 5</th>
              </tr>
            </thead>
            <tbody>
              {metricas.cohortes.map((fila) => (
                <tr key={fila.mes}>
                  <td className="py-1.5 font-extrabold text-[#0b0914]">{fila.mes}</td>
                  <td className="py-1.5 pr-2 text-right font-semibold text-[#524c63]">
                    {numero(fila.clientesIniciales)}
                  </td>
                  {fila.celdas.map((celda, idx) => (
                    <td key={idx} className="p-0">
                      {celda ? (
                        <div
                          className={`rounded-lg px-2 py-2 text-center text-[11px] ${estiloCelda(celda.pct, idx === 0)}`}
                        >
                          {modoCohorte === "pct"
                            ? porcentaje(celda.pct)
                            : dinero(celda.ltvAcum, moneda, true)}
                        </div>
                      ) : (
                        <div className="rounded-lg bg-slate-50 px-2 py-2 text-center text-[11px] text-slate-300">
                          —
                        </div>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Mix Nuevos vs Recurrentes + Recomendación accionable */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="card-elevated rounded-2xl p-4 sm:p-5 lg:col-span-7">
          <h3 className="text-sm font-bold text-[#0b0914]">
            Ingresos de clientes nuevos vs. recurrentes ({moneda})
          </h3>
          <p className="mt-0.5 text-xs text-[#70688a]">
            Equilibrio entre adquisición paga y monetización de base propia
          </p>

          <div className="mt-4 flex h-4 overflow-hidden rounded-full bg-[#f2eff7]">
            <div
              className="bg-[#5b21b6]"
              style={{
                width: `${(metricas.ingresoNuevo / Math.max(1, resumenActual.facturacion)) * 100}%`,
              }}
            />
            <div
              className="bg-[#00e5a0]"
              style={{
                width: `${(metricas.ingresoRecurrente / Math.max(1, resumenActual.facturacion)) * 100}%`,
              }}
            />
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 tabular-nums">
            <div className="rounded-xl border border-[#e8e5f2] bg-[#f9f8fc] p-3.5">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#5b21b6]">
                <span className="h-2 w-2 rounded-full bg-[#5b21b6]" />
                Clientes nuevos
              </span>
              <p className="mt-1 text-lg font-black text-[#0b0914]">
                {dinero(metricas.ingresoNuevo, moneda, true)}
              </p>
              <p className="text-[11px] text-[#70688a]">
                {numero(metricas.ordenesNuevas)} órdenes · adquisición
              </p>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-800">
                <span className="h-2 w-2 rounded-full bg-[#00c48c]" />
                Clientes recurrentes
              </span>
              <p className="mt-1 text-lg font-black text-emerald-950">
                {dinero(metricas.ingresoRecurrente, moneda, true)}
              </p>
              <p className="text-[11px] text-emerald-700">
                {numero(metricas.ordenesRecurrentes)} órdenes · costo CAC $0
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-[#2a2245] bg-[#0b0914] p-5 text-white lg:col-span-5">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#5b21b6]/40 px-2.5 py-1 text-[10px] font-extrabold text-[#00e5a0] ring-1 ring-[#6d28d9]/60">
              <Sparkles className="h-3 w-3" />
              OPORTUNIDAD DE RETENCIÓN
            </span>
            <h3 className="mt-3 text-base font-black tracking-tight">
              Subir la recompra de Mes 1 al 45% suma margen sin pagar más Ads
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[#b7b0ce]">
              Conectando <strong>Klaviyo</strong> o <strong>Tiendanube</strong> con flows de
              post-compra a los 21 días podés capturar una segunda compra antes de que el cliente
              vuelva al marketplace y pague comisión completa.
            </p>
          </div>
          <div className="mt-4 rounded-xl border border-[#241e3b] bg-[#161226] p-3 text-xs tabular-nums">
            <span className="text-[#8e86a8]">Impacto estimado (+5 pts recompra): </span>
            <strong className="text-[#00e5a0]">
              +{dinero(resumenActual.facturacion * 0.06, moneda, true)} / {moneda}
            </strong>
          </div>
        </div>
      </section>
    </div>
  );
}
