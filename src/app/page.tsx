"use client";

import Link from "next/link";
import { AlertTriangle, ArrowRight, Info, Sparkles } from "lucide-react";
import { usePanel } from "@/components/contexto-panel";
import { KpiCard } from "@/components/kpi-card";
import { MixCanales } from "@/components/graficos/mix-canales";
import { SerieVentasInversion } from "@/components/graficos/serie-ventas-inversion";
import { COLOR_ADS, NOMBRE_ADS } from "@/components/etiquetas";
import { CANALES_ADS } from "@/lib/demo/datos";
import { decimal, dinero, numero, porcentaje } from "@/lib/formato";
import { variacion } from "@/lib/metricas";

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

  const aMoneda = (montoARS: number) =>
    moneda === "USD" ? montoARS / cambioPromedio : montoARS;

  const productosTop = [...marca.productos]
    .map((p) => {
      const unidades = Math.round(
        (p.unidades.mercadolibre + p.unidades.tiendanube + p.unidades.shopify) * factorPeriodo,
      );
      const ingresos = aMoneda(unidades * p.precio);
      return { ...p, unidadesTotales: unidades, ingresos };
    })
    .sort((a, b) => b.ingresos - a.ingresos)
    .slice(0, 5);

  return (
    <div className="space-y-5">
      {/* Aviso de demostración */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-2.5 text-xs text-blue-900">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 shrink-0 text-blue-600" />
          <span>
            <strong>Vista con datos de demostración</strong> para validar métricas y diseño
            multi-marca ({moneda === "USD" ? "convertido al tipo de cambio diario" : "en ARS nominales"}).
          </span>
        </div>
        <Link
          href="/conexiones"
          className="inline-flex items-center gap-1 font-semibold text-blue-700 hover:underline"
        >
          Ver conexiones reales
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* KPIs ejecutivos */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          titulo="Facturación total"
          valor={dinero(resumenActual.facturacion, moneda, true)}
          delta={variacion(resumenActual.facturacion, resumenAnterior.facturacion)}
          subtitulo={`Neta: ${dinero(resumenActual.neto, moneda, true)}`}
        />
        <KpiCard
          titulo="Inversión publicitaria"
          valor={dinero(resumenActual.inversion, moneda, true)}
          delta={variacion(resumenActual.inversion, resumenAnterior.inversion)}
          subtitulo="Meta + Google Ads + TikTok"
          neutro
        />
        <KpiCard
          titulo="MER global"
          valor={`${decimal(resumenActual.mer)}x`}
          delta={variacion(resumenActual.mer, resumenAnterior.mer)}
          subtitulo="Facturación total / inversión total"
        />
        <KpiCard
          titulo="Órdenes pagadas"
          valor={numero(resumenActual.ordenes)}
          delta={variacion(resumenActual.ordenes, resumenAnterior.ordenes)}
          subtitulo={`Ticket promedio: ${dinero(resumenActual.ticket, moneda)}`}
        />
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
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Publicidad por plataforma
              </h2>
              <p className="text-xs text-slate-500">Últimos {periodo} días</p>
            </div>
            <Link
              href="/publicidad"
              className="text-xs font-medium text-blue-600 hover:underline"
            >
              Ver campañas →
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-medium text-slate-500">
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
                  return (
                    <tr key={p}>
                      <td className="py-3 font-medium text-slate-800">
                        <span className="flex items-center gap-2">
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: COLOR_ADS[p] }}
                          />
                          {NOMBRE_ADS[p]}
                        </span>
                      </td>
                      <td className="py-3 text-right text-slate-700">
                        {dinero(a.gasto, moneda, true)}
                      </td>
                      <td className="py-3 text-right text-slate-600">{numero(a.clics)}</td>
                      <td className="py-3 text-right font-semibold text-slate-900">
                        {decimal(roas)}x
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Nota de atribución honesta */}
          <div className="mt-4 flex gap-2.5 rounded-lg bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-600">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
            <p>
              <strong>Atribución y Mercado Libre:</strong> Mercado Libre no informa qué anuncio
              externo originó cada compra. Por eso combinamos el <strong>MER global</strong>{" "}
              (ventas totales / inversión total) con el ROAS reportado por cada red para la
              tienda propia.
            </p>
          </div>
        </div>

        {/* Productos destacados + alertas de stock */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Top productos (SKU unificado)
              </h2>
              <p className="text-xs text-slate-500">
                Suma Mercado Libre + Tiendanube + Shopify
              </p>
            </div>
            <Link
              href="/productos"
              className="text-xs font-medium text-blue-600 hover:underline"
            >
              Ver catálogo →
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-medium text-slate-500">
                  <th className="pb-2.5">Producto</th>
                  <th className="pb-2.5 text-right">Unid.</th>
                  <th className="pb-2.5 text-right">Ingresos</th>
                  <th className="pb-2.5 text-right">Stock</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 tabular-nums">
                {productosTop.map((p) => {
                  const stockCritico = p.stock <= 15;
                  return (
                    <tr key={p.sku}>
                      <td className="py-2.5 pr-2">
                        <p className="font-medium text-slate-800">{p.titulo}</p>
                        <p className="font-mono text-[10px] text-slate-400">{p.sku}</p>
                      </td>
                      <td className="py-2.5 text-right text-slate-600">
                        {numero(p.unidadesTotales)}
                      </td>
                      <td className="py-2.5 text-right font-semibold text-slate-900">
                        {dinero(p.ingresos, moneda, true)}
                      </td>
                      <td className="py-2.5 text-right">
                        {stockCritico ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800">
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

          <div className="mt-4 flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-[11px] text-slate-600">
            <span>Tráfico web (GA4): {numero(resumenActual.sesiones)} sesiones</span>
            <span className="font-medium text-slate-800 tabular-nums">
              Conv. web: {porcentaje(resumenActual.conversion)}
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
