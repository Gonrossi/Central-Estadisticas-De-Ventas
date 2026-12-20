"use client";

import { useId } from "react";
import { ArrowDownRight, ArrowUpRight, Minus, type LucideIcon } from "lucide-react";
import { porcentaje } from "@/lib/formato";

export type TonoKpi =
  | "violet"
  | "bordo"
  | "volt"
  | "emerald"
  | "blue"
  | "indigo"
  | "amber"
  | "rose"
  | "slate";

const ESTILOS_ICONO: Record<TonoKpi, string> = {
  violet: "bg-[#f3eeff] text-[#7c3aed] ring-1 ring-[#ddd6fe]",
  bordo: "bg-[#fdf2f6] text-[#881337] ring-1 ring-[#fbcfe8]",
  volt: "bg-[#c6ff00] text-[#0a0a0f] ring-1 ring-[#a3e635]",
  emerald: "bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/70",
  blue: "bg-blue-50 text-blue-600 ring-1 ring-blue-100",
  indigo: "bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100",
  amber: "bg-amber-50 text-amber-600 ring-1 ring-amber-200/70",
  rose: "bg-rose-50 text-rose-600 ring-1 ring-rose-100",
  slate: "bg-zinc-100 text-zinc-700 ring-1 ring-zinc-200/70",
};

const COLOR_SPARKLINE: Record<TonoKpi, string> = {
  violet: "#7c3aed",
  bordo: "#881337",
  volt: "#c6ff00",
  emerald: "#10b981",
  blue: "#2563eb",
  indigo: "#4f46e5",
  amber: "#f5b800",
  rose: "#9d174d",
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
  /** Tarjeta protagonista en Negro Carbón con acento Volt Lime y Violeta. */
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
  tono = "violet",
  sparkline,
  destacada = false,
}: Props) {
  const tieneDelta = typeof delta === "number" && Number.isFinite(delta);
  const positivo = (delta ?? 0) > 0.001;
  const negativo = (delta ?? 0) < -0.001;

  let badgeTono = destacada
    ? "bg-[#1f1a2e] text-zinc-200 ring-1 ring-[#352c4d]"
    : "bg-[#f2eff7] text-[#524c63] ring-1 ring-[#e6e3ec]";
  if (!neutro && tieneDelta) {
    const bueno = invertirColor ? negativo : positivo;
    const malo = invertirColor ? positivo : negativo;
    if (bueno) {
      badgeTono = destacada
        ? "bg-[#c6ff00] text-[#0a0a0f] font-extrabold"
        : "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70";
    } else if (malo) {
      badgeTono = destacada
        ? "bg-[#881337]/40 text-pink-200 ring-1 ring-[#9d174d]/60"
        : "bg-[#fdf2f6] text-[#881337] ring-1 ring-[#fbcfe8]";
    }
  }

  const colorLinea = destacada ? "#c6ff00" : COLOR_SPARKLINE[tono];

  return (
    <div
      className={`group rounded-2xl p-4 transition-all duration-150 sm:p-5 ${
        destacada
          ? "border border-[#2d2640] bg-[#0a0a0f] text-white shadow-lg shadow-[#16141f]/25"
          : "card-elevated text-[#0a0a0f]"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {Icono ? (
            <span
              className={`flex h-7 w-7 items-center justify-center rounded-lg ${
                destacada
                  ? "bg-[#7c3aed]/25 text-[#c084fc] ring-1 ring-[#7c3aed]/40"
                  : ESTILOS_ICONO[tono]
              }`}
            >
              <Icono className="h-3.5 w-3.5" />
            </span>
          ) : null}
          <p
            className={`text-xs font-semibold ${
              destacada ? "text-[#b4aec7]" : "text-[#716b82]"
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
            : tono === "violet"
              ? "text-[#7c3aed]"
              : "text-[#0a0a0f]"
        }`}
      >
        {valor}
      </p>

      {subtitulo || (sparkline && sparkline.length >= 2) ? (
        <div className="mt-2 flex items-end justify-between gap-2">
          <p
            className={`min-w-0 text-[11px] leading-snug tabular-nums ${
              destacada ? "text-[#b4aec7]" : "text-[#716b82]"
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
