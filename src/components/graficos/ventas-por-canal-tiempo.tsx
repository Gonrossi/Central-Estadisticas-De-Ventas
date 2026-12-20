"use client";

import { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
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

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Facturación diaria por canal</h2>
          <p className="text-xs text-slate-500">
            Ingresos brutos diarios apilados en {moneda}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
          {canalesVisibles.map((c) => (
            <span key={c} className="flex items-center gap-1.5">
              <span
                className="h-2.5 w-2.5 rounded-sm"
                style={{ backgroundColor: COLOR_CANAL[c] }}
              />
              {NOMBRE_CANAL[c]}
            </span>
          ))}
        </div>
      </div>

      <ContenedorGrafico altura="h-72">
        <ResponsiveContainer
          width="100%"
          height="100%"
          initialDimension={{ width: 640, height: 288 }}
        >
          <BarChart data={serie} margin={{ top: 6, right: 8, left: 0, bottom: 0 }}>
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
              formatter={(value, name) => [
                dinero(Number(value), moneda),
                NOMBRE_CANAL[name as CanalVenta] ?? String(name),
              ]}
              contentStyle={{
                borderRadius: "0.5rem",
                borderColor: "#e2e8f0",
                fontSize: "12px",
              }}
            />
            {canalesVisibles.map((c) => (
              <Bar
                key={c}
                dataKey={c}
                stackId="ventas"
                fill={COLOR_CANAL[c]}
                radius={canalesVisibles.length === 1 ? [4, 4, 0, 0] : [0, 0, 0, 0]}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </ContenedorGrafico>
    </div>
  );
}
