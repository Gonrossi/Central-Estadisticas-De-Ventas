"use client";

import { useMemo } from "react";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { DiaDemo } from "@/lib/demo/datos";
import { compacto, fechaCorta, numero } from "@/lib/formato";
import { ContenedorGrafico } from "./contenedor-grafico";

interface Props {
  dias: DiaDemo[];
}

export function TraficoTiempo({ dias }: Props) {
  const serie = useMemo(
    () =>
      dias.map((d) => ({
        fecha: fechaCorta(d.fecha),
        sesiones: d.sesiones,
        conversionesWeb: d.conversionesWeb,
      })),
    [dias],
  );

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            Sesiones web y órdenes en tienda propia
          </h2>
          <p className="text-xs text-slate-500">
            Datos diarios de Google Analytics 4 cruzados con órdenes de Tiendanube y Shopify
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs text-slate-600">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-indigo-600" />
            Sesiones
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" />
            Órdenes web
          </span>
        </div>
      </div>

      <ContenedorGrafico altura="h-72">
        <ResponsiveContainer
          width="100%"
          height="100%"
          initialDimension={{ width: 640, height: 288 }}
        >
          <ComposedChart data={serie} margin={{ top: 6, right: 8, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="gradSesiones" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
            <XAxis
              dataKey="fecha"
              tick={{ fontSize: 11, fill: "#64748b" }}
              tickLine={false}
              axisLine={false}
              minTickGap={22}
            />
            <YAxis
              yAxisId="izq"
              tick={{ fontSize: 11, fill: "#64748b" }}
              tickLine={false}
              axisLine={false}
              width={48}
              tickFormatter={(v) => compacto(Number(v))}
            />
            <YAxis
              yAxisId="der"
              orientation="right"
              tick={{ fontSize: 11, fill: "#64748b" }}
              tickLine={false}
              axisLine={false}
              width={40}
            />
            <Tooltip
              formatter={(value, name) => [
                numero(Number(value)),
                name === "sesiones" ? "Sesiones" : "Órdenes web",
              ]}
              contentStyle={{
                borderRadius: "0.5rem",
                borderColor: "#e2e8f0",
                fontSize: "12px",
              }}
            />
            <Area
              yAxisId="izq"
              type="monotone"
              dataKey="sesiones"
              stroke="#4f46e5"
              strokeWidth={2}
              fill="url(#gradSesiones)"
            />
            <Line
              yAxisId="der"
              type="monotone"
              dataKey="conversionesWeb"
              stroke="#059669"
              strokeWidth={2}
              dot={false}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </ContenedorGrafico>
    </div>
  );
}
