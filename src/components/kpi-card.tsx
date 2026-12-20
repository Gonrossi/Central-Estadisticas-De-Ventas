"use client";

import { useId } from "react";
import { ArrowDownRight, ArrowUpRight, Minus, type LucideIcon } from "lucide-react";
import { porcentaje } from "@/lib/formato";

export type TonoKpi =
  | "vermilion"
  | "magenta"
  | "flame"
  | "volt"
  | "emerald"
  | "blue"
  | "indigo"
  | "amber"
  | "rose"
  | "slate";

const ESTILOS_ICONO: Record<TonoKpi, string> = {
  vermilion: "bg-[#fff1ee] text-[#ff3b1d] ring-1 ring-[#ffd6cd]",
  magenta: "bg-[#fff0f6] text-[#ff1a6c] ring-1 ring-[#ffcce0]",
  flame: "bg-orange-50 text-[#ff6a00] ring-1 ring-orange-200/70",
  volt: "bg-[#c6ff00] text-[#0a0a0d] ring-1 ring-[#a3e635]",
  emerald: "bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/70",
  blue: "bg-blue-50 text-blue-600 ring-1 ring-blue-100",
  indigo: "bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100",
  amber: "bg-amber-50 text-amber-600 ring-1 ring-amber-200/70",
  rose: "bg-rose-50 text-rose-600 ring-1 ring-rose-100",
  slate: "bg-zinc-100 text-zinc-700 ring-1 ring-zinc-200/70",
};

const COLOR_SPARKLINE: Record<TonoKpi, string> = {
  vermilion: "#ff3b1d",
  magenta: "#ff1a6c",
  flame: "#ff6a00",
  volt: "#c6ff00",
  emerald: "#10b981",
  blue: "#2563eb",
  indigo: "#4f46e5",
  amber: "#f5b800",
  rose: "#f43f5e",
  slate: "#52525b",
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
          <stop offset="0%" stopColor={color} stopOpacity="0.26" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${gradId})`} />
      <path
        d={linea}
        fill="none"
        stroke={color}
        strokeWidth="2"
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
  invertirColor?: boolean;
  neutro?: boolean;
  icono?: LucideIcon;
  tono?: TonoKpi;
  sparkline?: number[];
  /** Tarjeta protagonista en Negro Carbón con acento Volt Lime. */
  destacada?: boolean;
}

export function KpiCard({
  titulo,
  valor,
  delta,
  subtitulo,
  invertirColor = false,
  neutro = false,
  icono: Icono,
  tono = "vermilion",
  sparkline,
  destacada = false,
}: Props) {
  const tieneDelta = typeof delta === "number" && Number.isFinite(delta);
  const positivo = (delta ?? 0) > 0.001;
  const negativo = (delta ?? 0) < -0.001;

  let badgeTono = destacada
    ? "bg-zinc-800 text-zinc-200 ring-1 ring-zinc-700"
    : "bg-zinc-100 text-zinc-600 ring-1 ring-zinc-200/70";
  if (!neutro && tieneDelta) {
    const bueno = invertirColor ? negativo : positivo;
    const malo = invertirColor ? positivo : negativo;
    if (bueno) {
      badgeTono = destacada
        ? "bg-[#c6ff00] text-[#0a0a0d] font-extrabold"
        : "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70";
    } else if (malo) {
      badgeTono = destacada
        ? "bg-[#ff3b1d]/20 text-[#ff8a75] ring-1 ring-[#ff3b1d]/40"
        : "bg-rose-50 text-rose-700 ring-1 ring-rose-200/70";
    }
  }

  const colorLinea = destacada ? "#c6ff00" : COLOR_SPARKLINE[tono];

  return (
    <div
      className={`group rounded-2xl p-4 transition-all duration-150 sm:p-5 ${
        destacada
          ? "border border-zinc-800 bg-[#0a0a0d] text-white shadow-lg shadow-black/15"
          : "card-elevated text-[#0a0a0d]"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {Icono ? (
            <span
              className={`flex h-7 w-7 items-center justify-center rounded-lg ${
                destacada
                  ? "bg-[#ff3b1d]/20 text-[#ff5a3c] ring-1 ring-[#ff3b1d]/35"
                  : ESTILOS_ICONO[tono]
              }`}
            >
              <Icono className="h-3.5 w-3.5" />
            </span>
          ) : null}
          <p
            className={`text-xs font-semibold ${
              destacada ? "text-zinc-400" : "text-zinc-500"
            }`}
          >
            {titulo}
          </p>
        </div>
        {tieneDelta ? (
          <span
            className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${badgeTono}`}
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

      <p
        className={`mt-3 text-2xl font-black tracking-tight tabular-nums ${
          destacada
            ? "text-white"
            : tono === "vermilion"
              ? "text-[#ff3b1d]"
              : "text-[#0a0a0d]"
        }`}
      >
        {valor}
      </p>

      {subtitulo || (sparkline && sparkline.length >= 2) ? (
        <div className="mt-2 flex items-end justify-between gap-2">
          <p
            className={`min-w-0 text-[11px] leading-snug tabular-nums ${
              destacada ? "text-zinc-400" : "text-zinc-500"
            }`}
          >
            {subtitulo ?? "\u00A0"}
          </p>
          {sparkline && sparkline.length >= 2 ? (
            <Sparkline datos={sparkline} color={colorLinea} />
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
