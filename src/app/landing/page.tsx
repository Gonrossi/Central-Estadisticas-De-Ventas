import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight,
  BarChart3,
  Building2,
  Check,
  Globe2,
  Layers,
  Lock,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import { MarcoPublico } from "@/components/marco-publico";
import { PLATAFORMAS } from "@/lib/conectores/registro";

export const metadata: Metadata = {
  title: "Unifique — Todas tus ventas y anuncios en un solo panel (LATAM)",
  description:
    "Centralizá Mercado Libre, Meta Ads, Google Analytics 4, Google Ads, Tiendanube, Shopify y TikTok Ads en un dashboard multi-moneda para vendedores y agencias.",
};

const PILARES = [
  {
    icono: Layers,
    titulo: "Mercado Libre + tienda propia juntos",
    descripcion:
      "Unificá ventas brutas, comisiones, ingresos netos y stock por SKU entre Mercado Libre, Tiendanube y Shopify sin hojas de cálculo manuales.",
  },
  {
    icono: BarChart3,
    titulo: "MER global sin promesas falsas",
    descripcion:
      "Combinamos tu facturación total contra la inversión publicitaria total (Meta, Google Ads, TikTok) junto al ROAS reportado por cada red.",
  },
  {
    icono: Globe2,
    titulo: "Multi-moneda pensada para LATAM",
    descripcion:
      "Compará períodos en moneda local o convertidos a USD al tipo de cambio diario para evitar distorsiones por inflación.",
  },
  {
    icono: Building2,
    titulo: "Multi-marca para agencias y equipos",
    descripcion:
      "Administrá múltiples clientes desde una sola cuenta con aislamiento por organización, roles y accesos de solo lectura.",
  },
];

const PLANES = [
  {
    nombre: "Inicial",
    publico: "Para vendedores independientes",
    items: ["1 marca", "Hasta 3 conexiones", "Sincronización diaria", "Conversión ARS / USD"],
  },
  {
    nombre: "Pro",
    publico: "Para pymes multicanal",
    destacado: true,
    items: [
      "Hasta 3 marcas",
      "Todas las plataformas",
      "Catálogo unificado por SKU",
      "Alertas de stock y caídas de venta",
    ],
  },
  {
    nombre: "Agencia",
    publico: "Para agencias de marketing y consultoras",
    items: [
      "Marcas ilimitadas",
      "Accesos de solo lectura para clientes",
      "Informes programados marca blanca",
      "Soporte prioritario",
    ],
  },
];

export default function PaginaLanding() {
  return (
    <MarcoPublico>
      {/* Hero con vista previa del panel */}
      <section className="bg-hero-mesh border-b border-slate-200/80">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 ring-1 ring-blue-200/70">
                <ShieldCheck className="h-3.5 w-3.5" />
                Integraciones oficiales OAuth · Solo lectura
              </span>
              <h1 className="mt-5 text-3xl font-bold tracking-tight text-slate-950 sm:text-5xl sm:leading-[1.1]">
                Todas tus ventas y tu pauta de LATAM en un solo panel.
              </h1>
              <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
                Unifique centraliza{" "}
                <strong className="text-slate-900">
                  Mercado Libre, Meta Ads, Google Analytics 4, Google Ads, Tiendanube, Shopify y
                  TikTok Ads
                </strong>{" "}
                para saber cuánto vendiste, cuánto invertiste y qué productos dejan margen real.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#4f46e5] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#3730a3]"
                >
                  Explorar panel interactivo
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition hover:bg-slate-50"
                >
                  Ingresar o crear cuenta
                </Link>
              </div>
            </div>

            {/* Tarjeta visual de muestra del panel */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-slate-800 bg-[#090d1a] p-5 text-slate-100 shadow-2xl shadow-slate-900/20">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                    <span className="text-xs font-semibold text-white">
                      Resumen Unifique · 30D
                    </span>
                  </div>
                  <span className="rounded-md bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-slate-300">
                    ARS / USD
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3 tabular-nums">
                  <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
                    <p className="text-[11px] text-slate-400">Facturación total</p>
                    <p className="mt-1 text-lg font-bold text-white">US$ 93,1 k</p>
                    <p className="mt-0.5 text-[10px] font-medium text-emerald-400">
                      +12,4% vs. anterior
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
                    <p className="text-[11px] text-slate-400">MER global</p>
                    <p className="mt-1 flex items-center gap-1 text-lg font-bold text-indigo-300">
                      8,24x
                      <TrendingUp className="h-4 w-4" />
                    </p>
                    <p className="mt-0.5 text-[10px] text-slate-400">Ventas / Ads totales</p>
                  </div>
                </div>

                <div className="mt-4 space-y-2.5 rounded-xl border border-slate-800 bg-slate-900/70 p-3.5 text-xs">
                  <p className="text-[11px] font-semibold text-slate-300">Mix de ventas</p>
                  <div className="flex h-2.5 overflow-hidden rounded-full bg-slate-800">
                    <div className="w-[59%] bg-amber-400" />
                    <div className="w-[27%] bg-blue-500" />
                    <div className="w-[14%] bg-emerald-400" />
                  </div>
                  <div className="flex justify-between text-[11px] text-slate-400">
                    <span>Mercado Libre 59%</span>
                    <span>Tiendanube 27%</span>
                    <span>Shopify 14%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Tira de integraciones */}
          <div className="mt-14 border-t border-slate-200/70 pt-8">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Plataformas soportadas y hoja de ruta
            </p>
            <div className="mt-3.5 flex flex-wrap gap-2">
              {PLATAFORMAS.map((p) => (
                <span
                  key={p.plataforma}
                  className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs"
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: p.color }}
                  />
                  {p.nombre}
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500">
                    F{p.fase}
                  </span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Pilares */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-slate-950">
            Pensado para cómo se vende en Latinoamérica
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Las herramientas internacionales ignoran Mercado Libre y la multi-moneda regional.
            Unifique nace desde esa realidad.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
          {PILARES.map(({ icono: Icon, titulo, descripcion }) => (
            <div key={titulo} className="card-elevated rounded-2xl p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#090d1a] text-white">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-slate-950">{titulo}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{descripcion}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Seguridad y transparencia */}
      <section className="border-y border-slate-200/80 bg-white py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-700">
                <Lock className="h-4 w-4" />
                Seguridad y privacidad por diseño
              </div>
              <h2 className="mt-2 text-xl font-bold text-slate-950">
                Acceso estrictamente de solo lectura y tokens cifrados
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Unifique nunca modifica campañas, precios ni publicaciones. Solo consulta métricas
                agregadas y órdenes necesarias para reportes. Los tokens OAuth se cifran con
                AES-256-GCM y cada organización está aislada a nivel de base de datos (RLS).
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/privacidad"
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-800 transition hover:bg-slate-50"
              >
                Leer política de privacidad
              </Link>
              <Link
                href="/terminos"
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-800 transition hover:bg-slate-50"
              >
                Ver términos de servicio
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Planes */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-slate-950">
            Estructura de planes
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Precios en moneda local o USD según el país al lanzar la beta pública.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
          {PLANES.map((plan) => (
            <div
              key={plan.nombre}
              className={`flex flex-col justify-between rounded-2xl border p-6 ${
                plan.destacado
                  ? "border-indigo-500/40 bg-[#090d1a] text-white shadow-xl shadow-slate-900/15"
                  : "card-elevated text-slate-900"
              }`}
            >
              <div>
                <h3 className="text-lg font-bold">{plan.nombre}</h3>
                <p
                  className={`mt-1 text-xs ${
                    plan.destacado ? "text-slate-400" : "text-slate-500"
                  }`}
                >
                  {plan.publico}
                </p>
                <ul className="mt-5 space-y-2.5 text-sm">
                  {plan.items.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Check
                        className={`mt-0.5 h-4 w-4 shrink-0 ${
                          plan.destacado ? "text-emerald-400" : "text-emerald-600"
                        }`}
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                href="/"
                className={`mt-6 inline-flex justify-center rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
                  plan.destacado
                    ? "bg-white text-slate-950 hover:bg-slate-100"
                    : "bg-slate-950 text-white hover:bg-slate-800"
                }`}
              >
                Probar demo
              </Link>
            </div>
          ))}
        </div>
      </section>
    </MarcoPublico>
  );
}
