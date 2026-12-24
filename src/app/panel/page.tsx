"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  CalendarDays,
  DollarSign,
  FileSpreadsheet,
  Info,
  LayoutDashboard,
  Megaphone,
  Plug,
  Plus,
  ShoppingBag,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { usePanel } from "@/components/contexto-panel";
import { AvatarMarca } from "@/components/avatar-marca";
import { KpiCard } from "@/components/kpi-card";
import { MixCanales } from "@/components/graficos/mix-canales";
import { SerieVentasInversion } from "@/components/graficos/serie-ventas-inversion";
import { CascadaRentabilidad } from "@/components/graficos/cascada-rentabilidad";
import { MapaSemanal } from "@/components/graficos/mapa-semanal";
import { BADGE_ADS, COLOR_ADS, COLOR_CANAL, NOMBRE_ADS, NOMBRE_CANAL } from "@/components/etiquetas";
import { CANALES_ADS, CANALES_VENTA } from "@/lib/demo/datos";
import { decimal, dinero, numero, porcentaje } from "@/lib/formato";
import { convertir, cortarPeriodo, resumir, variacion } from "@/lib/metricas";

type ModoResumen = "ejecutivo" | "semanal" | "empresas";

export default function PaginaResumen() {
  const {
    marca,
    marcas,
    marcaId,
    setMarcaId,
    actual,
    resumenActual,
    resumenAnterior,
    moneda,
    periodo,
    factorPeriodo,
    cambioPromedio,
    abrirModalMarca,
  } = usePanel();
  const [modoVista, setModoVista] = useState<ModoResumen>("ejecutivo");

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

  const resumenEmpresas = useMemo(() => {
    return marcas.map((m) => {
      const { actual: actM, anterior: antM } = cortarPeriodo(m.dias, periodo);
      const rAct = resumir(actM, moneda);
      const rAnt = resumir(antM, moneda);
      return {
        marca: m,
        resumen: rAct,
        deltaFact: variacion(rAct.facturacion, rAnt.facturacion),
        activas: m.conexiones.filter((c) => c.estado === "activa").length,
      };
    });
  }, [marcas, periodo, moneda]);

  return (
    <div className="space-y-5">
      {/* Tira compacta de estado + selector de modo de vista */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#ddd4f7] bg-gradient-to-r from-[#f4f1fc] via-[#faf8ff] to-white px-4 py-2.5 text-xs text-[#3f3b4d]">
        <div className="flex items-center gap-2.5">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#5b21b6] text-white">
            <Sparkles className="h-3.5 w-3.5" />
          </span>
          <span>
            <strong className="text-[#0a0a0f]">{marca.nombre}</strong> ·{" "}
            {moneda === "USD" ? "convertido al TC diario" : "en ARS nominales"} ·{" "}
            <Link href="/panel/reportes" className="font-bold text-[#5b21b6] hover:underline">
              Generar PDF / CSV
            </Link>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Selector de perspectiva visual */}
          <div
            className="inline-flex rounded-xl border border-[#e6e3ec] bg-white p-0.5"
            role="group"
            aria-label="Modo de vista del resumen"
          >
            {(
              [
                ["ejecutivo", "Ejecutivo", LayoutDashboard],
                ["semanal", "Mapa semanal", CalendarDays],
                ["empresas", `Empresas (${marcas.length})`, Building2],
              ] as const
            ).map(([id, label, Icon]) => (
              <button
                key={id}
                type="button"
                onClick={() => setModoVista(id)}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                  modoVista === id
                    ? "bg-[#5b21b6] text-white shadow-xs"
                    : "text-[#524c63] hover:text-[#0b0914]"
                }`}
              >
                <Icon className="h-3 w-3" />
                {label}
              </button>
            ))}
          </div>

          <Link
            href="/panel/reportes"
            className="inline-flex items-center gap-1 rounded-lg bg-[#0b0914] px-3 py-1.5 text-[11px] font-bold text-[#00e5a0] transition hover:bg-[#1e1833]"
          >
            <FileSpreadsheet className="h-3 w-3" />
            Reportes
          </Link>
        </div>
      </div>

      {/* KPIs ejecutivos con tarjeta protagonista Obsidiana + Menta */}
      <section className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          titulo="Facturación total"
          valor={dinero(resumenActual.facturacion, moneda, true)}
          delta={variacion(resumenActual.facturacion, resumenAnterior.facturacion)}
          subtitulo={`Neta: ${dinero(resumenActual.neto, moneda, true)}`}
          icono={DollarSign}
          tono="mint"
          sparkline={sparklines.fact}
          destacada
        />
        <KpiCard
          titulo="Inversión publicitaria"
          valor={dinero(resumenActual.inversion, moneda, true)}
          delta={variacion(resumenActual.inversion, resumenAnterior.inversion)}
          subtitulo="Meta + Google Ads + TikTok"
          icono={Megaphone}
          tono="teal"
          sparkline={sparklines.inv}
          neutro
        />
        <KpiCard
          titulo="MER global"
          valor={`${decimal(resumenActual.mer)}x`}
          delta={variacion(resumenActual.mer, resumenAnterior.mer)}
          subtitulo="Facturación / inversión total"
          icono={TrendingUp}
          tono="violet"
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
          href="/panel/ventas"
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
          href="/panel/productos"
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
          href="/panel/conexiones"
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
                  ? `Reconectar ${conexionReconectar.cuenta ?? conexionReconectar.plataforma}`
                  : "Todas las fuentes activas al día"}
              </p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-slate-700" />
        </Link>
      </section>

      {/* Vista dinámica según modo seleccionado */}
      {modoVista === "empresas" ? (
        <section className="card-elevated rounded-2xl p-4 sm:p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-[#0b0914]">
                Comparativa Multi-Empresa (Vista Agencia)
              </h2>
              <p className="mt-0.5 text-xs text-[#70688a]">
                Gestioná todas tus empresas con su logo propio y alterná de panel en un clic
              </p>
            </div>
            <button
              type="button"
              onClick={() => abrirModalMarca("nueva")}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#5b21b6] px-3.5 py-2 text-xs font-extrabold text-white shadow-xs transition hover:bg-[#4c1d95]"
            >
              <Plus className="h-3.5 w-3.5 text-[#00e5a0]" />
              Sumar empresa / logo
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {resumenEmpresas.map(({ marca: m, resumen: r, deltaFact, activas }) => {
              const esActiva = m.id === marcaId;
              return (
                <div
                  key={m.id}
                  className={`flex flex-col justify-between rounded-2xl border p-4 transition ${
                    esActiva
                      ? "border-[#5b21b6] bg-[#0b0914] text-white shadow-lg"
                      : "border-[#e8e5f2] bg-[#f9f8fc] text-[#0b0914] hover:border-[#c4b5fd] hover:bg-white"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-3">
                        <AvatarMarca
                          id={m.id}
                          nombre={m.nombre}
                          logoUrl={m.logoUrl}
                          logoFondo={m.logoFondo}
                          tamano="md"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-black">{m.nombre}</p>
                          <p
                            className={`truncate text-[11px] ${
                              esActiva ? "text-[#b7b0ce]" : "text-[#70688a]"
                            }`}
                          >
                            {m.rubro} · {m.sitioML}
                          </p>
                        </div>
                      </div>
                      {esActiva ? (
                        <span className="shrink-0 rounded-full bg-[#00e5a0] px-2 py-0.5 text-[10px] font-extrabold text-[#0b0914]">
                          ACTIVA
                        </span>
                      ) : null}
                    </div>

                    <div className="mt-4 grid grid-cols-3 gap-2 tabular-nums">
                      <div>
                        <p className={`text-[10px] ${esActiva ? "text-[#8e86a8]" : "text-[#70688a]"}`}>
                          Facturación
                        </p>
                        <p className="mt-0.5 text-sm font-black">
                          {dinero(r.facturacion, moneda, true)}
                        </p>
                        {deltaFact !== null ? (
                          <p className="text-[10px] font-bold text-[#00c48c]">
                            {deltaFact >= 0 ? "+" : ""}
                            {porcentaje(deltaFact)}
                          </p>
                        ) : null}
                      </div>
                      <div>
                        <p className={`text-[10px] ${esActiva ? "text-[#8e86a8]" : "text-[#70688a]"}`}>
                          MER global
                        </p>
                        <p
                          className={`mt-0.5 text-sm font-black ${
                            esActiva ? "text-[#00e5a0]" : "text-[#5b21b6]"
                          }`}
                        >
                          {decimal(r.mer)}x
                        </p>
                        <p className={`text-[10px] ${esActiva ? "text-[#8e86a8]" : "text-[#70688a]"}`}>
                          {numero(r.ordenes)} órd.
                        </p>
                      </div>
                      <div>
                        <p className={`text-[10px] ${esActiva ? "text-[#8e86a8]" : "text-[#70688a]"}`}>
                          Fuentes
                        </p>
                        <p className="mt-0.5 text-sm font-black">{activas}</p>
                        <p className={`text-[10px] ${esActiva ? "text-[#8e86a8]" : "text-[#70688a]"}`}>
                          conectadas
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/10 pt-3">
                    <button
                      type="button"
                      onClick={() => {
                        setMarcaId(m.id);
                        abrirModalMarca("logo");
                      }}
                      className={`text-[11px] font-bold hover:underline ${
                        esActiva ? "text-[#00e5a0]" : "text-[#5b21b6]"
                      }`}
                    >
                      {m.logoUrl ? "Cambiar logo" : "+ Subir logo"}
                    </button>
                    {!esActiva ? (
                      <button
                        type="button"
                        onClick={() => {
                          setMarcaId(m.id);
                          setModoVista("ejecutivo");
                        }}
                        className="rounded-lg bg-[#5b21b6] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#4c1d95]"
                      >
                        Abrir panel →
                      </button>
                    ) : (
                      <Link
                        href="/panel/reportes"
                        className="rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-white/20"
                      >
                        Ver PDF →
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ) : null}

      {modoVista === "semanal" ? (
        <MapaSemanal dias={actual} moneda={moneda} />
      ) : null}

      {/* Gráfico principal + Mix de canales */}
      <section className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <SerieVentasInversion dias={actual} moneda={moneda} />
        </div>
        <MixCanales resumen={resumenActual} moneda={moneda} />
      </section>

      {/* Cascada de rentabilidad operativa en vista ejecutiva */}
      {modoVista === "ejecutivo" ? (
        <CascadaRentabilidad resumen={resumenActual} moneda={moneda} />
      ) : null}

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
                href="/panel/publicidad"
                className="text-xs font-bold text-[#5b21b6] hover:underline"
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
                href="/panel/productos"
                className="text-xs font-bold text-[#5b21b6] hover:underline"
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
              href="/panel/trafico"
              className="font-bold text-[#5b21b6] hover:underline tabular-nums"
            >
              Conv. web: {porcentaje(resumenActual.conversion)} →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
