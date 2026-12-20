"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CANALES_ADS } from "@/lib/demo/datos";
import { decimal, dinero } from "@/lib/formato";
import type { Moneda, Resumen } from "@/lib/metricas";
import { NOMBRE_ADS } from "../etiquetas";
import { ContenedorGrafico } from "./contenedor-grafico";

interface Props {
  resumen: Resumen;
  moneda: Moneda;
}

export function InversionPorPlataforma({ resumen, moneda }: Props) {
  const data = CANALES_ADS.map((p) => {
    const gasto = Math.round(resumen.porAds[p].gasto);
    const valor = Math.round(resumen.porAds[p].valor);
    return {
      plataforma: NOMBRE_ADS[p],
      gasto,
      valor,
      roas: gasto > 0 ? valor / gasto : 0,
    };
  });

  return (
    <div className="card-elevated rounded-2xl p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-slate-950">
            Inversión vs. Valor atribuido por plataforma
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Conversiones reportadas por cada red publicitaria ({moneda})
          </p>
        </div>
        <div className="flex items-center gap-4 text-[11px] font-medium text-slate-600">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-slate-800" />
            Inversión
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" />
            Valor reportado
          </span>
        </div>
      </div>

      <ContenedorGrafico altura="h-64">
        <ResponsiveContainer
          width="100%"
          height="100%"
          initialDimension={{ width: 640, height: 256 }}
        >
          <BarChart data={data} margin={{ top: 6, right: 8, left: 0, bottom: 0 }} barGap={6}>
            <CartesianGrid strokeDasharray="3 3" stroke="#eef2f6" vertical={false} />
            <XAxis
              dataKey="plataforma"
              tick={{ fontSize: 12, fill: "#334155", fontWeight: 500 }}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              tick={{ fontSize: 11, fill: "#64748b" }}
              tickLine={false}
              axisLine={false}
              width={66}
              tickFormatter={(v) => dinero(Number(v), moneda, true)}
            />
            <Tooltip
              cursor={{ fill: "rgb(148 163 184 / 0.12)" }}
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const d = payload[0]?.payload as {
                  plataforma: string;
                  gasto: number;
                  valor: number;
                  roas: number;
                };
                return (
                  <div className="rounded-xl border border-slate-200 bg-slate-950/95 p-3 text-xs text-slate-100 shadow-lg">
                    <p className="font-semibold text-white">{d.plataforma}</p>
                    <div className="mt-2 space-y-1 tabular-nums">
                      <p className="flex justify-between gap-5">
                        <span className="text-slate-300">Inversión</span>
                        <span className="font-medium text-white">{dinero(d.gasto, moneda)}</span>
                      </p>
                      <p className="flex justify-between gap-5">
                        <span className="text-slate-300">Valor reportado</span>
                        <span className="font-medium text-emerald-300">
                          {dinero(d.valor, moneda)}
                        </span>
                      </p>
                      <p className="flex justify-between gap-5 border-t border-slate-800 pt-1 font-semibold">
                        <span className="text-slate-300">ROAS plataforma</span>
                        <span className="text-white">{decimal(d.roas)}x</span>
                      </p>
                    </div>
                  </div>
                );
              }}
            />
            <Bar dataKey="gasto" fill="#1e293b" radius={[6, 6, 0, 0]} maxBarSize={44} />
            <Bar dataKey="valor" fill="#10b981" radius={[6, 6, 0, 0]} maxBarSize={44} />
          </BarChart>
        </ResponsiveContainer>
      </ContenedorGrafico>
    </div>
  );
}
