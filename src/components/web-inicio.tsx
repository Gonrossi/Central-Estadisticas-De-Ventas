"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import {
  ArrowRight,
  BarChart3,
  Building2,
  Calculator,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  FileSpreadsheet,
  Globe,
  ImagePlus,
  Layers,
  Lock,
  Plug,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  XCircle,
} from "lucide-react";
import { MarcoPublico } from "@/components/marco-publico";
import { PLATAFORMAS } from "@/lib/conectores/registro";
import { decimal, numero } from "@/lib/formato";
import { guardarSolicitudAccesoSupabase } from "@/lib/supabase/logos";

type TabHero = "pulso" | "reportes" | "alertas";
type TabModulo = "resumen" | "reportes" | "conexiones" | "publicidad" | "productos";

const PAISES_LATAM = [
  { codigo: "MLA", pais: "Argentina" },
  { codigo: "MLM", pais: "México" },
  { codigo: "MLB", pais: "Brasil" },
  { codigo: "MLC", pais: "Chile" },
  { codigo: "MCO", pais: "Colombia" },
  { codigo: "MLU", pais: "Uruguay" },
  { codigo: "MPE", pais: "Perú" },
];

const MODULOS_GALERIA: {
  id: TabModulo;
  titulo: string;
  subtitulo: string;
  href: string;
  cta: string;
  puntos: string[];
  badge: string;
  metricas: { label: string; valor: string; acento?: boolean }[];
}[] = [
  {
    id: "resumen",
    titulo: "Resumen Ejecutivo, Cascada P&L y Mapa Semanal",
    subtitulo:
      "Pasá de la facturación bruta a la contribución real post-comisiones y post-Ads, descubrí tus días más fuertes y alterná ARS / USD al instante.",
    href: "/panel",
    cta: "Abrir Resumen en vivo",
    badge: "3 VISTAS EN 1",
    puntos: [
      "Facturación bruta, comisiones, inversión en Ads y contribución neta en una sola cascada.",
      "Mapa de intensidad Lun–Dom para decidir cuándo escalar pauta.",
      "Vista Multi-Empresa para comparar todas tus marcas con su logo propio.",
    ],
    metricas: [
      { label: "Facturación 30D", valor: "US$ 93,1 k", acento: true },
      { label: "MER global", valor: "8,24x" },
      { label: "Retención post-Ads", valor: "76,7%" },
    ],
  },
  {
    id: "reportes",
    titulo: "Reportes Ejecutivos PDF con el Logo de cada Empresa",
    subtitulo:
      "Subí el logo oficial de tu marca o de cada cliente de tu agencia, elegí plantilla y descargá PDF profesional, CSV para Excel o resumen listo para WhatsApp.",
    href: "/panel/reportes",
    cta: "Probar Centro de Reportes",
    badge: "MARCA BLANCA",
    puntos: [
      "4 plantillas ejecutivas: Directorio, Performance Ads, SKU & Stock y Consolidado Agencia.",
      "Membrete imprimible con logo de empresa y opción de marca blanca pura.",
      "Envíos programados semanales o mensuales por Email y WhatsApp.",
    ],
    metricas: [
      { label: "Plantillas", valor: "4 listas", acento: true },
      { label: "Formatos", valor: "PDF · CSV · WA" },
      { label: "Ahorro semanal", valor: "~6 hs/marca" },
    ],
  },
  {
    id: "conexiones",
    titulo: "Conexiones OAuth Oficiales y Monitor de Salud",
    subtitulo:
      "Vinculá cuentas en minutos con acceso estrictamente de solo lectura, controlá frecuencias de sync, ejecutá backfills y auditá cada sincronización.",
    href: "/panel/conexiones",
    cta: "Explorar Conexiones",
    badge: "SOLO LECTURA",
    puntos: [
      "Tokens cifrados con AES-256-GCM y aislamiento multi-cliente (RLS).",
      "Detalle transparente de scopes OAuth, frecuencia (15m a 24h) y ventana hasta 180 días.",
      "Alertas automáticas cuando vence un token con reconexión en 1 clic.",
    ],
    metricas: [
      { label: "Plataformas", valor: "16 conectores", acento: true },
      { label: "Historial", valor: "180 días" },
      { label: "Seguridad", valor: "AES-256-GCM" },
    ],
  },
  {
    id: "publicidad",
    titulo: "Publicidad Unificada y Simulador de Presupuesto",
    subtitulo:
      "Compará Meta Ads, Google Ads y TikTok Ads junto al MER real (incluyendo ventas de Mercado Libre) y simulá reasignaciones de pauta antes de gastar.",
    href: "/panel/publicidad",
    cta: "Probar Simulador Ads",
    badge: "MER + SIMULADOR",
    puntos: [
      "Separa el ROAS inflado de cada red del MER real que entra en tu caja.",
      "Simulador interactivo para proyectar escala (−25% a +50%) y reasignación entre redes.",
      "Ranking ordenable de campañas con CPC, ROAS y exportación CSV.",
    ],
    metricas: [
      { label: "MER Real", valor: "8,24x", acento: true },
      { label: "ROAS Reportado", valor: "3,31x" },
      { label: "Redes juntas", valor: "Meta · Google · TT" },
    ],
  },
  {
    id: "productos",
    titulo: "Catálogo SKU Unificado y Días de Cobertura de Stock",
    subtitulo:
      "Cruzá publicaciones de Mercado Libre con productos de Tiendanube y Shopify por SKU para saber margen real y cuántos días de stock te quedan.",
    href: "/panel/productos",
    cta: "Ver Matriz de Productos",
    badge: "ALERTA QUIEBRE",
    puntos: [
      "Matriz interactiva de 4 cuadrantes: Estrellas, Alto Margen y Reposición urgente.",
      "Cálculo automático de días de cobertura según el ritmo real de venta diaria.",
      "Participación exacta de unidades entre marketplace y tienda propia por SKU.",
    ],
    metricas: [
      { label: "Margen catálogo", valor: "56,4%", acento: true },
      { label: "Cruce SKU", valor: "ML + TN + SH" },
      { label: "Alertas quiebre", valor: "Automáticas" },
    ],
  },
];

const PLANES = [
  {
    nombre: "Vendedor",
    publico: "Marcas que venden en Mercado Libre + 1 tienda propia",
    precioMensual: 49,
    destacado: false,
    items: [
      "1 empresa con logo personalizado",
      "Mercado Libre + Meta Ads + GA4 + Tienda",
      "Conversión diaria ARS / USD",
      "Reportes PDF y exportación CSV ilimitada",
      "Historial de 180 días",
    ],
  },
  {
    nombre: "Crecimiento",
    publico: "Equipos comerciales con pauta multi-canal y catálogo amplio",
    precioMensual: 119,
    destacado: true,
    items: [
      "Hasta 3 empresas con logo propio",
      "Todas las integraciones (incluye Google Ads, Shopify y TikTok)",
      "Simulador de presupuesto y Embudo GA4",
      "Envíos automáticos por Email y WhatsApp",
      "Alertas de stock y reconexión en tiempo real",
    ],
  },
  {
    nombre: "Agencia",
    publico: "Agencias de performance y consultoras e-commerce LATAM",
    precioMensual: 249,
    destacado: false,
    items: [
      "Empresas ilimitadas con logo y marca blanca",
      "Vista Consolidado Agencia (multi-empresa)",
      "Reportes PDF 100% marca blanca para clientes",
      "Accesos de solo lectura por cliente (RLS)",
      "Soporte prioritario y onboarding dedicado",
    ],
  },
];

const FAQS = [
  {
    q: "¿Unifique modifica mis campañas, precios o publicaciones?",
    a: "Nunca. Todos los conectores oficiales (Mercado Libre, Meta, Google Analytics 4, Google Ads, Tiendanube, Shopify y TikTok) se autentican con permisos estrictamente de solo lectura. Tus tokens OAuth se guardan cifrados con AES-256-GCM.",
  },
  {
    q: "¿Cómo resuelven que Mercado Libre no informe qué anuncio trajo cada venta?",
    a: "En lugar de inventar una atribución falsa, mostramos el ROAS reportado por cada red publicitaria junto al MER global (Facturación total de todos los canales / Inversión total en Ads) y la contribución neta post-Ads, que es la métrica real de negocio.",
  },
  {
    q: "¿Puedo subir el logo de mi empresa o el de cada cliente si soy agencia?",
    a: "Sí. Desde el portal podés sumar empresas ilimitadas y cargar el logo oficial de cada una (PNG, SVG, JPG o WebP). El logo aparece en la barra lateral, el comparativo multi-empresa y en los reportes PDF ejecutivos con opción marca blanca.",
  },
  {
    q: "¿Cómo funciona la comparación ARS / USD en países con inflación?",
    a: "Unifique almacena la cotización diaria del tipo de cambio y convierte cada día a su valor histórico correspondiente. Así podés comparar 30 o 90 días en moneda dura sin distorsiones nominales.",
  },
  {
    q: "¿Puedo probar la aplicación antes de conectar mis cuentas reales?",
    a: "Sí. El portal demo está 100% abierto con 180 días de datos realistas para múltiples empresas. Podés subir tu logo, probar reportes PDF/CSV, simular presupuesto y recorrer todas las vistas ahora mismo.",
  },
];

export function WebInicio() {
  const [tabHero, setTabHero] = useState<TabHero>("pulso");
  const [monedaHero, setMonedaHero] = useState<"USD" | "ARS">("USD");
  const [moduloActivo, setModuloActivo] = useState<TabModulo>("resumen");
  const [factMensualUsd, setFactMensualUsd] = useState(65000);
  const [adsMensualUsd, setAdsMensualUsd] = useState(9500);
  const [cantMarcas, setCantMarcas] = useState(2);
  const [facturacionAnual, setFacturacionAnual] = useState(true);
  const [faqAbierto, setFaqAbierto] = useState<number>(0);

  // Formulario de acceso anticipado / demo guiada
  const [emailLead, setEmailLead] = useState("");
  const [empresaLead, setEmpresaLead] = useState("");
  const [paisLead, setPaisLead] = useState("Argentina");
  const [enviandoLead, setEnviandoLead] = useState(false);
  const [leadEnviado, setLeadEnviado] = useState(false);

  const merCalc = adsMensualUsd > 0 ? factMensualUsd / adsMensualUsd : 0;
  const horasAhorradasMes = cantMarcas * 18;
  const planSugerido =
    cantMarcas >= 4 ? "Agencia" : cantMarcas >= 2 || factMensualUsd >= 50000 ? "Crecimiento" : "Vendedor";

  const moduloSeleccionado =
    MODULOS_GALERIA.find((m) => m.id === moduloActivo) ?? MODULOS_GALERIA[0];

  async function enviarLead(e: FormEvent) {
    e.preventDefault();
    if (!emailLead.trim()) return;
    setEnviandoLead(true);
    await guardarSolicitudAccesoSupabase({
      empresa: empresaLead,
      email: emailLead,
      pais: paisLead,
    });
    setEnviandoLead(false);
    setLeadEnviado(true);
  }

  return (
    <MarcoPublico>
      {/* ========================================================= */}
      {/* 1. HERO INTERACTIVO (OBSIDIANA + VIOLETA IMPERIAL + MENTA) */}
      {/* ========================================================= */}
      <section className="bg-hero-carbon border-b border-[#241e3b] text-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#6d28d9]/65 bg-[#5b21b6]/30 px-3 py-1 text-[11px] font-extrabold tracking-wide text-[#e2dbfc]">
                <Sparkles className="h-3.5 w-3.5 text-[#00e5a0]" />
                ANALYTICS E-COMMERCE & AGENCIAS LATAM · OAUTH SOLO LECTURA
              </span>

              <h1 className="mt-5 text-3xl font-black tracking-tight text-white sm:text-5xl sm:leading-[1.05]">
                Todas tus ventas y tu pauta de LATAM en un solo pulso
                <span className="text-[#00e5a0]">.</span>
              </h1>

              <p className="mt-4 text-base leading-relaxed text-[#b7b0ce] sm:text-lg">
                <strong className="text-white">Unifique</strong> conecta{" "}
                <strong className="text-zinc-100">
                  Mercado Libre, Meta Ads, Google Analytics 4, Google Ads, Tiendanube, Shopify y
                  TikTok Ads
                </strong>{" "}
                para mostrar tu MER real, tu rentabilidad neta y emitir reportes PDF con el logo de
                cada empresa.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  href="/panel"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#5b21b6] px-5 py-3 text-sm font-extrabold text-white shadow-lg shadow-[#5b21b6]/35 transition hover:bg-[#4c1d95]"
                >
                  Explorar portal interactivo
                  <ArrowRight className="h-4 w-4 text-[#00e5a0]" />
                </Link>
                <a
                  href="#acceso"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#00e5a0] px-5 py-3 text-sm font-extrabold text-[#0b0914] transition hover:bg-[#34f5b8]"
                >
                  Solicitar acceso anticipado
                </a>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#b7b0ce]">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#00e5a0]" />
                  Conversión diaria ARS / USD
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#00e5a0]" />
                  Reportes PDF con logo de tu empresa
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#00e5a0]" />
                  Sin instalar planillas
                </span>
              </div>
            </div>

            {/* Mockup interactivo en vivo dentro del Hero */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-[#2d254a] bg-[#161226] p-5 text-zinc-100 shadow-2xl shadow-black/50">
                <div className="flex items-center justify-between gap-2 border-b border-[#241e3b] pb-3">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#00e5a0]" />
                    <span className="text-[11px] font-extrabold tracking-wide text-[#00e5a0]">
                      VISTA EN VIVO · 30D
                    </span>
                  </div>

                  <div className="inline-flex rounded-lg bg-[#0b0914] p-0.5 text-[10px] font-extrabold">
                    {(["USD", "ARS"] as const).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setMonedaHero(m)}
                        className={`rounded-md px-2 py-0.5 transition ${
                          monedaHero === m
                            ? "bg-[#5b21b6] text-white"
                            : "text-[#8e86a8] hover:text-white"
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Pestañas del mockup */}
                <div className="mt-3 grid grid-cols-3 gap-1 rounded-xl bg-[#0b0914] p-1 text-[11px] font-bold">
                  {(
                    [
                      ["pulso", "Pulso & MER"],
                      ["reportes", "Marca blanca"],
                      ["alertas", "Alertas"],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setTabHero(id)}
                      className={`rounded-lg py-1.5 transition ${
                        tabHero === id
                          ? "bg-[#1e1833] text-[#00e5a0]"
                          : "text-[#8e86a8] hover:text-white"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {tabHero === "pulso" ? (
                  <div className="mt-4 space-y-3 tabular-nums">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="rounded-xl border border-[#241e3b] bg-[#0b0914] p-3.5">
                        <p className="text-[11px] text-[#b7b0ce]">Facturación total</p>
                        <p className="mt-1 text-xl font-black text-white">
                          {monedaHero === "USD" ? "US$ 93,1 k" : "$134,2 M"}
                        </p>
                        <p className="mt-0.5 text-[11px] font-extrabold text-[#00e5a0]">
                          +12,4% vs. anterior
                        </p>
                      </div>
                      <div className="rounded-xl border border-[#241e3b] bg-[#0b0914] p-3.5">
                        <p className="text-[11px] text-[#b7b0ce]">MER global</p>
                        <p className="mt-1 flex items-center gap-1 text-xl font-black text-[#c4b5fd]">
                          8,24x
                          <TrendingUp className="h-4 w-4 text-[#00e5a0]" />
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#b7b0ce]">
                          Ads: {monedaHero === "USD" ? "US$ 11,3 k" : "$16,3 M"}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-2 rounded-xl border border-[#241e3b] bg-[#0b0914] p-3.5 text-xs">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-bold text-zinc-200">Mix de canales</span>
                        <span className="font-bold text-[#00e5a0]">Post-Ads: 76,7%</span>
                      </div>
                      <div className="flex h-2.5 overflow-hidden rounded-full bg-[#241e3b]">
                        <div className="w-[59%] bg-[#f5b800]" />
                        <div className="w-[27%] bg-[#2563eb]" />
                        <div className="w-[14%] bg-[#10b981]" />
                      </div>
                      <div className="flex justify-between text-[11px] text-[#8e86a8]">
                        <span>Mercado Libre 59%</span>
                        <span>Tiendanube 27%</span>
                        <span>Shopify 14%</span>
                      </div>
                    </div>
                  </div>
                ) : null}

                {tabHero === "reportes" ? (
                  <div className="mt-4 space-y-3">
                    <div className="rounded-xl border border-[#2d254a] bg-[#0b0914] p-3.5">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-[#5b21b6] to-[#0891b2] text-xs font-black text-white">
                            ND
                          </span>
                          <div>
                            <p className="text-xs font-black text-white">Norte Deportivo</p>
                            <p className="text-[10px] text-[#00e5a0]">
                              Logo de empresa cargado · PDF Ejecutivo
                            </p>
                          </div>
                        </div>
                        <span className="rounded-full bg-[#00e5a0]/15 px-2 py-0.5 text-[10px] font-extrabold text-[#00e5a0]">
                          LISTO
                        </span>
                      </div>
                      <div className="mt-3 grid grid-cols-3 gap-2 text-center text-[10px]">
                        <span className="rounded-lg bg-[#161226] py-1.5 font-bold text-zinc-200">
                          PDF Marca Blanca
                        </span>
                        <span className="rounded-lg bg-[#161226] py-1.5 font-bold text-zinc-200">
                          CSV Excel
                        </span>
                        <span className="rounded-lg bg-[#161226] py-1.5 font-bold text-zinc-200">
                          WhatsApp
                        </span>
                      </div>
                    </div>
                    <p className="text-[11px] leading-relaxed text-[#b7b0ce]">
                      Subí el logo de cada empresa cliente y enviá reportes ejecutivos semanales sin
                      armar presentaciones a mano.
                    </p>
                  </div>
                ) : null}

                {tabHero === "alertas" ? (
                  <div className="mt-4 space-y-2.5 text-xs">
                    <div className="flex items-center justify-between rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2.5">
                      <div>
                        <p className="font-bold text-amber-200">Quiebre de stock en 4 días</p>
                        <p className="text-[11px] text-amber-100/75">
                          SKU CAMP-WIND-M · 4 unidades restantes
                        </p>
                      </div>
                      <span className="rounded-md bg-amber-400 px-2 py-0.5 text-[10px] font-black text-[#0b0914]">
                        URGENTE
                      </span>
                    </div>
                    <div className="flex items-center justify-between rounded-xl border border-[#00e5a0]/30 bg-[#00e5a0]/10 px-3 py-2.5">
                      <div>
                        <p className="font-bold text-[#00e5a0]">Día pico detectado: Viernes</p>
                        <p className="text-[11px] text-zinc-300">
                          +18% facturación sobre el promedio semanal
                        </p>
                      </div>
                      <span className="rounded-md bg-[#00e5a0] px-2 py-0.5 text-[10px] font-black text-[#0b0914]">
                        INSIGHT
                      </span>
                    </div>
                    <div className="flex items-center justify-between rounded-xl border border-[#6d28d9]/40 bg-[#5b21b6]/20 px-3 py-2.5">
                      <div>
                        <p className="font-bold text-[#e2dbfc]">6 fuentes sincronizadas</p>
                        <p className="text-[11px] text-[#b7b0ce]">
                          Último webhook Mercado Libre hace 4 min
                        </p>
                      </div>
                      <span className="text-[10px] font-extrabold text-[#c4b5fd]">99,4% OK</span>
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
          </div>

          {/* Tira de cobertura LATAM + integraciones */}
          <div className="mt-12 border-t border-[#241e3b] pt-7">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#8e86a8]">
                  <Globe className="h-3.5 w-3.5 text-[#00e5a0]" />
                  Cobertura LATAM:
                </span>
                {PAISES_LATAM.map((p) => (
                  <span
                    key={p.codigo}
                    className="rounded-lg border border-[#2a2245] bg-[#161226] px-2 py-1 text-[11px] font-bold text-zinc-200"
                  >
                    <span className="font-mono text-[#00e5a0]">{p.codigo}</span> {p.pais}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {PLATAFORMAS.map((p) => (
                <span
                  key={p.plataforma}
                  className="inline-flex items-center gap-2 rounded-full border border-[#2a2245] bg-[#161226]/90 px-3 py-1.5 text-xs font-semibold text-zinc-200"
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: p.color }}
                  />
                  {p.nombre}
                  <span className="text-[10px] text-[#8e86a8]">F{p.fase}</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 2. COMPARATIVA: ANTES VS CON UNIFIQUE                     */}
      {/* ========================================================= */}
      <section id="plataforma" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="max-w-2xl">
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#5b21b6]">
            Por qué Unifique
          </span>
          <h2 className="mt-1.5 text-2xl font-black tracking-tight text-[#0b0914] sm:text-3xl">
            De 7 pestañas y planillas rotas a un solo centro de decisiones
          </h2>
          <p className="mt-2 text-sm text-[#524c63]">
            Diseñado específicamente para cómo venden las empresas en Latinoamérica: marketplace
            dominante, tienda propia y pauta paga en paralelo.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="rounded-2xl border border-[#e8e5f2] bg-white p-6">
            <p className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-[11px] font-extrabold text-rose-700">
              <XCircle className="h-3.5 w-3.5" />
              EL PROBLEMA HOY
            </p>
            <h3 className="mt-3 text-lg font-black text-[#0b0914]">
              Datos fragmentados y decisiones a ciegas
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-[#524c63]">
              {[
                "Mercado Libre, Tiendanube, Meta y Google muestran números desconectados y monedas mezcladas.",
                "Meta y Google se atribuyen la misma venta mientras Mercado Libre no reporta origen de pauta.",
                "Horas perdidas todos los lunes copiando CSVs y armando PDFs manuales para socios o clientes.",
                "Quiebres de stock en SKUs ganadores por no cruzar inventario entre marketplace y tienda propia.",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-[#2a2245] bg-[#0b0914] p-6 text-white shadow-xl">
            <p className="inline-flex items-center gap-1.5 rounded-full bg-[#00e5a0] px-3 py-1 text-[11px] font-extrabold text-[#0b0914]">
              <CheckCircle2 className="h-3.5 w-3.5" />
              CON UNIFIQUE.
            </p>
            <h3 className="mt-3 text-lg font-black text-white">
              Una sola verdad financiera, lista para compartir
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-[#d4d0e2]">
              {[
                "MER global, cohortes LTV/CAC y cascada post-Ads actualizados cada hora.",
                "16 conectores LATAM + globales: Mercado Libre, Tiendanube, VTEX, Shopify, Mercado Pago, Meta, Google y ERP.",
                "Subí el logo de cada empresa y emití reportes PDF marca blanca o resúmenes de WhatsApp en 1 clic.",
                "Asistente Pulso IA integrado para responder margen, quiebre de stock y presupuesto al instante.",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#00e5a0]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Comparativa directa frente a referentes globales y LATAM */}
        <div className="mt-10 overflow-hidden rounded-2xl border border-[#e8e5f2] bg-white shadow-xs">
          <div className="border-b border-[#e8e5f2] bg-[#f9f8fc] px-5 py-4">
            <h3 className="text-sm font-black text-[#0b0914]">
              Comparativa: Unifique vs. otras plataformas de analítica
            </h3>
            <p className="mt-0.5 text-xs text-[#70688a]">
              Lo mejor de los referentes globales (Triple Whale / Polar) adaptado al ecosistema real
              de Latinoamérica
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead>
                <tr className="border-b border-[#e8e5f2] text-[11px] font-extrabold text-[#70688a]">
                  <th className="px-5 py-3">Capacidad</th>
                  <th className="bg-[#0b0914] px-4 py-3 text-center text-[#00e5a0]">Unifique.</th>
                  <th className="px-4 py-3 text-center">Triple Whale / Polar</th>
                  <th className="px-4 py-3 text-center">Real Trends / Nubi</th>
                  <th className="px-4 py-3 text-center">Planillas Excel</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f2eff7]">
                {[
                  ["Mercado Libre + Tiendanube + VTEX + Mercado Pago", "Nativo LATAM", "Solo Shopify / US", "Solo Mercado Libre", "Manual"],
                  ["Publicidad unificada (Meta, Google, TikTok) + MER real", "Incluido", "Incluido", "No", "Manual"],
                  ["Conversión histórica diaria ARS / USD", "Automática", "No", "No", "Se rompe"],
                  ["Cohortes de retención, LTV/CAC y Pulso IA", "Incluido", "Planes +US$ 300/mes", "No", "No"],
                  ["Reportes PDF marca blanca con logo de cada empresa", "Incluido", "Limitado", "No", "A mano"],
                  ["Precio inicial pensado para LATAM", "Desde US$ 39/mes", "US$ 179–500+/mes", "Solo 1 canal", "Horas/hombre"],
                ].map(([cap, uq, tw, rt, ex]) => (
                  <tr key={cap} className="hover:bg-[#f9f8fc]">
                    <td className="px-5 py-3 font-bold text-[#0b0914]">{cap}</td>
                    <td className="bg-[#0b0914]/[0.04] px-4 py-3 text-center font-extrabold text-[#5b21b6]">
                      {uq}
                    </td>
                    <td className="px-4 py-3 text-center text-[#524c63]">{tw}</td>
                    <td className="px-4 py-3 text-center text-[#524c63]">{rt}</td>
                    <td className="px-4 py-3 text-center text-[#70688a]">{ex}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 3. GALERÍA INTERACTIVA DE VISTAS DEL PORTAL               */}
      {/* ========================================================= */}
      <section id="modulos" className="border-y border-[#e8e5f2] bg-white py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#5b21b6]">
                Variedad de vistas y reportes
              </span>
              <h2 className="mt-1.5 text-2xl font-black tracking-tight text-[#0b0914] sm:text-3xl">
                Cada área del negocio con su propia perspectiva
              </h2>
            </div>
            <Link
              href="/panel"
              className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#5b21b6] hover:underline"
            >
              Recorrer todas las pantallas en vivo
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* Botonera de módulos */}
          <div className="mt-6 flex flex-wrap gap-2">
            {(
              [
                ["resumen", "Resumen & P&L", BarChart3],
                ["reportes", "Reportes + Logo", FileSpreadsheet],
                ["conexiones", "Conexiones OAuth", Plug],
                ["publicidad", "Publicidad & Simulador", TrendingUp],
                ["productos", "SKUs & Stock", Layers],
              ] as const
            ).map(([id, label, Icon]) => {
              const activa = moduloActivo === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setModuloActivo(id)}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold transition ${
                    activa
                      ? "bg-[#5b21b6] text-white shadow-sm"
                      : "border border-[#e6e3ec] bg-[#f9f8fc] text-[#524c63] hover:border-[#c4b5fd] hover:text-[#0b0914]"
                  }`}
                >
                  <Icon className={`h-3.5 w-3.5 ${activa ? "text-[#00e5a0]" : "text-[#5b21b6]"}`} />
                  {label}
                </button>
              );
            })}
          </div>

          {/* Tarjeta destacada del módulo activo */}
          <div className="mt-6 grid grid-cols-1 items-center gap-8 rounded-3xl border border-[#e8e5f2] bg-[#f9f8fc] p-6 sm:p-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-flex rounded-full bg-[#f4f1fc] px-3 py-1 text-[10px] font-extrabold tracking-wider text-[#5b21b6] ring-1 ring-[#ddd4f7]">
                {moduloSeleccionado.badge}
              </span>
              <h3 className="mt-3 text-xl font-black tracking-tight text-[#0b0914] sm:text-2xl">
                {moduloSeleccionado.titulo}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#524c63]">
                {moduloSeleccionado.subtitulo}
              </p>

              <ul className="mt-5 space-y-2.5 text-sm text-[#3f3b4d]">
                {moduloSeleccionado.puntos.map((pt) => (
                  <li key={pt} className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#5b21b6]" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-6">
                <Link
                  href={moduloSeleccionado.href}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0b0914] px-4 py-2.5 text-xs font-extrabold text-[#00e5a0] transition hover:bg-[#1e1833]"
                >
                  {moduloSeleccionado.cta}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-[#2a2245] bg-[#0b0914] p-5 text-white shadow-xl">
                <div className="flex items-center justify-between border-b border-[#241e3b] pb-3">
                  <span className="text-[11px] font-bold text-[#b7b0ce]">
                    Indicadores clave del módulo
                  </span>
                  <span className="rounded-full bg-[#00e5a0]/15 px-2 py-0.5 text-[10px] font-extrabold text-[#00e5a0]">
                    UNIFIQUE PRO
                  </span>
                </div>
                <div className="mt-4 space-y-3">
                  {moduloSeleccionado.metricas.map((m) => (
                    <div
                      key={m.label}
                      className="flex items-center justify-between rounded-xl border border-[#241e3b] bg-[#161226] px-4 py-3"
                    >
                      <span className="text-xs text-[#b7b0ce]">{m.label}</span>
                      <span
                        className={`text-base font-black tabular-nums ${
                          m.acento ? "text-[#00e5a0]" : "text-white"
                        }`}
                      >
                        {m.valor}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex items-center gap-2 rounded-xl border border-[#6d28d9]/40 bg-[#5b21b6]/20 px-3.5 py-2.5 text-[11px] text-[#e2dbfc]">
                  <ImagePlus className="h-4 w-4 shrink-0 text-[#00e5a0]" />
                  <span>Compatible con subida de logo propio por empresa y exportación PDF/CSV.</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 4. CALCULADORA INTERACTIVA DE MER Y AHORRO                */}
      {/* ========================================================= */}
      <section id="calculadora" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="grid grid-cols-1 items-center gap-8 rounded-3xl border border-[#2a2245] bg-[#0b0914] p-6 text-white shadow-2xl sm:p-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#5b21b6]/40 px-3 py-1 text-[11px] font-extrabold text-[#c4b5fd] ring-1 ring-[#6d28d9]/60">
              <Calculator className="h-3.5 w-3.5 text-[#00e5a0]" />
              CALCULADORA INTERACTIVA LATAM
            </span>
            <h2 className="mt-3 text-2xl font-black tracking-tight sm:text-3xl">
              Calculá tu MER global y cuántas horas de reportes ahorrás al mes
            </h2>
            <p className="mt-2 text-sm text-[#b7b0ce]">
              Ajustá tus números aproximados en dólares para estimar la eficiencia de tu operación.
            </p>

            <div className="mt-6 space-y-5">
              <div>
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-[#b7b0ce]">Facturación mensual total (todos los canales)</span>
                  <span className="text-[#00e5a0] tabular-nums">US$ {numero(factMensualUsd)}</span>
                </div>
                <input
                  type="range"
                  min={5000}
                  max={300000}
                  step={5000}
                  value={factMensualUsd}
                  onChange={(e) => setFactMensualUsd(Number(e.target.value))}
                  className="mt-2 w-full accent-[#00e5a0]"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-[#b7b0ce]">Inversión mensual en publicidad (Meta + Google + TikTok)</span>
                  <span className="text-[#06b6d4] tabular-nums">US$ {numero(adsMensualUsd)}</span>
                </div>
                <input
                  type="range"
                  min={500}
                  max={60000}
                  step={500}
                  value={adsMensualUsd}
                  onChange={(e) => setAdsMensualUsd(Number(e.target.value))}
                  className="mt-2 w-full accent-[#06b6d4]"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-[#b7b0ce]">Empresas / tiendas que gestionás</span>
                  <span className="text-[#c4b5fd] tabular-nums">
                    {cantMarcas} {cantMarcas === 1 ? "empresa" : "empresas"}
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={15}
                  step={1}
                  value={cantMarcas}
                  onChange={(e) => setCantMarcas(Number(e.target.value))}
                  className="mt-2 w-full accent-[#7c3aed]"
                />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#2d254a] bg-[#161226] p-6 lg:col-span-5">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#00e5a0]">
              Diagnóstico estimado
            </p>
            <div className="mt-4 grid grid-cols-2 gap-3 tabular-nums">
              <div className="rounded-xl border border-[#241e3b] bg-[#0b0914] p-4">
                <p className="text-[11px] text-[#8e86a8]">Tu MER global</p>
                <p className="mt-1 text-2xl font-black text-[#00e5a0]">{decimal(merCalc)}x</p>
                <p className="mt-0.5 text-[10px] text-[#b7b0ce]">
                  {merCalc >= 6 ? "Muy saludable" : merCalc >= 4 ? "En rango sólido" : "Optimizable"}
                </p>
              </div>
              <div className="rounded-xl border border-[#241e3b] bg-[#0b0914] p-4">
                <p className="text-[11px] text-[#8e86a8]">Tiempo ahorrado</p>
                <p className="mt-1 flex items-center gap-1 text-2xl font-black text-white">
                  <Clock className="h-4 w-4 text-[#ffb800]" />
                  {horasAhorradasMes}h
                </p>
                <p className="mt-0.5 text-[10px] text-[#b7b0ce]">por mes en planillas</p>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-[#6d28d9]/40 bg-[#5b21b6]/20 p-4">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#e2dbfc]">Plan recomendado:</span>
                <span className="rounded-full bg-[#00e5a0] px-2.5 py-0.5 text-[11px] font-black text-[#0b0914]">
                  {planSugerido}
                </span>
              </div>
              <p className="mt-2 text-[11px] text-[#b7b0ce]">
                Incluye reportes PDF con tu logo, alertas de stock y conversión diaria a USD.
              </p>
            </div>

            <Link
              href="/panel"
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#5b21b6] py-3 text-xs font-extrabold text-white transition hover:bg-[#4c1d95]"
            >
              Ver cómo quedaría mi panel
              <ArrowRight className="h-3.5 w-3.5 text-[#00e5a0]" />
            </Link>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 5. SEGURIDAD POR DISEÑO                                   */}
      {/* ========================================================= */}
      <section className="border-y border-[#e8e5f2] bg-white py-12">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 sm:px-6 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-extrabold text-[#5b21b6]">
              <Lock className="h-4 w-4" />
              SEGURIDAD Y PRIVACIDAD POR DISEÑO
            </div>
            <h2 className="mt-2 text-xl font-black text-[#0b0914]">
              Acceso estrictamente de solo lectura, AES-256-GCM y aislamiento RLS
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#524c63]">
              Unifique nunca modifica campañas, precios ni publicaciones. Cada organización y marca
              está aislada en PostgreSQL (Row Level Security) cumpliendo normativa LATAM (Ley
              25.326, LGPD y LFPDPPP).
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/privacidad"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#e6e3ec] px-4 py-2.5 text-xs font-bold text-[#0b0914] transition hover:bg-[#f9f8fc]"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-[#5b21b6]" />
              Política de privacidad
            </Link>
            <Link
              href="/terminos"
              className="rounded-xl border border-[#e6e3ec] px-4 py-2.5 text-xs font-bold text-[#0b0914] transition hover:bg-[#f9f8fc]"
            >
              Términos de servicio
            </Link>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 6. PLANES CON TOGGLE MENSUAL / ANUAL                      */}
      {/* ========================================================= */}
      <section id="planes" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-xl">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#5b21b6]">
              Planes transparentes
            </span>
            <h2 className="mt-1.5 text-2xl font-black tracking-tight text-[#0b0914] sm:text-3xl">
              Escalá de tu primera tienda a una cartera de clientes
            </h2>
          </div>

          <div className="inline-flex items-center gap-1 rounded-xl border border-[#e6e3ec] bg-white p-1 text-xs font-bold">
            <button
              type="button"
              onClick={() => setFacturacionAnual(false)}
              className={`rounded-lg px-3 py-1.5 transition ${
                !facturacionAnual ? "bg-[#5b21b6] text-white" : "text-[#70688a]"
              }`}
            >
              Mensual
            </button>
            <button
              type="button"
              onClick={() => setFacturacionAnual(true)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition ${
                facturacionAnual ? "bg-[#5b21b6] text-white" : "text-[#70688a]"
              }`}
            >
              Anual
              <span className="rounded-full bg-[#00e5a0] px-1.5 py-0.5 text-[10px] font-black text-[#0b0914]">
                −20%
              </span>
            </button>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
          {PLANES.map((plan) => {
            const precio = facturacionAnual
              ? Math.round(plan.precioMensual * 0.8)
              : plan.precioMensual;
            return (
              <div
                key={plan.nombre}
                className={`flex flex-col justify-between rounded-2xl border p-6 ${
                  plan.destacado
                    ? "border-[#5b21b6] bg-[#0b0914] text-white shadow-xl shadow-black/20"
                    : "card-elevated text-[#0b0914]"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-black">{plan.nombre}</h3>
                    {plan.destacado ? (
                      <span className="rounded-full bg-[#00e5a0] px-2.5 py-0.5 text-[10px] font-extrabold text-[#0b0914]">
                        POPULAR
                      </span>
                    ) : null}
                  </div>
                  <p
                    className={`mt-1 text-xs ${
                      plan.destacado ? "text-[#b7b0ce]" : "text-[#70688a]"
                    }`}
                  >
                    {plan.publico}
                  </p>

                  <div className="mt-5 flex items-baseline gap-1 tabular-nums">
                    <span className="text-3xl font-black">US$ {precio}</span>
                    <span
                      className={`text-xs ${plan.destacado ? "text-[#8e86a8]" : "text-[#70688a]"}`}
                    >
                      / mes {facturacionAnual ? "(facturado anual)" : ""}
                    </span>
                  </div>

                  <ul className="mt-5 space-y-2.5 text-sm">
                    {plan.items.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <Check
                          className={`mt-0.5 h-4 w-4 shrink-0 ${
                            plan.destacado ? "text-[#00e5a0]" : "text-[#5b21b6]"
                          }`}
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href="/panel"
                  className={`mt-6 inline-flex justify-center rounded-xl px-4 py-2.5 text-xs font-extrabold transition ${
                    plan.destacado
                      ? "bg-[#5b21b6] text-white hover:bg-[#4c1d95]"
                      : "bg-[#0b0914] text-white hover:bg-[#1e1833]"
                  }`}
                >
                  Probar en el portal demo →
                </Link>
              </div>
            );
          })}
        </div>
      </section>

      {/* ========================================================= */}
      {/* 7. FAQ + FORMULARIO DE ACCESO ANTICIPADO                  */}
      {/* ========================================================= */}
      <section id="faq" className="border-t border-[#e8e5f2] bg-white py-16">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#5b21b6]">
              Preguntas frecuentes
            </span>
            <h2 className="mt-1.5 text-2xl font-black tracking-tight text-[#0b0914]">
              Respuestas claras antes de conectar tu tienda
            </h2>

            <div className="mt-6 space-y-2.5">
              {FAQS.map((f, idx) => {
                const abierto = faqAbierto === idx;
                return (
                  <div
                    key={f.q}
                    className="overflow-hidden rounded-2xl border border-[#e8e5f2] bg-[#f9f8fc]"
                  >
                    <button
                      type="button"
                      onClick={() => setFaqAbierto(abierto ? -1 : idx)}
                      aria-expanded={abierto}
                      className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left text-xs font-extrabold text-[#0b0914] sm:text-sm"
                    >
                      <span>{f.q}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[#5b21b6] transition-transform ${
                          abierto ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {abierto ? (
                      <p className="border-t border-[#e8e5f2] bg-white px-4 py-3.5 text-xs leading-relaxed text-[#524c63]">
                        {f.a}
                      </p>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Formulario acceso anticipado / demo guiada */}
          <div id="acceso" className="lg:col-span-5">
            <div className="rounded-3xl border border-[#2a2245] bg-[#0b0914] p-6 text-white shadow-xl">
              <div className="flex items-center gap-2 text-xs font-extrabold text-[#00e5a0]">
                <Building2 className="h-4 w-4" />
                ONBOARDING ASISTIDO PARA LATAM
              </div>
              <h3 className="mt-2 text-xl font-black tracking-tight">
                Pedí acceso prioritario para tu empresa o agencia
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#b7b0ce]">
                Te ayudamos a vincular Mercado Libre, Meta Ads y GA4 y a configurar los reportes
                con tu logo.
              </p>

              {leadEnviado ? (
                <div className="mt-5 rounded-2xl border border-[#00e5a0]/40 bg-[#00e5a0]/10 p-4 text-xs">
                  <p className="font-extrabold text-[#00e5a0]">¡Solicitud registrada!</p>
                  <p className="mt-1 text-zinc-200">
                    Te escribiremos a <strong>{emailLead}</strong> para coordinar el onboarding de{" "}
                    <strong>{empresaLead || "tu empresa"}</strong> ({paisLead}).
                  </p>
                  <Link
                    href="/panel"
                    className="mt-3 inline-flex items-center gap-1 font-extrabold text-[#00e5a0] hover:underline"
                  >
                    Mientras tanto, explorá el portal demo →
                  </Link>
                </div>
              ) : (
                <form onSubmit={enviarLead} className="mt-5 space-y-3">
                  <div>
                    <label htmlFor="lead-empresa" className="block text-[11px] font-bold text-[#b7b0ce]">
                      Empresa o Agencia
                    </label>
                    <input
                      id="lead-empresa"
                      type="text"
                      required
                      value={empresaLead}
                      onChange={(e) => setEmpresaLead(e.target.value)}
                      placeholder="Ej. Tienda Sur / Agencia Pulso"
                      className="mt-1 w-full rounded-xl border border-[#2d254a] bg-[#161226] px-3 py-2.5 text-xs text-white placeholder-[#70688a] focus:border-[#00e5a0] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="lead-email" className="block text-[11px] font-bold text-[#b7b0ce]">
                      Email corporativo
                    </label>
                    <input
                      id="lead-email"
                      type="email"
                      required
                      value={emailLead}
                      onChange={(e) => setEmailLead(e.target.value)}
                      placeholder="nombre@empresa.com"
                      className="mt-1 w-full rounded-xl border border-[#2d254a] bg-[#161226] px-3 py-2.5 text-xs text-white placeholder-[#70688a] focus:border-[#00e5a0] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="lead-pais" className="block text-[11px] font-bold text-[#b7b0ce]">
                      País principal de operación
                    </label>
                    <select
                      id="lead-pais"
                      value={paisLead}
                      onChange={(e) => setPaisLead(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#2d254a] bg-[#161226] px-3 py-2.5 text-xs font-semibold text-white focus:border-[#00e5a0] focus:outline-none"
                    >
                      {PAISES_LATAM.map((p) => (
                        <option key={p.codigo} value={p.pais}>
                          {p.pais} ({p.codigo})
                        </option>
                      ))}
                    </select>
                  </div>
                  <button
                    type="submit"
                    disabled={enviandoLead}
                    className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#00e5a0] py-3 text-xs font-black text-[#0b0914] transition hover:bg-[#34f5b8] disabled:opacity-60"
                  >
                    {enviandoLead ? "Registrando solicitud..." : "Reservar onboarding gratuito"}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </MarcoPublico>
  );
}
