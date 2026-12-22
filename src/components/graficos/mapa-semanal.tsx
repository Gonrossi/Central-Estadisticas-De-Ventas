"use client";

import { useMemo, useState } from "react";
import { CANALES_ADS, CANALES_VENTA, type DiaDemo } from "@/lib/demo/datos";
import { convertir, type Moneda } from "@/lib/metricas";
import { dinero, numero, porcentaje } from "@/lib/formato";

interface Props {
  dias: DiaDemo[];
  moneda: Moneda;
}

const NOMBRES_DIA = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
const INDICE_LUN_DOM = [1, 2, 3, 4, 5, 6, 0];

type MetricaSemana = "ventas" | "ordenes" | "ads";

export function MapaSemanal({ dias, moneda }: Props) {
  const [metrica, setMetrica] = useState<MetricaSemana>("ventas");

  const { filas, promedio, diaPico } = useMemo(() => {
    const acum = Array.from({ length: 7 }, () => ({
      ventas: 0,
      ordenes: 0,
      ads: 0,
      conteo: 0,
    }));

    for (const d of dias) {
      const dow = new Date(`${d.fecha}T12:00:00Z`).getUTCDay();
      const idx = INDICE_LUN_DOM.indexOf(dow);
      if (idx < 0) continue;
      acum[idx].ventas += CANALES_VENTA.reduce(
        (s, c) => s + convertir(d.ventas[c].bruto, d, moneda),
        0,
      );
      acum[idx].ordenes += CANALES_VENTA.reduce((s, c) => s + d.ventas[c].ordenes, 0);
      acum[idx].ads += CANALES_ADS.reduce(
        (s, c) => s + convertir(d.ads[c].gasto, d, moneda),
        0,
      );
      acum[idx].conteo += 1;
    }

    const promediosDia = acum.map((a, i) => {
      const n = Math.max(1, a.conteo);
      return {
        dia: NOMBRES_DIA[i],
        ventas: a.ventas / n,
        ordenes: a.ordenes / n,
        ads: a.ads / n,
      };
    });

    const valores = promediosDia.map((p) => p[metrica]);
    const max = Math.max(1, ...valores);
    const prom = valores.reduce((s, v) => s + v, 0) / Math.max(1, valores.length);
    const mejor = promediosDia.reduce((m, f) => (f[metrica] > m[metrica] ? f : m), promediosDia[0]);

    return {
      filas: promediosDia.map((p) => ({
        ...p,
        valor: p[metrica],
        ratioMax: p[metrica] / max,
        deltaVsProm: prom > 0 ? (p[metrica] - prom) / prom : 0,
      })),
      promedio: prom,
      diaPico: mejor.dia,
    };
  }, [dias, moneda, metrica]);

  const formatear = (v: number) =>
    metrica === "ordenes" ? `${numero(Math.round(v))} órd.` : dinero(v, moneda, true);

  return (
    <div className="card-elevated rounded-2xl p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-[#0b0914]">
            Intensidad por día de la semana (promedio diario)
          </h2>
          <p className="mt-0.5 text-xs text-[#70688a]">
            Día pico del período: <strong className="text-[#5b21b6]">{diaPico}</strong> · Promedio:{" "}
            <strong className="text-[#0b0914] tabular-nums">{formatear(promedio)}</strong>
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-[#e6e3ec] bg-[#f2eff7] p-0.5">
          {(
            [
              ["ventas", "Facturación"],
              ["ordenes", "Órdenes"],
              ["ads", "Inversión Ads"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setMetrica(id)}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                metrica === id
                  ? "bg-[#5b21b6] text-white shadow-xs"
                  : "text-[#70688a] hover:text-[#0b0914]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-7 gap-2 sm:gap-3">
        {filas.map((f) => {
          const esPico = f.dia === diaPico;
          const intensidad = Math.max(0.18, f.ratioMax);
          return (
            <div
              key={f.dia}
              className={`flex flex-col items-center rounded-xl border p-2.5 text-center transition ${
                esPico
                  ? "border-[#5b21b6] bg-[#0b0914] text-white shadow-md"
                  : "border-[#e8e5f2] bg-[#f9f8fc] text-[#0b0914]"
              }`}
            >
              <span
                className={`text-[11px] font-extrabold ${
                  esPico ? "text-[#00e5a0]" : "text-[#524c63]"
                }`}
              >
                {f.dia}
              </span>

              <div className="mt-2.5 flex h-24 w-full items-end justify-center px-1">
                <div
                  className="w-full max-w-[34px] rounded-t-lg transition-all"
                  style={{
                    height: `${Math.round(intensidad * 100)}%`,
                    backgroundColor: esPico
                      ? "#00e5a0"
                      : metrica === "ads"
                        ? "#06b6d4"
                        : "#5b21b6",
                    opacity: esPico ? 1 : 0.35 + intensidad * 0.65,
                  }}
                />
              </div>

              <p className="mt-2 text-[11px] font-black tabular-nums">{formatear(f.valor)}</p>
              <span
                className={`mt-0.5 text-[10px] font-bold tabular-nums ${
                  esPico
                    ? "text-[#00e5a0]"
                    : f.deltaVsProm >= 0
                      ? "text-emerald-700"
                      : "text-[#70688a]"
                }`}
              >
                {f.deltaVsProm >= 0 ? "+" : ""}
                {porcentaje(f.deltaVsProm)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
