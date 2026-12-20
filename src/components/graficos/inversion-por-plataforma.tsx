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
import { dinero } from "@/lib/formato";
import type { Moneda, Resumen } from "@/lib/metricas";
import { NOMBRE_ADS } from "../etiquetas";
import { ContenedorGrafico } from "./contenedor-grafico";

interface Props {
  resumen: Resumen;
  moneda: Moneda;
}

export function InversionPorPlataforma({ resumen, moneda }: Props) {
  const data = CANALES_ADS.map((p) => ({
    plataforma: NOMBRE_ADS[p],
    gasto: Math.round(resumen.porAds[p].gasto),
    valor: Math.round(resumen.porAds[p].valor),
  }));

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            Inversión vs. Valor atribuido por plataforma
          </h2>
          <p className="text-xs text-slate-500">
            Según conversiones reportadas por cada red publicitaria ({moneda})
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs text-slate-600">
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
          <BarChart data={data} margin={{ top: 6, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
            <XAxis
              dataKey="plataforma"
              tick={{ fontSize: 12, fill: "#475569" }}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              tick={{ fontSize: 11, fill: "#64748b" }}
              tickLine={false}
              axisLine={false}
              width={64}
              tickFormatter={(v) => dinero(Number(v), moneda, true)}
            />
            <Tooltip
              formatter={(value, name) => [
                dinero(Number(value), moneda),
                name === "gasto" ? "Inversión" : "Valor reportado",
              ]}
              contentStyle={{
                borderRadius: "0.5rem",
                borderColor: "#e2e8f0",
                fontSize: "12px",
              }}
            />
            <Bar dataKey="gasto" fill="#1e293b" radius={[4, 4, 0, 0]} maxBarSize={44} />
            <Bar dataKey="valor" fill="#10b981" radius={[4, 4, 0, 0]} maxBarSize={44} />
          </BarChart>
        </ResponsiveContainer>
      </ContenedorGrafico>
    </div>
  );
}
