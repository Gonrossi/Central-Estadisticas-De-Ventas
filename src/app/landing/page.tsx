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
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { MarcoPublico } from "@/components/marco-publico";
import { PLATAFORMAS } from "@/lib/conectores/registro";

export const metadata: Metadata = {
  title: "Unifique — Todas tus ventas y tu pauta de LATAM en un solo pulso",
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
      {/* Hero oscuro de alto impacto (Obsidiana + Violeta + Menta Eléctrica) */}
      <section className="bg-hero-carbon border-b border-[#241e3b] text-white">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-22">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#7c3aed]/60 bg-[#7c3aed]/20 px-3 py-1 text-[11px] font-extrabold tracking-wide text-[#ddd6fe]">
                <Sparkles className="h-3.5 w-3.5 text-[#00e5a0]" />
                OAUTH OFICIAL · SOLO LECTURA · HECHO PARA LATAM
              </span>
              <h1 className="mt-5 text-3xl font-black tracking-tight text-white sm:text-5xl sm:leading-[1.06]">
                Todas tus ventas y tu pauta de LATAM en un solo pulso
                <span className="text-[#00e5a0]">.</span>
              </h1>
              <p className="mt-4 text-base leading-relaxed text-[#b7b0ce] sm:text-lg">
                <strong className="text-white">Unifique</strong> centraliza{" "}
                <strong className="text-zinc-200">
                  Mercado Libre, Meta Ads, Google Analytics 4, Google Ads, Tiendanube, Shopify y
                  TikTok Ads
                </strong>{" "}
                para saber cuánto vendiste, cuánto invertiste y qué productos dejan margen real.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#7c3aed] px-5 py-3 text-sm font-extrabold text-white shadow-lg shadow-[#7c3aed]/30 transition hover:bg-[#5b21b6]"
                >
                  Explorar panel interactivo
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#00e5a0] px-5 py-3 text-sm font-extrabold text-[#0b0914] transition hover:bg-[#34f5b8]"
                >
                  Ingresar o crear cuenta
                </Link>
              </div>
            </div>

            {/* Tarjeta visual de muestra del panel */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-[#2a2245] bg-[#161226] p-5 text-zinc-100 shadow-2xl shadow-black/50">
                <div className="flex items-center justify-between border-b border-[#241e3b] pb-3">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#00e5a0]" />
                    <span className="text-xs font-extrabold tracking-wide text-[#00e5a0]">
                      UNIFIQUE EN VIVO · 30D
                    </span>
                  </div>
                  <span className="rounded-md bg-[#241e3b] px-2 py-0.5 text-[10px] font-bold text-zinc-300">
                    ARS / USD
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3 tabular-nums">
                  <div className="rounded-xl border border-[#241e3b] bg-[#0b0914] p-3.5">
                    <p className="text-[11px] font-medium text-[#b7b0ce]">Facturación total</p>
                    <p className="mt-1 text-xl font-black text-white">US$ 93,1 k</p>
                    <p className="mt-0.5 text-[11px] font-extrabold text-[#00e5a0]">
                      +12,4% vs. anterior
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#241e3b] bg-[#0b0914] p-3.5">
                    <p className="text-[11px] font-medium text-[#b7b0ce]">MER global</p>
                    <p className="mt-1 flex items-center gap-1 text-xl font-black text-[#a78bfa]">
                      8,24x
                      <TrendingUp className="h-4 w-4" />
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#b7b0ce]">Ventas / Ads totales</p>
                  </div>
                </div>

                <div className="mt-4 space-y-2.5 rounded-xl border border-zinc-800 bg-[#0a0a0d] p-3.5 text-xs">
                  <p className="text-[11px] font-bold text-zinc-300">Mix de ventas</p>
                  <div className="flex h-2.5 overflow-hidden rounded-full bg-zinc-800">
                    <div className="w-[59%] bg-[#f5b800]" />
                    <div className="w-[27%] bg-[#2563eb]" />
                    <div className="w-[14%] bg-[#10b981]" />
                  </div>
                  <div className="flex justify-between text-[11px] text-zinc-400">
                    <span>Mercado Libre 59%</span>
                    <span>Tiendanube 27%</span>
                    <span>Shopify 14%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Tira de integraciones */}
          <div className="mt-14 border-t border-zinc-800 pt-8">
            <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
              Plataformas soportadas y hoja de ruta
            </p>
            <div className="mt-3.5 flex flex-wrap gap-2">
              {PLATAFORMAS.map((p) => (
                <span
                  key={p.plataforma}
                  className="inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-[#15151b] px-3 py-1.5 text-xs font-semibold text-zinc-200"
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: p.color }}
                  />
                  {p.nombre}
                  <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] font-bold text-zinc-400">
                    F{p.fase}
                  </span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Pilares sobre Marfil Editorial */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-black tracking-tight text-[#0a0a0d]">
            Pensado para cómo se vende en Latinoamérica
          </h2>
          <p className="mt-2 text-sm text-zinc-600">
            Las herramientas internacionales ignoran Mercado Libre y la multi-moneda regional.
            Unifique nace desde esa realidad.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
          {PILARES.map(({ icono: Icon, titulo, descripcion }) => (
            <div key={titulo} className="card-elevated rounded-2xl p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0b0914] text-[#00e5a0]">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-bold text-[#0a0a0d]">{titulo}</h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-600">{descripcion}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Seguridad y transparencia */}
      <section className="border-y border-[#e7e5e0] bg-white py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs font-extrabold text-[#7c3aed]">
                <Lock className="h-4 w-4" />
                SEGURIDAD Y PRIVACIDAD POR DISEÑO
              </div>
              <h2 className="mt-2 text-xl font-black text-[#0a0a0d]">
                Acceso estrictamente de solo lectura y tokens cifrados
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                Unifique nunca modifica campañas, precios ni publicaciones. Solo consulta métricas
                agregadas y órdenes necesarias para reportes. Los tokens OAuth se cifran con
                AES-256-GCM y cada organización está aislada a nivel de base de datos (RLS).
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/privacidad"
                className="rounded-xl border border-[#e7e5e0] px-4 py-2.5 text-xs font-bold text-[#0a0a0d] transition hover:bg-[#f8f7f4]"
              >
                Leer política de privacidad
              </Link>
              <Link
                href="/terminos"
                className="rounded-xl border border-[#e7e5e0] px-4 py-2.5 text-xs font-bold text-[#0a0a0d] transition hover:bg-[#f8f7f4]"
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
          <h2 className="text-2xl font-black tracking-tight text-[#0a0a0d]">
            Estructura de planes
          </h2>
          <p className="mt-2 text-sm text-zinc-600">
            Precios en moneda local o USD según el país al lanzar la beta pública.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
          {PLANES.map((plan) => (
            <div
              key={plan.nombre}
              className={`flex flex-col justify-between rounded-2xl border p-6 ${
                plan.destacado
                  ? "border-[#7c3aed]/60 bg-[#0a0a0f] text-white shadow-xl shadow-black/20"
                  : "card-elevated text-[#0a0a0f]"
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
                <ul className="mt-5 space-y-2.5 text-sm">
                  {plan.items.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Check
                        className={`mt-0.5 h-4 w-4 shrink-0 ${
                          plan.destacado ? "text-[#00e5a0]" : "text-[#7c3aed]"
                        }`}
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                href="/"
                className={`mt-6 inline-flex justify-center rounded-xl px-4 py-2.5 text-xs font-extrabold transition ${
                  plan.destacado
                    ? "bg-[#7c3aed] text-white hover:bg-[#6d28d9]"
                    : "bg-[#0a0a0f] text-white hover:bg-[#1f1a2e]"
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
