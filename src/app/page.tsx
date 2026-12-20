"use client";

import Link from "next/link";
import { useMemo } from "react";
import {
  AlertTriangle,
  ArrowRight,
  DollarSign,
  Info,
  Megaphone,
  Plug,
  ShoppingBag,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { usePanel } from "@/components/contexto-panel";
import { KpiCard } from "@/components/kpi-card";
import { MixCanales } from "@/components/graficos/mix-canales";
import { SerieVentasInversion } from "@/components/graficos/serie-ventas-inversion";
import { BADGE_ADS, COLOR_ADS, COLOR_CANAL, NOMBRE_ADS, NOMBRE_CANAL } from "@/components/etiquetas";
import { CANALES_ADS, CANALES_VENTA } from "@/lib/demo/datos";
import { decimal, dinero, numero, porcentaje } from "@/lib/formato";
import { convertir, variacion } from "@/lib/metricas";

export default function PaginaResumen() {
  const {
    marca,
    actual,
    resumenActual,
    resumenAnterior,
    moneda,
    periodo,
    factorPeriodo,
    cambioPromedio,
  } = usePanel();

  const sparklines = useMemo(() => {
    const paso = Math.max(1, Math.floor(actual.length / 24));
    const muestra = actual.filter((_, idx) => idx % paso === 0 || idx === actual.length - 1);
    const fact: number[] = [];
    const inv: number[] = [];
    const mer: number[] = [];
    const ord: number[] = [];

    for (const d of muestra) {
      const f = CANALES_VENTA.reduce((s, c) => s + convertir(d.ventas[c].bruto, d, moneda), 0);
      const i = CANALES_ADS.reduce((s, c) => s + convertir(d.ads[c].gasto, d, moneda), 0);
      const o = CANALES_VENTA.reduce((s, c) => s + d.ventas[c].ordenes, 0);
      fact.push(f);
      inv.push(i);
      mer.push(i > 0 ? f / i : 0);
      ord.push(o);
    }
    return { fact, inv, mer, ord };
  }, [actual, moneda]);

  const productosTop = useMemo(
    () =>
      [...marca.productos]
        .map((p) => {
          const ml = Math.round(p.unidades.mercadolibre * factorPeriodo);
          const tn = Math.round(p.unidades.tiendanube * factorPeriodo);
          const sh = Math.round(p.unidades.shopify * factorPeriodo);
          const unidades = ml + tn + sh;
          const ingresos =
            (moneda === "USD" ? (unidades * p.precio) / cambioPromedio : unidades * p.precio);
          return { ...p, ml, tn, sh, unidadesTotales: unidades, ingresos };
        })
        .sort((a, b) => b.ingresos - a.ingresos)
        .slice(0, 5),
    [marca.productos, factorPeriodo, moneda, cambioPromedio],
  );

  // Insights accionables calculados dinámicamente
  const stockBajo = marca.productos.filter((p) => p.stock <= 15);
  const canalLider = [...CANALES_VENTA].sort(
    (a, b) => resumenActual.porCanal[b].bruto - resumenActual.porCanal[a].bruto,
  )[0];
  const shareLider =
    resumenActual.facturacion > 0
      ? resumenActual.porCanal[canalLider].bruto / resumenActual.facturacion
      : 0;
  const conexionReconectar = marca.conexiones.find((c) => c.estado === "reconectar");
  const totalInversionAds = resumenActual.inversion || 1;

  return (
    <div className="space-y-5">
      {/* Tira compacta de estado */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-blue-200/70 bg-gradient-to-r from-blue-50 via-indigo-50/60 to-white px-4 py-2.5 text-xs text-slate-700">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-blue-600/10 text-blue-600">
            <Sparkles className="h-3.5 w-3.5" />
          </span>
          <span>
            <strong className="text-slate-900">Datos de demostración</strong> de{" "}
            <strong className="text-slate-900">{marca.nombre}</strong>{" "}
            ({moneda === "USD" ? "convertido al TC diario" : "en ARS nominales"}).
          </span>
        </div>
        <Link
          href="/conexiones"
          className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[11px] font-semibold text-blue-700 shadow-xs ring-1 ring-blue-200/80 transition hover:bg-blue-50"
        >
          Conectar cuentas reales
          <ArrowRight className="h-3 w-3" />
        </Link>
      </div>

      {/* KPIs ejecutivos con sparklines */}
      <section className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          titulo="Facturación total"
          valor={dinero(resumenActual.facturacion, moneda, true)}
          delta={variacion(resumenActual.facturacion, resumenAnterior.facturacion)}
          subtitulo={`Neta: ${dinero(resumenActual.neto, moneda, true)}`}
          icono={DollarSign}
          tono="blue"
          sparkline={sparklines.fact}
        />
        <KpiCard
          titulo="Inversión publicitaria"
          valor={dinero(resumenActual.inversion, moneda, true)}
          delta={variacion(resumenActual.inversion, resumenAnterior.inversion)}
          subtitulo="Meta + Google Ads + TikTok"
          icono={Megaphone}
          tono="amber"
          sparkline={sparklines.inv}
          neutro
        />
        <KpiCard
          titulo="MER global"
          valor={`${decimal(resumenActual.mer)}x`}
          delta={variacion(resumenActual.mer, resumenAnterior.mer)}
          subtitulo="Facturación / inversión total"
          icono={TrendingUp}
          tono="indigo"
          sparkline={sparklines.mer}
        />
        <KpiCard
          titulo="Órdenes pagadas"
          valor={numero(resumenActual.ordenes)}
          delta={variacion(resumenActual.ordenes, resumenAnterior.ordenes)}
          subtitulo={`Ticket prom.: ${dinero(resumenActual.ticket, moneda)}`}
          icono={ShoppingBag}
          tono="emerald"
          sparkline={sparklines.ord}
        />
      </section>

      {/* Insights accionables */}
      <section className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <Link
          href="/ventas"
          className="card-elevated group flex items-center justify-between gap-3 rounded-2xl px-4 py-3 transition hover:bg-slate-50/70"
        >
          <div className="flex min-w-0 items-center gap-3">
            <span
              className="h-9 w-1.5 shrink-0 rounded-full"
              style={{ backgroundColor: COLOR_CANAL[canalLider] }}
            />
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Canal líder
              </p>
              <p className="truncate text-xs font-semibold text-slate-900">
                {NOMBRE_CANAL[canalLider]} concentra el {porcentaje(shareLider)}
              </p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-slate-700" />
        </Link>

        <Link
          href="/productos"
          className="card-elevated group flex items-center justify-between gap-3 rounded-2xl px-4 py-3 transition hover:bg-slate-50/70"
        >
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 ring-1 ring-amber-200/70">
              <AlertTriangle className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Alertas de stock
              </p>
              <p className="truncate text-xs font-semibold text-slate-900">
                {stockBajo.length > 0
                  ? `${stockBajo.length} SKUs con 15 u. o menos`
                  : "Todo el catálogo con stock saludable"}
              </p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-slate-700" />
        </Link>

        <Link
          href="/conexiones"
          className="card-elevated group flex items-center justify-between gap-3 rounded-2xl px-4 py-3 transition hover:bg-slate-50/70"
        >
          <div className="flex min-w-0 items-center gap-3">
            <span
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ring-1 ${
                conexionReconectar
                  ? "bg-rose-50 text-rose-600 ring-rose-200/70"
                  : "bg-emerald-50 text-emerald-600 ring-emerald-200/70"
              }`}
            >
              <Plug className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Salud de integraciones
              </p>
              <p className="truncate text-xs font-semibold text-slate-900">
                {conexionReconectar
                  ? `${conexionReconectar.cuenta ?? conexionReconectar.plataforma} requiere reconectar`
                  : "Todas las fuentes activas al día"}
              </p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-slate-700" />
        </Link>
      </section>

      {/* Gráfico principal + Mix de canales */}
      <section className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <SerieVentasInversion dias={actual} moneda={moneda} />
        </div>
        <MixCanales resumen={resumenActual} moneda={moneda} />
      </section>

      {/* Rendimiento por plataforma de anuncios + Productos top */}
      <section className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        {/* Publicidad compacta */}
        <div className="card-elevated flex flex-col justify-between rounded-2xl p-4 sm:p-5">
          <div>
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-slate-950">
                  Publicidad por plataforma
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">Últimos {periodo} días</p>
              </div>
              <Link
                href="/publicidad"
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline"
              >
                Ver campañas →
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-[11px] font-semibold text-slate-500">
                    <th className="pb-2.5">Plataforma</th>
                    <th className="pb-2.5 text-right">Inversión</th>
                    <th className="pb-2.5 text-right">Clics</th>
                    <th className="pb-2.5 text-right">ROAS rep.</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 tabular-nums">
                  {CANALES_ADS.map((p) => {
                    const a = resumenActual.porAds[p];
                    const roas = a.gasto > 0 ? a.valor / a.gasto : 0;
                    const shareGasto = a.gasto / totalInversionAds;
                    return (
                      <tr key={p} className="hover:bg-slate-50/70">
                        <td className="py-3">
                          <div className="space-y-1.5">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ${BADGE_ADS[p]}`}
                            >
                              <span
                                className="h-1.5 w-1.5 rounded-full"
                                style={{ backgroundColor: COLOR_ADS[p] }}
                              />
                              {NOMBRE_ADS[p]}
                            </span>
                            <div className="h-1 w-28 overflow-hidden rounded-full bg-slate-100">
                              <div
                                className="h-full rounded-full"
                                style={{
                                  width: `${Math.min(100, shareGasto * 100)}%`,
                                  backgroundColor: COLOR_ADS[p],
                                }}
                              />
                            </div>
                          </div>
                        </td>
                        <td className="py-3 text-right font-medium text-slate-800">
                          {dinero(a.gasto, moneda, true)}
                          <span className="block text-[10px] text-slate-400">
                            {porcentaje(shareGasto)}
                          </span>
                        </td>
                        <td className="py-3 text-right text-slate-600">{numero(a.clics)}</td>
                        <td className="py-3 text-right">
                          <span
                            className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                              roas >= 3
                                ? "bg-emerald-50 text-emerald-700"
                                : roas >= 2
                                  ? "bg-amber-50 text-amber-800"
                                  : "bg-rose-50 text-rose-700"
                            }`}
                          >
                            {decimal(roas)}x
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-4 flex gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/90 p-3 text-[11px] leading-relaxed text-slate-600">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
            <p>
              <strong className="text-slate-800">Atribución y Mercado Libre:</strong> Mercado
              Libre no informa qué anuncio externo originó cada compra. Por eso mostramos{" "}
              <strong className="text-slate-800">MER global</strong> junto al ROAS reportado por
              cada red.
            </p>
          </div>
        </div>

        {/* Productos destacados + barra de mix por canal */}
        <div className="card-elevated flex flex-col justify-between rounded-2xl p-4 sm:p-5">
          <div>
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-slate-950">
                  Top productos (SKU unificado)
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Distribución real entre Mercado Libre, Tiendanube y Shopify
                </p>
              </div>
              <Link
                href="/productos"
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline"
              >
                Ver catálogo →
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-[11px] font-semibold text-slate-500">
                    <th className="pb-2.5">Producto</th>
                    <th className="pb-2.5 text-right">Unid.</th>
                    <th className="pb-2.5 text-right">Ingresos</th>
                    <th className="pb-2.5 text-right">Stock</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 tabular-nums">
                  {productosTop.map((p) => {
                    const stockCritico = p.stock <= 15;
                    const tot = p.unidadesTotales || 1;
                    return (
                      <tr key={p.sku} className="hover:bg-slate-50/70">
                        <td className="py-2.5 pr-3">
                          <p className="font-semibold text-slate-800">{p.titulo}</p>
                          <div className="mt-1 flex items-center gap-2">
                            <span className="font-mono text-[10px] text-slate-400">{p.sku}</span>
                            <div
                              className="flex h-1.5 w-20 overflow-hidden rounded-full bg-slate-100"
                              title={`ML: ${p.ml} · Tiendanube: ${p.tn} · Shopify: ${p.sh}`}
                            >
                              <div
                                style={{
                                  width: `${(p.ml / tot) * 100}%`,
                                  backgroundColor: COLOR_CANAL.mercadolibre,
                                }}
                              />
                              <div
                                style={{
                                  width: `${(p.tn / tot) * 100}%`,
                                  backgroundColor: COLOR_CANAL.tiendanube,
                                }}
                              />
                              <div
                                style={{
                                  width: `${(p.sh / tot) * 100}%`,
                                  backgroundColor: COLOR_CANAL.shopify,
                                }}
                              />
                            </div>
                          </div>
                        </td>
                        <td className="py-2.5 text-right text-slate-600">
                          {numero(p.unidadesTotales)}
                        </td>
                        <td className="py-2.5 text-right font-bold text-slate-950">
                          {dinero(p.ingresos, moneda, true)}
                        </td>
                        <td className="py-2.5 text-right">
                          {stockCritico ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800 ring-1 ring-amber-200/70">
                              <AlertTriangle className="h-3 w-3" />
                              {p.stock}
                            </span>
                          ) : (
                            <span className="text-slate-600">{p.stock}</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50/90 px-3.5 py-2.5 text-[11px] text-slate-600">
            <span>
              Tráfico web (GA4):{" "}
              <strong className="text-slate-900 tabular-nums">
                {numero(resumenActual.sesiones)}
              </strong>{" "}
              sesiones
            </span>
            <Link
              href="/trafico"
              className="font-semibold text-indigo-700 hover:underline tabular-nums"
            >
              Conv. web: {porcentaje(resumenActual.conversion)} →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
