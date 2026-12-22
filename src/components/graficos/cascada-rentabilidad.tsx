"use client";

import { dinero, porcentaje } from "@/lib/formato";
import type { Moneda, Resumen } from "@/lib/metricas";

interface Props {
  resumen: Resumen;
  moneda: Moneda;
}

export function CascadaRentabilidad({ resumen, moneda }: Props) {
  const bruto = resumen.facturacion;
  const comisiones = Math.max(0, bruto - resumen.neto);
  const ads = resumen.inversion;
  const contribucion = resumen.neto - ads;
  const base = Math.max(1, bruto);

  const etapas = [
    {
      label: "Facturación bruta",
      sub: "Ventas cobradas en todos los canales",
      valor: bruto,
      pct: 1,
      color: "#5b21b6",
      badge: "100%",
      signo: "",
    },
    {
      label: "Comisiones y cargos",
      sub: "Marketplace (ML) + pasarelas tienda propia",
      valor: comisiones,
      pct: comisiones / base,
      color: "#f43f5e",
      badge: `−${porcentaje(comisiones / base)}`,
      signo: "−",
    },
    {
      label: "Inversión en Ads",
      sub: "Meta Ads + Google Ads + TikTok Ads",
      valor: ads,
      pct: ads / base,
      color: "#06b6d4",
      badge: `−${porcentaje(ads / base)}`,
      signo: "−",
    },
    {
      label: "Contribución post-Ads",
      sub: "Margen operativo antes de costo de mercadería",
      valor: contribucion,
      pct: Math.max(0, contribucion / base),
      color: "#00c48c",
      badge: porcentaje(contribucion / base),
      signo: "",
    },
  ];

  return (
    <div className="card-elevated rounded-2xl p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-bold text-[#0b0914]">
            Cascada de rentabilidad operativa ({moneda})
          </h2>
          <p className="mt-0.5 text-xs text-[#70688a]">
            Cuánto queda de cada venta después de descontar comisiones y pauta publicitaria
          </p>
        </div>
        <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-extrabold text-emerald-700 ring-1 ring-emerald-200/70 tabular-nums">
          Retención neta: {porcentaje(contribucion / base)}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
        {etapas.map((e, idx) => (
          <div
            key={e.label}
            className={`flex flex-col justify-between rounded-xl border p-3.5 ${
              idx === 3
                ? "border-[#2a2245] bg-[#0b0914] text-white"
                : "border-[#e8e5f2] bg-[#f9f8fc] text-[#0b0914]"
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`text-[11px] font-bold ${
                    idx === 3 ? "text-[#b7b0ce]" : "text-[#524c63]"
                  }`}
                >
                  {e.label}
                </span>
                <span
                  className="rounded-full px-2 py-0.5 text-[10px] font-extrabold tabular-nums"
                  style={{
                    backgroundColor: idx === 3 ? "#00e5a0" : `${e.color}18`,
                    color: idx === 3 ? "#0b0914" : e.color,
                  }}
                >
                  {e.badge}
                </span>
              </div>
              <p className="mt-2 text-lg font-black tracking-tight tabular-nums">
                {e.signo}
                {dinero(Math.abs(e.valor), moneda, true)}
              </p>
              <p
                className={`mt-1 text-[11px] leading-snug ${
                  idx === 3 ? "text-[#8e86a8]" : "text-[#70688a]"
                }`}
              >
                {e.sub}
              </p>
            </div>

            <div
              className={`mt-3 h-2 overflow-hidden rounded-full ${
                idx === 3 ? "bg-[#241e3b]" : "bg-[#e8e5f2]"
              }`}
            >
              <div
                className="h-full rounded-full transition-all"
                style={{
                  width: `${Math.min(100, Math.max(6, e.pct * 100))}%`,
                  backgroundColor: idx === 3 ? "#00e5a0" : e.color,
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
