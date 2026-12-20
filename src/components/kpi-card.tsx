"use client";

import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { porcentaje } from "@/lib/formato";

interface Props {
  titulo: string;
  valor: string;
  delta?: number | null;
  subtitulo?: string;
  /** Si true, una variación negativa se muestra en verde (ej. CPC). */
  invertirColor?: boolean;
  /** Si true, la variación se muestra neutra (ej. inversión publicitaria). */
  neutro?: boolean;
}

export function KpiCard({
  titulo,
  valor,
  delta,
  subtitulo,
  invertirColor = false,
  neutro = false,
}: Props) {
  const tieneDelta = typeof delta === "number" && Number.isFinite(delta);
  const positivo = (delta ?? 0) > 0.001;
  const negativo = (delta ?? 0) < -0.001;

  let tono = "bg-slate-100 text-slate-600";
  if (!neutro && tieneDelta) {
    const bueno = invertirColor ? negativo : positivo;
    const malo = invertirColor ? positivo : negativo;
    if (bueno) tono = "bg-emerald-50 text-emerald-700";
    else if (malo) tono = "bg-rose-50 text-rose-700";
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs transition-colors hover:border-slate-300">
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-medium text-slate-500">{titulo}</p>
        {tieneDelta ? (
          <span
            className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[11px] font-medium tabular-nums ${tono}`}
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
      <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">
        {valor}
      </p>
      {subtitulo ? (
        <p className="mt-1 text-xs text-slate-500 tabular-nums">{subtitulo}</p>
      ) : null}
    </div>
  );
}
