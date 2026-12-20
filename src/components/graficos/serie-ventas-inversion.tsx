"use client";

import { useMemo, useState } from "react";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CANALES_ADS, CANALES_VENTA, type DiaDemo } from "@/lib/demo/datos";
import { convertir, type Moneda } from "@/lib/metricas";
import { decimal, dinero, fechaCorta, numero } from "@/lib/formato";
import { ContenedorGrafico } from "./contenedor-grafico";

interface Props {
  dias: DiaDemo[];
  moneda: Moneda;
}

type ModoSerie = "flujo" | "mer";

export function SerieVentasInversion({ dias, moneda }: Props) {
  const [modo, setModo] = useState<ModoSerie>("flujo");

  const { serie, merPromedio } = useMemo(() => {
    const puntos = dias.map((d) => {
      const facturacion = CANALES_VENTA.reduce(
        (s, c) => s + convertir(d.ventas[c].bruto, d, moneda),
        0,
      );
      const inversion = CANALES_ADS.reduce(
        (s, c) => s + convertir(d.ads[c].gasto, d, moneda),
        0,
      );
      const ordenes = CANALES_VENTA.reduce((s, c) => s + d.ventas[c].ordenes, 0);
      return {
        fecha: fechaCorta(d.fecha),
        facturacion: Math.round(facturacion),
        inversion: Math.round(inversion),
        ordenes,
        mer: inversion > 0 ? Number((facturacion / inversion).toFixed(2)) : 0,
      };
    });
    const sumaFact = puntos.reduce((s, p) => s + p.facturacion, 0);
    const sumaInv = puntos.reduce((s, p) => s + p.inversion, 0);
    return {
      serie: puntos,
      merPromedio: sumaInv > 0 ? sumaFact / sumaInv : 0,
    };
  }, [dias, moneda]);

  return (
    <div className="card-elevated rounded-2xl p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-slate-950">
            {modo === "flujo"
              ? "Ventas totales vs. Inversión publicitaria"
              : "Eficiencia diaria — MER global"}
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            {modo === "flujo"
              ? `Correlación diaria entre facturación total e inversión en anuncios (${moneda})`
              : `Cuántos ${moneda} facturaste por cada ${moneda} invertido en publicidad (promedio: ${decimal(merPromedio)}x)`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div
            className="inline-flex rounded-xl border border-slate-200 bg-slate-100/80 p-0.5"
            role="group"
            aria-label="Modo del gráfico"
          >
            <button
              type="button"
              onClick={() => setModo("flujo")}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                modo === "flujo"
                  ? "bg-white text-slate-950 shadow-xs"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              Ventas vs. Ads
            </button>
            <button
              type="button"
              onClick={() => setModo("mer")}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                modo === "mer"
                  ? "bg-white text-slate-950 shadow-xs"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              MER diario
            </button>
          </div>
        </div>
      </div>

      {/* Leyenda */}
      <div className="mb-3 flex flex-wrap items-center gap-4 text-[11px] font-medium text-slate-600">
        {modo === "flujo" ? (
          <>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-blue-600" />
              Facturación bruta
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
              Inversión Ads
            </span>
          </>
        ) : (
          <>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-indigo-600" />
              MER diario
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-0.5 w-4 border-t-2 border-dashed border-slate-400" />
              Promedio del período ({decimal(merPromedio)}x)
            </span>
          </>
        )}
      </div>

      <ContenedorGrafico altura="h-72">
        <ResponsiveContainer
          width="100%"
          height="100%"
          initialDimension={{ width: 640, height: 288 }}
        >
          <ComposedChart data={serie} margin={{ top: 8, right: 10, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="gradFacturacion" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#2563eb" stopOpacity={0.22} />
                <stop offset="95%" stopColor="#2563eb" stopOpacity={0.01} />
              </linearGradient>
              <linearGradient id="gradMer" x1="0" y1="0" x2="0" y2="1">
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
              minTickGap={24}
            />
            <YAxis
              tick={{ fontSize: 11, fill: "#64748b" }}
              tickLine={false}
              axisLine={false}
              width={modo === "flujo" ? 68 : 44}
              tickFormatter={(v) =>
                modo === "flujo" ? dinero(Number(v), moneda, true) : `${Number(v).toFixed(1)}x`
              }
            />
            <Tooltip
              cursor={{ stroke: "#cbd5e1", strokeWidth: 1, strokeDasharray: "3 3" }}
              content={({ active, payload, label }) => {
                if (!active || !payload?.length) return null;
                const punto = payload[0]?.payload as {
                  facturacion: number;
                  inversion: number;
                  ordenes: number;
                  mer: number;
                };
                return (
                  <div className="rounded-xl border border-slate-200 bg-slate-950/95 p-3 text-xs text-slate-100 shadow-lg">
                    <p className="font-semibold text-white">{label}</p>
                    <div className="mt-2 space-y-1.5 tabular-nums">
                      <p className="flex items-center justify-between gap-5">
                        <span className="flex items-center gap-1.5 text-slate-300">
                          <span className="h-2 w-2 rounded-full bg-blue-400" />
                          Facturación
                        </span>
                        <span className="font-semibold text-white">
                          {dinero(punto.facturacion, moneda)}
                        </span>
                      </p>
                      <p className="flex items-center justify-between gap-5">
                        <span className="flex items-center gap-1.5 text-slate-300">
                          <span className="h-2 w-2 rounded-full bg-amber-400" />
                          Inversión Ads
                        </span>
                        <span className="font-medium text-amber-300">
                          {dinero(punto.inversion, moneda)}
                        </span>
                      </p>
                      <p className="flex items-center justify-between gap-5">
                        <span className="text-slate-400">Órdenes pagadas</span>
                        <span className="font-medium text-slate-200">
                          {numero(punto.ordenes)}
                        </span>
                      </p>
                      <p className="flex items-center justify-between gap-5 border-t border-slate-800 pt-1.5">
                        <span className="text-slate-300">MER del día</span>
                        <span className="font-bold text-indigo-300">
                          {decimal(punto.mer)}x
                        </span>
                      </p>
                    </div>
                  </div>
                );
              }}
            />

            {modo === "flujo" ? (
              <>
                <Area
                  type="monotone"
                  dataKey="facturacion"
                  stroke="#2563eb"
                  strokeWidth={2.25}
                  fill="url(#gradFacturacion)"
                  activeDot={{ r: 4.5, strokeWidth: 2, stroke: "#ffffff" }}
                />
                <Line
                  type="monotone"
                  dataKey="inversion"
                  stroke="#f59e0b"
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 4, strokeWidth: 2, stroke: "#ffffff" }}
                />
              </>
            ) : (
              <>
                <ReferenceLine
                  y={merPromedio}
                  stroke="#94a3b8"
                  strokeDasharray="4 4"
                  strokeWidth={1.5}
                />
                <Area
                  type="monotone"
                  dataKey="mer"
                  stroke="#4f46e5"
                  strokeWidth={2.25}
                  fill="url(#gradMer)"
                  activeDot={{ r: 4.5, strokeWidth: 2, stroke: "#ffffff" }}
                />
              </>
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </ContenedorGrafico>
    </div>
  );
}
