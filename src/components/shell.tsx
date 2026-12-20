"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import {
  Activity,
  BarChart3,
  Building2,
  Layers,
  Megaphone,
  Menu,
  Package,
  Plug,
  ShoppingBag,
  X,
} from "lucide-react";
import { usePanel } from "./contexto-panel";
import type { Moneda, Periodo } from "@/lib/metricas";

const NAV_ITEMS = [
  { href: "/", label: "Resumen", icon: BarChart3 },
  { href: "/ventas", label: "Ventas", icon: ShoppingBag },
  { href: "/publicidad", label: "Publicidad", icon: Megaphone },
  { href: "/trafico", label: "Tráfico", icon: Activity },
  { href: "/productos", label: "Productos", icon: Package },
  { href: "/conexiones", label: "Conexiones", icon: Plug },
] as const;

const PERIODOS: { valor: Periodo; etiqueta: string }[] = [
  { valor: 7, etiqueta: "7D" },
  { valor: 30, etiqueta: "30D" },
  { valor: 90, etiqueta: "90D" },
];

const MONEDAS: Moneda[] = ["ARS", "USD"];

const RUTAS_PUBLICAS = new Set(["/landing", "/privacidad", "/terminos", "/login"]);

function tituloPorRuta(pathname: string): string {
  const item = NAV_ITEMS.find((n) => n.href === pathname);
  return item ? item.label : "Resumen";
}

export function Shell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { marca, marcas, marcaId, setMarcaId, periodo, setPeriodo, moneda, setMoneda } =
    usePanel();
  const [menuMovil, setMenuMovil] = useState(false);

  if (RUTAS_PUBLICAS.has(pathname)) {
    return <>{children}</>;
  }

  const conexionesActivas = marca.conexiones.filter((c) => c.estado === "activa").length;
  const conexionesAlerta = marca.conexiones.filter((c) => c.estado === "reconectar").length;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Barra lateral fija en escritorio */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-slate-200 bg-white lg:flex">
        <div className="flex h-16 items-center gap-2.5 border-b border-slate-200 px-5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white">
            <Layers className="h-4 w-4" />
          </div>
          <div>
            <p className="text-sm font-semibold tracking-tight text-slate-900">Unifica</p>
            <p className="text-[11px] text-slate-500">Analítica LATAM</p>
          </div>
        </div>

        {/* Selector de marca (soporte multi-cliente / agencias) */}
        <div className="border-b border-slate-100 p-4">
          <label
            htmlFor="selector-marca-desktop"
            className="flex items-center justify-between text-[11px] font-medium uppercase tracking-wider text-slate-400"
          >
            <span>Marca activa</span>
            <span className="rounded bg-indigo-50 px-1.5 py-0.5 text-[10px] font-medium normal-case text-indigo-700">
              Agencia
            </span>
          </label>
          <div className="relative mt-1.5">
            <Building2 className="pointer-events-none absolute top-2.5 left-2.5 h-4 w-4 text-slate-400" />
            <select
              id="selector-marca-desktop"
              value={marcaId}
              onChange={(e) => setMarcaId(e.target.value)}
              className="w-full appearance-none rounded-lg border border-slate-200 bg-slate-50 py-2 pr-7 pl-8 text-xs font-medium text-slate-800 transition focus:border-blue-500 focus:bg-white focus:outline-none"
            >
              {marcas.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.nombre} ({m.sitioML})
                </option>
              ))}
            </select>
          </div>
          <p className="mt-1.5 text-[11px] text-slate-500">
            {marca.rubro} · {marca.pais}
          </p>
        </div>

        {/* Navegación principal */}
        <nav className="flex-1 space-y-1 p-3" aria-label="Navegación principal">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const activo = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  activo
                    ? "bg-slate-900 text-white"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4" />
                  {label}
                </span>
                {href === "/conexiones" && conexionesAlerta > 0 ? (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                      activo ? "bg-amber-400 text-slate-950" : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {conexionesAlerta}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>

        {/* Estado de sincronización y accesos públicos */}
        <div className="space-y-3 border-t border-slate-200 p-4">
          <div className="rounded-lg bg-slate-50 p-3">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <p className="text-xs font-medium text-slate-800">
                {conexionesActivas} fuentes activas
              </p>
            </div>
            <p className="mt-1 text-[11px] text-slate-500">
              Modo demo · Datos simulados de 180 días
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 px-1 text-[11px] text-slate-500">
            <Link href="/landing" className="hover:text-slate-900">
              Landing
            </Link>
            <Link href="/login" className="hover:text-slate-900">
              Ingresar
            </Link>
            <Link href="/privacidad" className="hover:text-slate-900">
              Privacidad
            </Link>
            <Link href="/terminos" className="hover:text-slate-900">
              Términos
            </Link>
          </div>
        </div>
      </aside>

      {/* Menú lateral desplegable en móvil */}
      {menuMovil ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            onClick={() => setMenuMovil(false)}
          />
          <div className="fixed inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-white shadow-xl">
            <div className="flex h-16 items-center justify-between border-b border-slate-200 px-4">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white">
                  <Layers className="h-4 w-4" />
                </div>
                <span className="text-sm font-semibold">Unifica</span>
              </div>
              <button
                type="button"
                onClick={() => setMenuMovil(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                aria-label="Cerrar menú"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="border-b border-slate-100 p-4">
              <label
                htmlFor="selector-marca-movil"
                className="text-[11px] font-medium uppercase tracking-wider text-slate-400"
              >
                Marca activa
              </label>
              <select
                id="selector-marca-movil"
                value={marcaId}
                onChange={(e) => setMarcaId(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-800"
              >
                {marcas.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.nombre} ({m.sitioML})
                  </option>
                ))}
              </select>
            </div>

            <nav className="flex-1 space-y-1 p-3">
              {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
                const activo = pathname === href;
                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setMenuMovil(false)}
                    className={`flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium ${
                      activo ? "bg-slate-900 text-white" : "text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4" />
                      {label}
                    </span>
                    {href === "/conexiones" && conexionesAlerta > 0 ? (
                      <span className="rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                        {conexionesAlerta}
                      </span>
                    ) : null}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
      ) : null}

      {/* Contenido principal */}
      <div className="flex min-h-screen flex-col lg:pl-60">
        {/* Barra superior con filtros globales */}
        <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMenuMovil(true)}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
              aria-label="Abrir menú"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div>
              <h1 className="text-base font-semibold tracking-tight text-slate-900 sm:text-lg">
                {tituloPorRuta(pathname)}
              </h1>
              <p className="text-xs text-slate-500">
                {marca.nombre} · últimos {periodo} días
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Selector de período */}
            <div
              className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5"
              role="group"
              aria-label="Período de análisis"
            >
              {PERIODOS.map((p) => (
                <button
                  key={p.valor}
                  type="button"
                  onClick={() => setPeriodo(p.valor)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                    periodo === p.valor
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  {p.etiqueta}
                </button>
              ))}
            </div>

            {/* Selector de moneda (ARS / USD para evitar sesgo por inflación) */}
            <div
              className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5"
              role="group"
              aria-label="Moneda de visualización"
              title="Convertir al tipo de cambio diario ayuda a comparar períodos sin distorsión inflacionaria"
            >
              {MONEDAS.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMoneda(m)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                    moneda === m
                      ? "bg-slate-900 text-white shadow-xs"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-5 pb-24 sm:px-6 lg:pb-8">
          {children}
        </main>
      </div>

      {/* Barra inferior fija en móvil */}
      <nav
        aria-label="Navegación móvil"
        className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-slate-200 bg-white lg:hidden"
      >
        {NAV_ITEMS.slice(0, 5).map(({ href, label, icon: Icon }) => {
          const activo = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={`flex flex-col items-center gap-0.5 py-2 text-[10px] font-medium ${
                activo ? "text-slate-900" : "text-slate-500"
              }`}
            >
              <Icon className={`h-4 w-4 ${activo ? "text-blue-600" : ""}`} />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
