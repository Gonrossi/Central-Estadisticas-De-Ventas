"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  Building2,
  CalendarClock,
  Check,
  Copy,
  Download,
  FileSpreadsheet,
  FileText,
  ImagePlus,
  Mail,
  Plus,
  Printer,
  Send,
  Sparkles,
  Trash2,
} from "lucide-react";
import { usePanel } from "@/components/contexto-panel";
import { AvatarMarca } from "@/components/avatar-marca";
import { LogoUnifique } from "@/components/logo-unifique";
import { COLOR_ADS, COLOR_CANAL, NOMBRE_ADS, NOMBRE_CANAL } from "@/components/etiquetas";
import { CANALES_ADS, CANALES_VENTA, FECHA_FIN } from "@/lib/demo/datos";
import { cortarPeriodo, resumir, variacion } from "@/lib/metricas";
import { decimal, dinero, numero, porcentaje } from "@/lib/formato";
import {
  exportarCampanasCSV,
  exportarProductosCSV,
  exportarTraficoCSV,
  exportarVentasCSV,
  generarResumenTextoWhatsApp,
} from "@/lib/exportar";
import type { ReporteProgramado } from "@/lib/almacen-portal";

type PlantillaReporte = ReporteProgramado["plantilla"];

const PLANTILLAS: {
  id: PlantillaReporte;
  nombre: string;
  descripcion: string;
  etiqueta: string;
}[] = [
  {
    id: "ejecutivo",
    nombre: "Ejecutivo Mensual",
    descripcion: "KPIs globales, cascada financiera, mix de canales y resumen de pauta.",
    etiqueta: "Directorio",
  },
  {
    id: "publicidad",
    nombre: "Performance & Pauta",
    descripcion: "MER vs. ROAS por red, ranking de campañas y eficiencia de inversión.",
    etiqueta: "Growth",
  },
  {
    id: "productos",
    nombre: "Rentabilidad SKU & Stock",
    descripcion: "Catálogo unificado, contribución por producto y reposición crítica.",
    etiqueta: "Operaciones",
  },
  {
    id: "agencia",
    nombre: "Consolidado Agencia",
    descripcion: "Comparativa multi-empresa lado a lado con el logo de cada cliente.",
    etiqueta: "Multi-Marca",
  },
];

export default function PaginaReportes() {
  const {
    marca,
    marcas,
    actual,
    periodo,
    moneda,
    resumenActual,
    resumenAnterior,
    factorPeriodo,
    cambioPromedio,
    abrirModalMarca,
    reportesProgramados,
    guardarReportesProgramados,
  } = usePanel();

  const [plantilla, setPlantilla] = useState<PlantillaReporte>("ejecutivo");
  const [mostrarPoweredBy, setMostrarPoweredBy] = useState(true);
  const [copiado, setCopiado] = useState(false);
  const [mostrarFormProg, setMostrarFormProg] = useState(false);

  // Formulario nuevo reporte programado
  const [nuevoTitulo, setNuevoTitulo] = useState("");
  const [nuevaPlantilla, setNuevaPlantilla] = useState<PlantillaReporte>("ejecutivo");
  const [nuevaFrecuencia, setNuevaFrecuencia] =
    useState<ReporteProgramado["frecuencia"]>("Semanal · Lunes 08:30");
  const [nuevoCanal, setNuevoCanal] = useState<ReporteProgramado["canal"]>("Email + PDF");
  const [nuevosDest, setNuevosDest] = useState("");

  const comparativaAgencia = useMemo(() => {
    return marcas.map((m) => {
      const { actual: actM, anterior: antM } = cortarPeriodo(m.dias, periodo);
      const rAct = resumir(actM, moneda);
      const rAnt = resumir(antM, moneda);
      return {
        marca: m,
        resumen: rAct,
        deltaBruto: variacion(rAct.facturacion, rAnt.facturacion),
        contribucion: rAct.neto - rAct.inversion,
      };
    });
  }, [marcas, periodo, moneda]);

  const campanasEscaladas = useMemo(() => {
    const aMoneda = (montoARS: number) =>
      moneda === "USD" ? montoARS / cambioPromedio : montoARS;
    return marca.campanas
      .map((c) => {
        const gasto = aMoneda(c.gasto * factorPeriodo);
        const valor = aMoneda(c.valor * factorPeriodo);
        const clics = Math.round(c.clics * factorPeriodo);
        return {
          ...c,
          gasto,
          valor,
          clics,
          roas: gasto > 0 ? valor / gasto : 0,
        };
      })
      .sort((a, b) => b.roas - a.roas);
  }, [marca.campanas, moneda, cambioPromedio, factorPeriodo]);

  const productosEscalados = useMemo(() => {
    const aMoneda = (montoARS: number) =>
      moneda === "USD" ? montoARS / cambioPromedio : montoARS;
    return marca.productos
      .map((p) => {
        const tot =
          Math.round(p.unidades.mercadolibre * factorPeriodo) +
          Math.round(p.unidades.tiendanube * factorPeriodo) +
          Math.round(p.unidades.shopify * factorPeriodo);
        const ingresos = aMoneda(tot * p.precio);
        const margenPct = p.precio > 0 ? (p.precio - p.costo) / p.precio : 0;
        const ventaDiaria = tot / Math.max(1, periodo);
        const diasStock = ventaDiaria > 0 ? Math.round(p.stock / ventaDiaria) : 99;
        return { ...p, tot, ingresos, margenPct, diasStock };
      })
      .sort((a, b) => b.ingresos - a.ingresos);
  }, [marca.productos, moneda, cambioPromedio, factorPeriodo, periodo]);

  const comisiones = resumenActual.facturacion - resumenActual.neto;
  const contribucionPostAds = resumenActual.neto - resumenActual.inversion;
  const deltaFact = variacion(resumenActual.facturacion, resumenAnterior.facturacion);
  const deltaMer = variacion(resumenActual.mer, resumenAnterior.mer);

  async function copiarResumenWhatsApp() {
    const texto = generarResumenTextoWhatsApp(marca, resumenActual, periodo, moneda);
    try {
      await navigator.clipboard.writeText(texto);
      setCopiado(true);
      window.setTimeout(() => setCopiado(false), 2200);
    } catch {
      setCopiado(false);
    }
  }

  function descargarSegunPlantilla() {
    if (plantilla === "publicidad") {
      exportarCampanasCSV(marca, moneda, factorPeriodo, cambioPromedio);
    } else if (plantilla === "productos") {
      exportarProductosCSV(marca, moneda, factorPeriodo, cambioPromedio);
    } else {
      exportarVentasCSV(marca, actual, moneda);
    }
  }

  function alternarProgramado(id: string) {
    guardarReportesProgramados(
      reportesProgramados.map((r) => (r.id === id ? { ...r, activo: !r.activo } : r)),
    );
  }

  function eliminarProgramado(id: string) {
    guardarReportesProgramados(reportesProgramados.filter((r) => r.id !== id));
  }

  function agregarProgramado(e: FormEvent) {
    e.preventDefault();
    if (!nuevoTitulo.trim() || !nuevosDest.trim()) return;
    const nuevo: ReporteProgramado = {
      id: `rep-${Date.now()}`,
      titulo: nuevoTitulo.trim(),
      plantilla: nuevaPlantilla,
      frecuencia: nuevaFrecuencia,
      canal: nuevoCanal,
      destinatarios: nuevosDest.trim(),
      incluirLogo: true,
      activo: true,
    };
    guardarReportesProgramados([nuevo, ...reportesProgramados]);
    setNuevoTitulo("");
    setNuevosDest("");
    setMostrarFormProg(false);
  }

  const plantillaActiva = PLANTILLAS.find((p) => p.id === plantilla) ?? PLANTILLAS[0];

  return (
    <div className="space-y-5">
      {/* Barra de configuración y acciones de exportación (oculta al imprimir) */}
      <section className="card-elevated rounded-2xl p-4 sm:p-5 print:hidden">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#f4f1fc] px-2.5 py-0.5 text-[11px] font-extrabold text-[#5b21b6]">
              <Sparkles className="h-3 w-3" />
              REPORTES CON MARCA BLANCA & EXPORTACIÓN REAL
            </div>
            <h2 className="mt-2 text-base font-black tracking-tight text-[#0b0914]">
              Centro de reportes de {marca.nombre}
            </h2>
            <p className="mt-0.5 text-xs text-[#70688a]">
              Elegí una plantilla, personalizá el membrete con el logo de tu empresa y exportá a PDF
              o CSV listo para Excel.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => abrirModalMarca("logo")}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#ddd4f7] bg-[#f4f1fc] px-3 py-2 text-xs font-bold text-[#5b21b6] transition hover:bg-[#ede9fe]"
            >
              <ImagePlus className="h-3.5 w-3.5" />
              {marca.logoUrl ? "Cambiar logo" : "Sumar logo de empresa"}
            </button>
            <button
              type="button"
              onClick={copiarResumenWhatsApp}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#e6e3ec] bg-white px-3 py-2 text-xs font-bold text-[#0b0914] transition hover:bg-[#f9f8fc]"
            >
              {copiado ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  ¡Resumen copiado!
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 text-[#5b21b6]" />
                  Copiar p/ WhatsApp
                </>
              )}
            </button>
            <button
              type="button"
              onClick={descargarSegunPlantilla}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#e6e3ec] bg-white px-3 py-2 text-xs font-bold text-[#0b0914] transition hover:bg-[#f9f8fc]"
            >
              <Download className="h-3.5 w-3.5 text-[#0891b2]" />
              Exportar CSV
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#5b21b6] px-4 py-2 text-xs font-extrabold text-white shadow-xs transition hover:bg-[#4c1d95]"
            >
              <Printer className="h-3.5 w-3.5 text-[#00e5a0]" />
              Imprimir / Guardar PDF
            </button>
          </div>
        </div>

        {/* Selector de las 4 plantillas */}
        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {PLANTILLAS.map((p) => {
            const activa = p.id === plantilla;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setPlantilla(p.id)}
                className={`flex flex-col justify-between rounded-xl border p-3.5 text-left transition ${
                  activa
                    ? "border-[#5b21b6] bg-[#0b0914] text-white shadow-md"
                    : "border-[#e8e5f2] bg-[#f9f8fc] text-[#0b0914] hover:border-[#c4b5fd] hover:bg-white"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold">{p.nombre}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                      activa
                        ? "bg-[#00e5a0] text-[#0b0914]"
                        : "bg-[#f4f1fc] text-[#5b21b6]"
                    }`}
                  >
                    {p.etiqueta}
                  </span>
                </div>
                <p
                  className={`mt-1.5 text-[11px] leading-snug ${
                    activa ? "text-[#b7b0ce]" : "text-[#70688a]"
                  }`}
                >
                  {p.descripcion}
                </p>
              </button>
            );
          })}
        </div>

        {/* Opciones de marca blanca */}
        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 border-t border-[#e8e5f2] pt-3 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 font-semibold text-[#3f3b4d]">
              <input
                type="checkbox"
                checked={mostrarPoweredBy}
                onChange={(e) => setMostrarPoweredBy(e.target.checked)}
                className="h-3.5 w-3.5 rounded accent-[#5b21b6]"
              />
              Incluir sello &ldquo;Powered by Unifique.&rdquo; en el membrete
            </label>
          </div>
          <span className="text-[11px] text-[#70688a]">
            {marca.logoUrl
              ? "Logo personalizado activo en el encabezado del documento"
              : "Tip: subí el logo de la empresa para generar reportes con marca blanca"}
          </span>
        </div>
      </section>

      {/* ============================================================= */}
      {/* VISTA PREVIA IMPRIMIBLE DEL REPORTE EJECUTIVO (PDF / CLIENTE) */}
      {/* ============================================================= */}
      <article className="overflow-hidden rounded-2xl border border-[#d8d3e6] bg-white shadow-sm print:rounded-none print:border-0 print:shadow-none">
        {/* Membrete oficial co-branded */}
        <div className="border-b border-[#241e3b] bg-[#0b0914] px-6 py-5 text-white">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <AvatarMarca
                id={marca.id}
                nombre={marca.nombre}
                logoUrl={marca.logoUrl}
                logoFondo={marca.logoFondo}
                tamano="lg"
              />
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-widest text-[#00e5a0]">
                  {plantillaActiva.nombre} · {marca.pais} ({marca.sitioML})
                </p>
                <h3 className="mt-0.5 text-xl font-black tracking-tight text-white">
                  {plantilla === "agencia" ? "Consolidado Multi-Empresa" : marca.nombre}
                </h3>
                <p className="text-xs text-[#b7b0ce]">
                  Últimos {periodo} días (cierre {FECHA_FIN}) · Moneda: {moneda}
                  {moneda === "USD" ? ` · TC prom. $${numero(cambioPromedio)}` : ""}
                </p>
              </div>
            </div>

            {mostrarPoweredBy ? (
              <div className="flex flex-col items-end">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#8e86a8]">
                  Powered by
                </span>
                <div className="mt-1">
                  <LogoUnifique tamano={28} variante="dark" />
                </div>
              </div>
            ) : (
              <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-bold text-[#b7b0ce]">
                Edición Marca Blanca
              </span>
            )}
          </div>
        </div>

        {/* Cuerpo dinámico según la plantilla seleccionada */}
        <div className="space-y-6 p-6">
          {plantilla === "ejecutivo" ? (
            <>
              {/* 4 cifras ejecutivas */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 tabular-nums">
                <div className="rounded-xl border border-[#e8e5f2] bg-[#f9f8fc] p-3.5">
                  <p className="text-[11px] font-semibold text-[#70688a]">Facturación bruta</p>
                  <p className="mt-1 text-xl font-black text-[#0b0914]">
                    {dinero(resumenActual.facturacion, moneda, true)}
                  </p>
                  <p className="mt-0.5 text-[11px] font-bold text-emerald-700">
                    {deltaFact !== null ? `${deltaFact >= 0 ? "+" : ""}${porcentaje(deltaFact)} vs. ant.` : "—"}
                  </p>
                </div>
                <div className="rounded-xl border border-[#e8e5f2] bg-[#f9f8fc] p-3.5">
                  <p className="text-[11px] font-semibold text-[#70688a]">Facturación neta</p>
                  <p className="mt-1 text-xl font-black text-[#0b0914]">
                    {dinero(resumenActual.neto, moneda, true)}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#70688a]">
                    Comisiones: −{dinero(comisiones, moneda, true)}
                  </p>
                </div>
                <div className="rounded-xl border border-[#ddd4f7] bg-[#f4f1fc] p-3.5">
                  <p className="text-[11px] font-semibold text-[#5b21b6]">MER global</p>
                  <p className="mt-1 text-xl font-black text-[#5b21b6]">
                    {decimal(resumenActual.mer)}x
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#524c63]">
                    {deltaMer !== null ? `${deltaMer >= 0 ? "+" : ""}${porcentaje(deltaMer)} vs. ant.` : "Ventas / Ads"}
                  </p>
                </div>
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5">
                  <p className="text-[11px] font-semibold text-emerald-800">Contribución post-Ads</p>
                  <p className="mt-1 text-xl font-black text-emerald-900">
                    {dinero(contribucionPostAds, moneda, true)}
                  </p>
                  <p className="mt-0.5 text-[11px] text-emerald-700">
                    {porcentaje(
                      resumenActual.facturacion
                        ? contribucionPostAds / resumenActual.facturacion
                        : 0,
                    )}{" "}
                    sobre bruto
                  </p>
                </div>
              </div>

              {/* Cascada financiera + Mix de canales */}
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                <div className="rounded-xl border border-[#e8e5f2] p-4">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#5b21b6]">
                    Cascada de contribución ({moneda})
                  </h4>
                  <div className="mt-3 space-y-2.5 text-xs tabular-nums">
                    {[
                      {
                        label: "Facturación bruta total",
                        monto: resumenActual.facturacion,
                        pct: 1,
                        color: "#5b21b6",
                      },
                      {
                        label: "Comisiones marketplaces y medios de pago",
                        monto: -comisiones,
                        pct: resumenActual.facturacion ? comisiones / resumenActual.facturacion : 0,
                        color: "#f43f5e",
                      },
                      {
                        label: "Inversión publicitaria (Meta + Google + TikTok)",
                        monto: -resumenActual.inversion,
                        pct: resumenActual.facturacion
                          ? resumenActual.inversion / resumenActual.facturacion
                          : 0,
                        color: "#06b6d4",
                      },
                      {
                        label: "Contribución neta disponible (post-Ads)",
                        monto: contribucionPostAds,
                        pct: resumenActual.facturacion
                          ? contribucionPostAds / resumenActual.facturacion
                          : 0,
                        color: "#00c48c",
                      },
                    ].map((fila) => (
                      <div key={fila.label}>
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-[#3f3b4d]">{fila.label}</span>
                          <span className="font-bold text-[#0b0914]">
                            {fila.monto < 0 ? "−" : ""}
                            {dinero(Math.abs(fila.monto), moneda, true)}
                          </span>
                        </div>
                        <div className="mt-1 h-2 overflow-hidden rounded-full bg-[#f3f0fa]">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${Math.min(100, Math.max(4, fila.pct * 100))}%`,
                              backgroundColor: fila.color,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-[#e8e5f2] p-4">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#5b21b6]">
                    Desglose por canal de venta
                  </h4>
                  <table className="mt-3 w-full text-left text-xs tabular-nums">
                    <thead>
                      <tr className="border-b border-slate-100 text-[11px] text-slate-500">
                        <th className="pb-2">Canal</th>
                        <th className="pb-2 text-right">Órdenes</th>
                        <th className="pb-2 text-right">Bruto</th>
                        <th className="pb-2 text-right">Mix</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {CANALES_VENTA.map((c) => {
                        const datosC = resumenActual.porCanal[c];
                        const share = resumenActual.facturacion
                          ? datosC.bruto / resumenActual.facturacion
                          : 0;
                        return (
                          <tr key={c}>
                            <td className="py-2.5 font-semibold text-slate-900">
                              <span className="inline-flex items-center gap-1.5">
                                <span
                                  className="h-2 w-2 rounded-full"
                                  style={{ backgroundColor: COLOR_CANAL[c] }}
                                />
                                {NOMBRE_CANAL[c]}
                              </span>
                            </td>
                            <td className="py-2.5 text-right text-slate-600">
                              {numero(datosC.ordenes)}
                            </td>
                            <td className="py-2.5 text-right font-bold text-slate-950">
                              {dinero(datosC.bruto, moneda, true)}
                            </td>
                            <td className="py-2.5 text-right font-semibold text-[#5b21b6]">
                              {porcentaje(share)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          ) : null}

          {plantilla === "publicidad" ? (
            <>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 tabular-nums">
                {CANALES_ADS.map((p) => {
                  const a = resumenActual.porAds[p];
                  const roas = a.gasto > 0 ? a.valor / a.gasto : 0;
                  return (
                    <div key={p} className="rounded-xl border border-[#e8e5f2] bg-[#f9f8fc] p-4">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#0b0914]">
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: COLOR_ADS[p] }}
                          />
                          {NOMBRE_ADS[p]}
                        </span>
                        <span className="rounded-full bg-[#f4f1fc] px-2 py-0.5 text-[11px] font-extrabold text-[#5b21b6]">
                          ROAS {decimal(roas)}x
                        </span>
                      </div>
                      <p className="mt-2 text-lg font-black text-[#0b0914]">
                        {dinero(a.gasto, moneda, true)}
                      </p>
                      <p className="text-[11px] text-[#70688a]">
                        Valor atribuido: {dinero(a.valor, moneda, true)} · {numero(a.clics)} clics
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="overflow-x-auto rounded-xl border border-[#e8e5f2] p-4">
                <h4 className="mb-3 text-xs font-extrabold uppercase tracking-wider text-[#5b21b6]">
                  Ranking de campañas por retorno (ROAS)
                </h4>
                <table className="w-full min-w-[540px] text-left text-xs tabular-nums">
                  <thead>
                    <tr className="border-b border-slate-100 text-[11px] text-slate-500">
                      <th className="pb-2">Plataforma</th>
                      <th className="pb-2">Campaña</th>
                      <th className="pb-2 text-right">Inversión</th>
                      <th className="pb-2 text-right">Valor rep.</th>
                      <th className="pb-2 text-right">ROAS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {campanasEscaladas.map((c) => (
                      <tr key={`${c.plataforma}-${c.nombre}`}>
                        <td className="py-2 font-semibold">{NOMBRE_ADS[c.plataforma]}</td>
                        <td className="py-2 text-slate-700">{c.nombre}</td>
                        <td className="py-2 text-right">{dinero(c.gasto, moneda, true)}</td>
                        <td className="py-2 text-right font-semibold">
                          {dinero(c.valor, moneda, true)}
                        </td>
                        <td className="py-2 text-right font-extrabold text-[#5b21b6]">
                          {decimal(c.roas)}x
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : null}

          {plantilla === "productos" ? (
            <div className="overflow-x-auto rounded-xl border border-[#e8e5f2] p-4">
              <h4 className="mb-3 text-xs font-extrabold uppercase tracking-wider text-[#5b21b6]">
                Catálogo unificado y cobertura estimada de inventario
              </h4>
              <table className="w-full min-w-[580px] text-left text-xs tabular-nums">
                <thead>
                  <tr className="border-b border-slate-100 text-[11px] text-slate-500">
                    <th className="pb-2">SKU / Producto</th>
                    <th className="pb-2 text-right">Unidades</th>
                    <th className="pb-2 text-right">Ingresos</th>
                    <th className="pb-2 text-right">Margen</th>
                    <th className="pb-2 text-right">Stock</th>
                    <th className="pb-2 text-right">Cobertura</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {productosEscalados.map((p) => (
                    <tr key={p.sku}>
                      <td className="py-2.5">
                        <p className="font-bold text-slate-900">{p.titulo}</p>
                        <p className="font-mono text-[10px] text-slate-400">{p.sku}</p>
                      </td>
                      <td className="py-2.5 text-right">{numero(p.tot)}</td>
                      <td className="py-2.5 text-right font-bold">
                        {dinero(p.ingresos, moneda, true)}
                      </td>
                      <td className="py-2.5 text-right font-semibold text-emerald-700">
                        {porcentaje(p.margenPct)}
                      </td>
                      <td className="py-2.5 text-right">{numero(p.stock)} u.</td>
                      <td className="py-2.5 text-right">
                        <span
                          className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-bold ${
                            p.diasStock <= 7
                              ? "bg-rose-50 text-rose-700"
                              : p.diasStock <= 20
                                ? "bg-amber-50 text-amber-800"
                                : "bg-emerald-50 text-emerald-700"
                          }`}
                        >
                          ~{p.diasStock} días
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}

          {plantilla === "agencia" ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#5b21b6]">
                  Portfolio de empresas administradas ({marcas.length} marcas)
                </h4>
                <button
                  type="button"
                  onClick={() => abrirModalMarca("nueva")}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#f4f1fc] px-2.5 py-1 text-[11px] font-bold text-[#5b21b6] hover:bg-[#ede9fe] print:hidden"
                >
                  <Plus className="h-3 w-3" />
                  Sumar otra empresa
                </button>
              </div>
              <div className="overflow-x-auto rounded-xl border border-[#e8e5f2] p-4">
                <table className="w-full min-w-[600px] text-left text-xs tabular-nums">
                  <thead>
                    <tr className="border-b border-slate-100 text-[11px] text-slate-500">
                      <th className="pb-2">Empresa</th>
                      <th className="pb-2 text-right">Facturación</th>
                      <th className="pb-2 text-right">Inversión Ads</th>
                      <th className="pb-2 text-right">MER</th>
                      <th className="pb-2 text-right">Órdenes</th>
                      <th className="pb-2 text-right">Post-Ads</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {comparativaAgencia.map((fila) => (
                      <tr key={fila.marca.id}>
                        <td className="py-3">
                          <div className="flex items-center gap-2.5">
                            <AvatarMarca
                              id={fila.marca.id}
                              nombre={fila.marca.nombre}
                              logoUrl={fila.marca.logoUrl}
                              logoFondo={fila.marca.logoFondo}
                              tamano="sm"
                            />
                            <div>
                              <p className="font-bold text-slate-950">{fila.marca.nombre}</p>
                              <p className="text-[10px] text-slate-500">
                                {fila.marca.rubro} · {fila.marca.sitioML}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 text-right font-bold text-slate-950">
                          {dinero(fila.resumen.facturacion, moneda, true)}
                        </td>
                        <td className="py-3 text-right text-slate-700">
                          {dinero(fila.resumen.inversion, moneda, true)}
                        </td>
                        <td className="py-3 text-right font-extrabold text-[#5b21b6]">
                          {decimal(fila.resumen.mer)}x
                        </td>
                        <td className="py-3 text-right text-slate-700">
                          {numero(fila.resumen.ordenes)}
                        </td>
                        <td className="py-3 text-right font-bold text-emerald-700">
                          {dinero(fila.contribucion, moneda, true)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : null}

          {/* Pie del documento */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#e8e5f2] pt-4 text-[11px] text-[#70688a]">
            <span>
              Documento emitido para <strong>{marca.nombre}</strong> · Datos consolidados de{" "}
              {marca.conexiones.filter((c) => c.estado === "activa").length} integraciones activas.
            </span>
            <span>Unifique · Analítica comercial LATAM</span>
          </div>
        </div>
      </article>

      {/* ============================================================= */}
      {/* DESCARGAS RÁPIDAS CSV + ENVÍOS PROGRAMADOS (OCULTO EN PDF)   */}
      {/* ============================================================= */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 print:hidden">
        {/* Exportación directa de tablas CSV */}
        <section className="card-elevated rounded-2xl p-4 sm:p-5 lg:col-span-5">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="h-4 w-4 text-[#5b21b6]" />
            <h3 className="text-sm font-bold text-[#0b0914]">Descargas directas para Excel (CSV)</h3>
          </div>
          <p className="mt-1 text-xs text-[#70688a]">
            Archivos UTF-8 con separador punto y coma listos para abrir en Excel o Google Sheets sin
            romper tildes ni decimales.
          </p>

          <div className="mt-4 space-y-2">
            {[
              {
                titulo: "Ventas diarias + MER consolidado",
                meta: `${actual.length} días · Mercado Libre, Tiendanube y Shopify`,
                onClick: () => exportarVentasCSV(marca, actual, moneda),
              },
              {
                titulo: "Rendimiento por campaña publicitaria",
                meta: `${marca.campanas.length} campañas · Meta, Google Ads y TikTok`,
                onClick: () =>
                  exportarCampanasCSV(marca, moneda, factorPeriodo, cambioPromedio),
              },
              {
                titulo: "Tráfico web y fuentes UTM (GA4)",
                meta: `${marca.fuentesTrafico.length} fuentes / medios con conversión`,
                onClick: () => exportarTraficoCSV(marca, factorPeriodo),
              },
              {
                titulo: "Catálogo SKU unificado y stock",
                meta: `${marca.productos.length} SKUs con margen e inventario`,
                onClick: () =>
                  exportarProductosCSV(marca, moneda, factorPeriodo, cambioPromedio),
              },
            ].map((item) => (
              <button
                key={item.titulo}
                type="button"
                onClick={item.onClick}
                className="flex w-full items-center justify-between gap-3 rounded-xl border border-[#e8e5f2] bg-[#f9f8fc] px-3.5 py-2.5 text-left transition hover:border-[#c4b5fd] hover:bg-white"
              >
                <div className="flex items-center gap-2.5">
                  <FileText className="h-4 w-4 shrink-0 text-[#5b21b6]" />
                  <div>
                    <p className="text-xs font-bold text-[#0b0914]">{item.titulo}</p>
                    <p className="text-[11px] text-[#70688a]">{item.meta}</p>
                  </div>
                </div>
                <Download className="h-4 w-4 shrink-0 text-[#0891b2]" />
              </button>
            ))}
          </div>
        </section>

        {/* Envíos automáticos programados */}
        <section className="card-elevated rounded-2xl p-4 sm:p-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CalendarClock className="h-4 w-4 text-[#5b21b6]" />
              <div>
                <h3 className="text-sm font-bold text-[#0b0914]">Envíos automáticos programados</h3>
                <p className="text-xs text-[#70688a]">
                  Enviá reportes periódicos con el logo de {marca.nombre} a tu equipo o clientes
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMostrarFormProg((prev) => !prev)}
              className="inline-flex items-center gap-1 rounded-xl bg-[#5b21b6] px-3 py-1.5 text-xs font-bold text-white transition hover:bg-[#4c1d95]"
            >
              <Plus className="h-3.5 w-3.5" />
              Programar envío
            </button>
          </div>

          {mostrarFormProg ? (
            <form
              onSubmit={agregarProgramado}
              className="mt-4 space-y-3 rounded-xl border border-[#ddd4f7] bg-[#f4f1fc]/60 p-3.5"
            >
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  value={nuevoTitulo}
                  onChange={(e) => setNuevoTitulo(e.target.value)}
                  placeholder="Título (ej. Reporte semanal clientes)"
                  className="rounded-xl border border-[#e6e3ec] bg-white px-3 py-2 text-xs text-[#0b0914] focus:border-[#5b21b6] focus:outline-none"
                />
                <input
                  type="text"
                  required
                  value={nuevosDest}
                  onChange={(e) => setNuevosDest(e.target.value)}
                  placeholder="Emails o grupo WhatsApp"
                  className="rounded-xl border border-[#e6e3ec] bg-white px-3 py-2 text-xs text-[#0b0914] focus:border-[#5b21b6] focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <select
                  value={nuevaPlantilla}
                  onChange={(e) => setNuevaPlantilla(e.target.value as PlantillaReporte)}
                  className="rounded-xl border border-[#e6e3ec] bg-white px-3 py-2 text-xs font-semibold text-[#0b0914]"
                >
                  {PLANTILLAS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nombre}
                    </option>
                  ))}
                </select>
                <select
                  value={nuevaFrecuencia}
                  onChange={(e) =>
                    setNuevaFrecuencia(e.target.value as ReporteProgramado["frecuencia"])
                  }
                  className="rounded-xl border border-[#e6e3ec] bg-white px-3 py-2 text-xs font-semibold text-[#0b0914]"
                >
                  <option value="Diario · 08:00">Diario · 08:00</option>
                  <option value="Semanal · Lunes 08:30">Semanal · Lunes 08:30</option>
                  <option value="Mensual · Día 1">Mensual · Día 1</option>
                </select>
                <select
                  value={nuevoCanal}
                  onChange={(e) => setNuevoCanal(e.target.value as ReporteProgramado["canal"])}
                  className="rounded-xl border border-[#e6e3ec] bg-white px-3 py-2 text-xs font-semibold text-[#0b0914]"
                >
                  <option value="Email + PDF">Email + PDF</option>
                  <option value="WhatsApp resumen">WhatsApp resumen</option>
                  <option value="Email + CSV">Email + CSV</option>
                </select>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setMostrarFormProg(false)}
                  className="rounded-lg px-3 py-1.5 text-xs font-semibold text-[#524c63]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 rounded-lg bg-[#5b21b6] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#4c1d95]"
                >
                  <Send className="h-3 w-3 text-[#00e5a0]" />
                  Guardar programación
                </button>
              </div>
            </form>
          ) : null}

          <div className="mt-4 space-y-2.5">
            {reportesProgramados.map((r) => (
              <div
                key={r.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e8e5f2] bg-[#f9f8fc] p-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-xs font-bold text-[#0b0914]">{r.titulo}</p>
                    <span className="rounded-full bg-[#f4f1fc] px-2 py-0.5 text-[10px] font-bold text-[#5b21b6]">
                      {r.frecuencia}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-[#524c63] ring-1 ring-[#e8e5f2]">
                      <Mail className="h-2.5 w-2.5" />
                      {r.canal}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-[11px] text-[#70688a]">
                    Para: {r.destinatarios}
                    {r.incluirLogo ? " · Con logo de empresa" : ""}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => alternarProgramado(r.id)}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-extrabold transition ${
                      r.activo
                        ? "bg-[#00e5a0] text-[#0b0914]"
                        : "bg-slate-200 text-slate-600"
                    }`}
                  >
                    {r.activo ? "Activo" : "Pausado"}
                  </button>
                  <button
                    type="button"
                    onClick={() => eliminarProgramado(r.id)}
                    aria-label={`Eliminar ${r.titulo}`}
                    className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 flex items-center gap-2 rounded-xl border border-[#e8e5f2] bg-white px-3 py-2 text-[11px] text-[#70688a]">
            <Building2 className="h-3.5 w-3.5 shrink-0 text-[#5b21b6]" />
            <span>
              Cada empresa puede tener su propio logo y plantilla; el envío automático se ejecuta
              vía Vercel Schedules al conectar Supabase en producción.
            </span>
          </div>
        </section>
      </div>
    </div>
  );
}
