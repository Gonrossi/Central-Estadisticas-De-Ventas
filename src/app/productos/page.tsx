"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, Search } from "lucide-react";
import { usePanel } from "@/components/contexto-panel";
import { KpiCard } from "@/components/kpi-card";
import { dinero, numero, porcentaje } from "@/lib/formato";

export default function PaginaProductos() {
  const { marca, moneda, factorPeriodo, cambioPromedio } = usePanel();
  const [busqueda, setBusqueda] = useState("");
  const [soloStockBajo, setSoloStockBajo] = useState(false);

  const productos = useMemo(() => {
    const aMoneda = (montoARS: number) =>
      moneda === "USD" ? montoARS / cambioPromedio : montoARS;

    return marca.productos.map((p) => {
      const ml = Math.round(p.unidades.mercadolibre * factorPeriodo);
      const tn = Math.round(p.unidades.tiendanube * factorPeriodo);
      const sh = Math.round(p.unidades.shopify * factorPeriodo);
      const totalUnidades = ml + tn + sh;
      const ingresos = aMoneda(totalUnidades * p.precio);
      const costoTotal = aMoneda(totalUnidades * p.costo);
      const margenBruto = ingresos - costoTotal;
      const margenPct = ingresos > 0 ? margenBruto / ingresos : 0;
      return {
        ...p,
        ml,
        tn,
        sh,
        totalUnidades,
        ingresos,
        margenBruto,
        margenPct,
      };
    });
  }, [marca.productos, moneda, factorPeriodo, cambioPromedio]);

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return productos
      .filter((p) => (!soloStockBajo ? true : p.stock <= 15))
      .filter(
        (p) =>
          !q ||
          p.titulo.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q),
      )
      .sort((a, b) => b.ingresos - a.ingresos);
  }, [productos, busqueda, soloStockBajo]);

  const totalUnidades = productos.reduce((s, p) => s + p.totalUnidades, 0);
  const totalIngresos = productos.reduce((s, p) => s + p.ingresos, 0);
  const totalMargen = productos.reduce((s, p) => s + p.margenBruto, 0);
  const margenGlobal = totalIngresos ? totalMargen / totalIngresos : 0;
  const stockBajoCount = productos.filter((p) => p.stock <= 15).length;

  return (
    <div className="space-y-5">
      {/* KPIs */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard titulo="SKUs unificados" valor={numero(productos.length)} />
        <KpiCard
          titulo="Unidades vendidas"
          valor={numero(totalUnidades)}
          subtitulo="Mercado Libre + tienda propia"
        />
        <KpiCard
          titulo="Margen sobre producto"
          valor={porcentaje(margenGlobal)}
          subtitulo={`Contribución: ${dinero(totalMargen, moneda, true)}`}
        />
        <KpiCard
          titulo="Alertas de stock bajo"
          valor={numero(stockBajoCount)}
          subtitulo="SKUs con 15 unidades o menos"
        />
      </section>

      {/* Tabla catálogo unificado */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Catálogo unificado por SKU
            </h2>
            <p className="text-xs text-slate-500">
              Cruza publicaciones de Mercado Libre con productos de Tiendanube y Shopify
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute top-2 left-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                type="search"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar SKU o producto..."
                className="w-52 rounded-lg border border-slate-200 bg-slate-50 py-1.5 pr-3 pl-8 text-xs text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={() => setSoloStockBajo((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                soloStockBajo
                  ? "bg-amber-100 text-amber-900"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              <AlertTriangle className="h-3.5 w-3.5" />
              Stock bajo ({stockBajoCount})
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[740px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-medium text-slate-500">
                <th className="pb-2.5">Producto / SKU</th>
                <th className="pb-2.5 text-right">ML</th>
                <th className="pb-2.5 text-right">Tiendanube</th>
                <th className="pb-2.5 text-right">Shopify</th>
                <th className="pb-2.5 text-right">Ingresos</th>
                <th className="pb-2.5 text-right">Margen</th>
                <th className="pb-2.5 text-right">Stock</th>
                <th className="pb-2.5 text-right">Tendencia</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 tabular-nums">
              {filtrados.map((p) => {
                const critico = p.stock <= 10;
                const alerta = p.stock > 10 && p.stock <= 15;
                return (
                  <tr key={p.sku} className="hover:bg-slate-50/70">
                    <td className="py-3 pr-2">
                      <p className="font-medium text-slate-900">{p.titulo}</p>
                      <p className="font-mono text-[10px] text-slate-400">{p.sku}</p>
                    </td>
                    <td className="py-3 text-right text-slate-700">{numero(p.ml)}</td>
                    <td className="py-3 text-right text-slate-700">{numero(p.tn)}</td>
                    <td className="py-3 text-right text-slate-700">{numero(p.sh)}</td>
                    <td className="py-3 text-right font-semibold text-slate-900">
                      {dinero(p.ingresos, moneda)}
                    </td>
                    <td className="py-3 text-right text-emerald-700 font-medium">
                      {porcentaje(p.margenPct)}
                    </td>
                    <td className="py-3 text-right">
                      {critico ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-700">
                          <AlertTriangle className="h-3 w-3" />
                          {p.stock}
                        </span>
                      ) : alerta ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                          {p.stock}
                        </span>
                      ) : (
                        <span className="text-slate-600">{p.stock}</span>
                      )}
                    </td>
                    <td className="py-3 text-right">
                      <span
                        className={`font-medium ${
                          p.tendencia >= 0 ? "text-emerald-700" : "text-rose-700"
                        }`}
                      >
                        {p.tendencia >= 0 ? "+" : ""}
                        {p.tendencia}%
                      </span>
                    </td>
                  </tr>
                );
              })}
              {filtrados.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-500">
                    No se encontraron productos con ese filtro.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
