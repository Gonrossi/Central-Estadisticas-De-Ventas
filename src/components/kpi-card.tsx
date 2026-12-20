"use client";

import { useId } from "react";
import { ArrowDownRight, ArrowUpRight, Minus, type LucideIcon } from "lucide-react";
import { porcentaje } from "@/lib/formato";

export type TonoKpi = "blue" | "emerald" | "indigo" | "amber" | "rose" | "slate";

const ESTILOS_ICONO: Record<TonoKpi, string> = {
  blue: "bg-blue-50 text-blue-600 ring-1 ring-blue-100",
  emerald: "bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100",
  indigo: "bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100",
  amber: "bg-amber-50 text-amber-600 ring-1 ring-amber-100",
  rose: "bg-rose-50 text-rose-600 ring-1 ring-rose-100",
  slate: "bg-slate-100 text-slate-700 ring-1 ring-slate-200/70",
};

const COLOR_SPARKLINE: Record<TonoKpi, string> = {
  blue: "#2563eb",
  emerald: "#059669",
  indigo: "#4f46e5",
  amber: "#d97706",
  rose: "#e11d48",
  slate: "#475569",
};

function Sparkline({ datos, color }: { datos: number[]; color: string }) {
  const gradId = useId();
  if (datos.length < 2) return null;

  const w = 88;
  const h = 30;
  const pad = 2;
  const min = Math.min(...datos);
  const max = Math.max(...datos);
  const rango = max - min || 1;

  const puntos = datos.map((v, i) => {
    const x = pad + (i / (datos.length - 1)) * (w - pad * 2);
    const y = h - pad - ((v - min) / rango) * (h - pad * 2);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });

  const linea = `M ${puntos.join(" L ")}`;
  const area = `${linea} L ${(w - pad).toFixed(1)},${h} L ${pad},${h} Z`;

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className="h-6 w-16 shrink-0 overflow-visible"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.22" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${gradId})`} />
      <path
        d={linea}
        fill="none"
        stroke={color}
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

interface Props {
  titulo: string;
  valor: string;
  delta?: number | null;
  subtitulo?: string;
  /** Si true, una variación negativa se muestra en verde (ej. CPC). */
  invertirColor?: boolean;
  /** Si true, la variación se muestra neutra (ej. inversión publicitaria). */
  neutro?: boolean;
  icono?: LucideIcon;
  tono?: TonoKpi;
  sparkline?: number[];
}

export function KpiCard({
  titulo,
  valor,
  delta,
  subtitulo,
  invertirColor = false,
  neutro = false,
  icono: Icono,
  tono = "blue",
  sparkline,
}: Props) {
  const tieneDelta = typeof delta === "number" && Number.isFinite(delta);
  const positivo = (delta ?? 0) > 0.001;
  const negativo = (delta ?? 0) < -0.001;

  let badgeTono = "bg-slate-100 text-slate-600 ring-1 ring-slate-200/70";
  if (!neutro && tieneDelta) {
    const bueno = invertirColor ? negativo : positivo;
    const malo = invertirColor ? positivo : negativo;
    if (bueno) badgeTono = "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70";
    else if (malo) badgeTono = "bg-rose-50 text-rose-700 ring-1 ring-rose-200/70";
  }

  return (
    <div className="card-elevated group rounded-2xl p-4 transition-all duration-150 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {Icono ? (
            <span
              className={`flex h-7 w-7 items-center justify-center rounded-lg ${ESTILOS_ICONO[tono]}`}
            >
              <Icono className="h-3.5 w-3.5" />
            </span>
          ) : null}
          <p className="text-xs font-medium text-slate-500">{titulo}</p>
        </div>
        {tieneDelta ? (
          <span
            className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${badgeTono}`}
            title="Variación frente al período inmediato anterior"
          >
            {positivo ? (
              <ArrowUpRight className="h-3 w-3" />
            ) : negativo ? (
              <ArrowDownRight className="h-3 w-3" />
            ) : (
              <Minus className="h-3 w-3" />
            )}
            {positivo ? "+" : ""}
            {porcentaje(delta!)}
          </span>
        ) : null}
      </div>

      <p className="mt-3 text-2xl font-bold tracking-tight text-slate-950 tabular-nums">
        {valor}
      </p>

      {subtitulo || (sparkline && sparkline.length >= 2) ? (
        <div className="mt-2 flex items-end justify-between gap-2">
          <p className="min-w-0 text-[11px] leading-snug text-slate-500 tabular-nums">
            {subtitulo ?? "\u00A0"}
          </p>
          {sparkline && sparkline.length >= 2 ? (
            <Sparkline datos={sparkline} color={COLOR_SPARKLINE[tono]} />
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
