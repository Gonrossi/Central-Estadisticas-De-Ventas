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
import { CANALES_ADS, CANALES_VENTA, type DiaDemo } from "@/lib/demo/datos";
import { convertir, type Moneda } from "@/lib/metricas";
import { decimal, dinero, fechaCorta } from "@/lib/formato";
import { ContenedorGrafico } from "./contenedor-grafico";

interface Props {
  dias: DiaDemo[];
  moneda: Moneda;
}

export function SerieVentasInversion({ dias, moneda }: Props) {
  const serie = useMemo(
    () =>
      dias.map((d) => {
        const facturacion = CANALES_VENTA.reduce(
          (s, c) => s + convertir(d.ventas[c].bruto, d, moneda),
          0,
        );
        const inversion = CANALES_ADS.reduce(
          (s, c) => s + convertir(d.ads[c].gasto, d, moneda),
          0,
        );
        return {
          fecha: fechaCorta(d.fecha),
          facturacion: Math.round(facturacion),
          inversion: Math.round(inversion),
          mer: inversion > 0 ? facturacion / inversion : 0,
        };
      }),
    [dias, moneda],
  );

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            Ventas totales vs. Inversión publicitaria
          </h2>
          <p className="text-xs text-slate-500">
            Evolución diaria combinada ({moneda}) · correlación de gasto con facturación total
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs text-slate-600">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-blue-600" />
            Facturación
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
            Inversión Ads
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
              <linearGradient id="gradFacturacion" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#2563eb" stopOpacity={0.22} />
                <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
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
              tick={{ fontSize: 11, fill: "#64748b" }}
              tickLine={false}
              axisLine={false}
              width={64}
              tickFormatter={(v) => dinero(Number(v), moneda, true)}
            />
            <Tooltip
              content={({ active, payload, label }) => {
                if (!active || !payload?.length) return null;
                const punto = payload[0]?.payload as {
                  facturacion: number;
                  inversion: number;
                  mer: number;
                };
                return (
                  <div className="rounded-lg border border-slate-200 bg-white p-3 text-xs shadow-md">
                    <p className="font-semibold text-slate-900">{label}</p>
                    <div className="mt-1.5 space-y-1 tabular-nums">
                      <p className="flex justify-between gap-4">
                        <span className="text-slate-500">Facturación:</span>
                        <span className="font-medium text-blue-700">
                          {dinero(punto.facturacion, moneda)}
                        </span>
                      </p>
                      <p className="flex justify-between gap-4">
                        <span className="text-slate-500">Inversión Ads:</span>
                        <span className="font-medium text-amber-600">
                          {dinero(punto.inversion, moneda)}
                        </span>
                      </p>
                      <p className="flex justify-between gap-4 border-t border-slate-100 pt-1">
                        <span className="text-slate-500">MER del día:</span>
                        <span className="font-semibold text-slate-900">
                          {decimal(punto.mer)}x
                        </span>
                      </p>
                    </div>
                  </div>
                );
              }}
            />
            <Area
              type="monotone"
              dataKey="facturacion"
              stroke="#2563eb"
              strokeWidth={2}
              fill="url(#gradFacturacion)"
              activeDot={{ r: 4 }}
            />
            <Line
              type="monotone"
              dataKey="inversion"
              stroke="#f59e0b"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4 }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </ContenedorGrafico>
    </div>
  );
}
