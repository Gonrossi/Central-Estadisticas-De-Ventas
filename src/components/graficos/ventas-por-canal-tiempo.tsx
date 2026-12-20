"use client";

import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CANALES_VENTA, type CanalVenta, type DiaDemo } from "@/lib/demo/datos";
import { convertir, type Moneda } from "@/lib/metricas";
import { dinero, fechaCorta } from "@/lib/formato";
import { COLOR_CANAL, NOMBRE_CANAL } from "../etiquetas";
import { ContenedorGrafico } from "./contenedor-grafico";

interface Props {
  dias: DiaDemo[];
  moneda: Moneda;
  canalActivo: CanalVenta | "todos";
}

export function VentasPorCanalTiempo({ dias, moneda, canalActivo }: Props) {
  const [vista, setVista] = useState<"apilado" | "lineas">("apilado");
  const canalesVisibles = canalActivo === "todos" ? CANALES_VENTA : [canalActivo];

  const serie = useMemo(
    () =>
      dias.map((d) => ({
        fecha: fechaCorta(d.fecha),
        mercadolibre: Math.round(convertir(d.ventas.mercadolibre.bruto, d, moneda)),
        tiendanube: Math.round(convertir(d.ventas.tiendanube.bruto, d, moneda)),
        shopify: Math.round(convertir(d.ventas.shopify.bruto, d, moneda)),
      })),
    [dias, moneda],
  );

  const renderTooltip = ({
    active,
    payload,
    label,
  }: {
    active?: boolean;
    payload?: ReadonlyArray<{ dataKey?: unknown; value?: unknown; color?: string }>;
    label?: string | number;
  }) => {
    if (!active || !payload?.length) return null;
    const total = payload.reduce((s, p) => s + Number(p.value ?? 0), 0);
    return (
      <div className="rounded-xl border border-slate-200 bg-slate-950/95 p-3 text-xs text-slate-100 shadow-lg">
        <p className="font-semibold text-white">{label}</p>
        <div className="mt-2 space-y-1 tabular-nums">
          {payload.map((entry) => {
            const key = String(entry.dataKey) as CanalVenta;
            return (
              <p key={key} className="flex items-center justify-between gap-5">
                <span className="flex items-center gap-1.5 text-slate-300">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: entry.color }}
                  />
                  {NOMBRE_CANAL[key] ?? key}
                </span>
                <span className="font-medium text-white">
                  {dinero(Number(entry.value ?? 0), moneda)}
                </span>
              </p>
            );
          })}
          {payload.length > 1 ? (
            <p className="flex items-center justify-between gap-5 border-t border-slate-800 pt-1.5 font-semibold">
              <span className="text-slate-300">Total del día</span>
              <span className="text-white">{dinero(total, moneda)}</span>
            </p>
          ) : null}
        </div>
      </div>
    );
  };

  return (
    <div className="card-elevated rounded-2xl p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-slate-950">Facturación diaria por canal</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Ingresos brutos diarios en {moneda}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium text-slate-600">
            {canalesVisibles.map((c) => (
              <span key={c} className="flex items-center gap-1.5">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: COLOR_CANAL[c] }}
                />
                {NOMBRE_CANAL[c]}
              </span>
            ))}
          </div>

          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100/80 p-0.5">
            <button
              type="button"
              onClick={() => setVista("apilado")}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                vista === "apilado"
                  ? "bg-white text-slate-950 shadow-xs"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              Apilado
            </button>
            <button
              type="button"
              onClick={() => setVista("lineas")}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                vista === "lineas"
                  ? "bg-white text-slate-950 shadow-xs"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              Tendencia
            </button>
          </div>
        </div>
      </div>

      <ContenedorGrafico altura="h-72">
        <ResponsiveContainer
          width="100%"
          height="100%"
          initialDimension={{ width: 640, height: 288 }}
        >
          {vista === "apilado" ? (
            <BarChart data={serie} margin={{ top: 6, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eef2f6" vertical={false} />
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
                width={66}
                tickFormatter={(v) => dinero(Number(v), moneda, true)}
              />
              <Tooltip content={renderTooltip} cursor={{ fill: "rgb(148 163 184 / 0.12)" }} />
              {canalesVisibles.map((c, idx) => (
                <Bar
                  key={c}
                  dataKey={c}
                  stackId="ventas"
                  fill={COLOR_CANAL[c]}
                  radius={
                    idx === canalesVisibles.length - 1 ? [4, 4, 0, 0] : [0, 0, 0, 0]
                  }
                />
              ))}
            </BarChart>
          ) : (
            <LineChart data={serie} margin={{ top: 6, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eef2f6" vertical={false} />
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
                width={66}
                tickFormatter={(v) => dinero(Number(v), moneda, true)}
              />
              <Tooltip content={renderTooltip} />
              {canalesVisibles.map((c) => (
                <Line
                  key={c}
                  type="monotone"
                  dataKey={c}
                  stroke={COLOR_CANAL[c]}
                  strokeWidth={2.25}
                  dot={false}
                  activeDot={{ r: 4, stroke: "#ffffff", strokeWidth: 2 }}
                />
              ))}
            </LineChart>
          )}
        </ResponsiveContainer>
      </ContenedorGrafico>
    </div>
  );
}
