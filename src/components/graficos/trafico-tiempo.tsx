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
import { compacto, fechaCorta, numero, porcentaje } from "@/lib/formato";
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
        tasa: d.sesiones > 0 ? d.conversionesWeb / d.sesiones : 0,
      })),
    [dias],
  );

  return (
    <div className="card-elevated rounded-2xl p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-slate-950">
            Sesiones web y órdenes en tienda propia
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Google Analytics 4 cruzado con órdenes de Tiendanube y Shopify
          </p>
        </div>
        <div className="flex items-center gap-4 text-[11px] font-medium text-slate-600">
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
                <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.22} />
                <stop offset="95%" stopColor="#4f46e5" stopOpacity={0.01} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#eef2f6" vertical={false} />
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
              cursor={{ stroke: "#cbd5e1", strokeWidth: 1, strokeDasharray: "3 3" }}
              content={({ active, payload, label }) => {
                if (!active || !payload?.length) return null;
                const d = payload[0]?.payload as {
                  sesiones: number;
                  conversionesWeb: number;
                  tasa: number;
                };
                return (
                  <div className="rounded-xl border border-slate-200 bg-slate-950/95 p-3 text-xs text-slate-100 shadow-lg">
                    <p className="font-semibold text-white">{label}</p>
                    <div className="mt-2 space-y-1 tabular-nums">
                      <p className="flex justify-between gap-5">
                        <span className="text-slate-300">Sesiones GA4</span>
                        <span className="font-medium text-indigo-300">{numero(d.sesiones)}</span>
                      </p>
                      <p className="flex justify-between gap-5">
                        <span className="text-slate-300">Órdenes web</span>
                        <span className="font-medium text-emerald-300">
                          {numero(d.conversionesWeb)}
                        </span>
                      </p>
                      <p className="flex justify-between gap-5 border-t border-slate-800 pt-1 font-semibold">
                        <span className="text-slate-300">Conversión</span>
                        <span className="text-white">{porcentaje(d.tasa)}</span>
                      </p>
                    </div>
                  </div>
                );
              }}
            />
            <Area
              yAxisId="izq"
              type="monotone"
              dataKey="sesiones"
              stroke="#4f46e5"
              strokeWidth={2.25}
              fill="url(#gradSesiones)"
              activeDot={{ r: 4, stroke: "#ffffff", strokeWidth: 2 }}
            />
            <Line
              yAxisId="der"
              type="monotone"
              dataKey="conversionesWeb"
              stroke="#059669"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, stroke: "#ffffff", strokeWidth: 2 }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </ContenedorGrafico>
    </div>
  );
}
