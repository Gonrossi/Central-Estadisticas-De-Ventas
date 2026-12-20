"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import {
  Activity,
  BarChart3,
  Check,
  ChevronsUpDown,
  Layers,
  Megaphone,
  Menu,
  Package,
  Plug,
  ShoppingBag,
  X,
} from "lucide-react";
import { usePanel } from "./contexto-panel";
import { numero } from "@/lib/formato";
import type { Moneda, Periodo } from "@/lib/metricas";

const NAV_ITEMS = [
  { href: "/", label: "Resumen", descripcion: "KPIs globales y MER", icon: BarChart3 },
  { href: "/ventas", label: "Ventas", descripcion: "Canales y comisiones", icon: ShoppingBag },
  { href: "/publicidad", label: "Publicidad", descripcion: "Meta, Google y TikTok", icon: Megaphone },
  { href: "/trafico", label: "Tráfico", descripcion: "GA4 y conversión web", icon: Activity },
  { href: "/productos", label: "Productos", descripcion: "SKUs unificados y stock", icon: Package },
  { href: "/conexiones", label: "Conexiones", descripcion: "OAuth e integraciones", icon: Plug },
] as const;

const PERIODOS: { valor: Periodo; etiqueta: string }[] = [
  { valor: 7, etiqueta: "7D" },
  { valor: 30, etiqueta: "30D" },
  { valor: 90, etiqueta: "90D" },
];

const MONEDAS: Moneda[] = ["ARS", "USD"];

const RUTAS_PUBLICAS = new Set(["/landing", "/privacidad", "/terminos", "/login"]);

function inicialesMarca(nombre: string): string {
  return nombre
    .split(" ")
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();
}

function colorAvatar(id: string): string {
  return id === "casa-botanica"
    ? "from-emerald-500 to-teal-600"
    : "from-blue-500 to-indigo-600";
}

function metaRuta(pathname: string) {
  return NAV_ITEMS.find((n) => n.href === pathname) ?? NAV_ITEMS[0];
}

export function Shell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const {
    marca,
    marcas,
    marcaId,
    setMarcaId,
    periodo,
    setPeriodo,
    moneda,
    setMoneda,
    cambioPromedio,
  } = usePanel();
  const [menuMovil, setMenuMovil] = useState(false);
  const [selectorAbierto, setSelectorAbierto] = useState(false);

  if (RUTAS_PUBLICAS.has(pathname)) {
    return <>{children}</>;
  }

  const conexionesActivas = marca.conexiones.filter((c) => c.estado === "activa").length;
  const conexionesAlerta = marca.conexiones.filter((c) => c.estado === "reconectar").length;
  const actualMeta = metaRuta(pathname);

  return (
    <div className="min-h-screen bg-[#f4f6fa] text-slate-900">
      {/* Barra lateral fija en escritorio (tema oscuro elegante) */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-slate-800/80 bg-[#0b1120] text-slate-200 lg:flex">
        {/* Identidad */}
        <div className="flex h-16 items-center justify-between border-b border-slate-800/80 px-5">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-sm shadow-blue-500/30">
              <Layers className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-semibold tracking-tight text-white">Unifica</p>
              <p className="text-[10px] font-medium tracking-wide text-slate-400">
                ANALÍTICA LATAM
              </p>
            </div>
          </Link>
          <span className="rounded-full bg-indigo-500/15 px-2 py-0.5 text-[10px] font-semibold text-indigo-300 ring-1 ring-indigo-500/30">
            Agencia
          </span>
        </div>

        {/* Selector interactivo de marca */}
        <div className="relative border-b border-slate-800/80 p-3.5">
          <p className="px-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Marca activa
          </p>
          <button
            type="button"
            onClick={() => setSelectorAbierto((prev) => !prev)}
            aria-expanded={selectorAbierto}
            aria-label="Cambiar marca activa"
            className="mt-1.5 flex w-full items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-900/90 px-2.5 py-2 text-left transition hover:border-slate-700 hover:bg-slate-800/80"
          >
            <span className="flex min-w-0 items-center gap-2.5">
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br text-xs font-bold text-white ${colorAvatar(marca.id)}`}
              >
                {inicialesMarca(marca.nombre)}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-xs font-semibold text-white">
                  {marca.nombre}
                </span>
                <span className="block truncate text-[11px] text-slate-400">
                  {marca.rubro} · {marca.sitioML}
                </span>
              </span>
            </span>
            <ChevronsUpDown className="h-4 w-4 shrink-0 text-slate-500" />
          </button>

          {selectorAbierto ? (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setSelectorAbierto(false)}
              />
              <div className="absolute right-3.5 left-3.5 z-20 mt-1.5 rounded-xl border border-slate-700/80 bg-slate-900 p-1.5 shadow-xl shadow-black/40">
                {marcas.map((m) => {
                  const activa = m.id === marcaId;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        setMarcaId(m.id);
                        setSelectorAbierto(false);
                      }}
                      className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition ${
                        activa
                          ? "bg-white/10 text-white"
                          : "text-slate-300 hover:bg-white/5 hover:text-white"
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-gradient-to-br text-[10px] font-bold text-white ${colorAvatar(m.id)}`}
                        >
                          {inicialesMarca(m.nombre)}
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate font-medium">{m.nombre}</span>
                          <span className="block truncate text-[10px] text-slate-400">
                            {m.rubro} · {m.sitioML}
                          </span>
                        </span>
                      </span>
                      {activa ? <Check className="h-3.5 w-3.5 shrink-0 text-blue-400" /> : null}
                    </button>
                  );
                })}
              </div>
            </>
          ) : null}
        </div>

        {/* Navegación principal */}
        <nav className="flex-1 space-y-1 p-3" aria-label="Navegación principal">
          <p className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Módulos
          </p>
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const activo = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={`group relative flex items-center justify-between rounded-xl px-3 py-2.5 text-[13px] font-medium transition-all ${
                  activo
                    ? "bg-white/10 text-white shadow-xs ring-1 ring-white/10"
                    : "text-slate-400 hover:bg-white/5 hover:text-slate-100"
                }`}
              >
                {activo ? (
                  <span className="absolute top-2 bottom-2 left-0 w-1 rounded-r-full bg-blue-400" />
                ) : null}
                <span className="flex items-center gap-2.5">
                  <Icon
                    className={`h-4 w-4 transition-colors ${
                      activo ? "text-blue-400" : "text-slate-500 group-hover:text-slate-300"
                    }`}
                  />
                  {label}
                </span>
                {href === "/conexiones" && conexionesAlerta > 0 ? (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                      activo
                        ? "bg-amber-400 text-slate-950"
                        : "bg-amber-500/20 text-amber-300 ring-1 ring-amber-500/30"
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
        <div className="space-y-3 border-t border-slate-800/80 p-3.5">
          <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                </span>
                <p className="text-xs font-medium text-slate-100">
                  {conexionesActivas} fuentes activas
                </p>
              </div>
              <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-400">
                Demo
              </span>
            </div>
            <p className="mt-1.5 text-[11px] text-slate-400">
              Histórico de 180 días · TC prom. ${numero(cambioPromedio)}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 px-1 text-[11px] text-slate-500">
            <Link href="/landing" className="transition hover:text-slate-200">
              Landing
            </Link>
            <Link href="/login" className="transition hover:text-slate-200">
              Ingresar
            </Link>
            <Link href="/privacidad" className="transition hover:text-slate-200">
              Privacidad
            </Link>
            <Link href="/terminos" className="transition hover:text-slate-200">
              Términos
            </Link>
          </div>
        </div>
      </aside>

      {/* Menú lateral desplegable en móvil */}
      {menuMovil ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setMenuMovil(false)}
          />
          <div className="fixed inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-[#0b1120] text-slate-200 shadow-2xl">
            <div className="flex h-16 items-center justify-between border-b border-slate-800 px-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white">
                  <Layers className="h-4 w-4" />
                </div>
                <span className="text-sm font-semibold text-white">Unifica</span>
              </div>
              <button
                type="button"
                onClick={() => setMenuMovil(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
                aria-label="Cerrar menú"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="border-b border-slate-800 p-4">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                Marca activa
              </p>
              <div className="mt-2 space-y-1.5">
                {marcas.map((m) => {
                  const activa = m.id === marcaId;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        setMarcaId(m.id);
                        setMenuMovil(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs ${
                        activa
                          ? "bg-white/10 text-white ring-1 ring-white/15"
                          : "text-slate-400 hover:bg-white/5"
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <span
                          className={`flex h-6 w-6 items-center justify-center rounded-md bg-gradient-to-br text-[10px] font-bold text-white ${colorAvatar(m.id)}`}
                        >
                          {inicialesMarca(m.nombre)}
                        </span>
                        <span>
                          <span className="block font-semibold">{m.nombre}</span>
                          <span className="block text-[10px] text-slate-400">{m.rubro}</span>
                        </span>
                      </span>
                      {activa ? <Check className="h-3.5 w-3.5 text-blue-400" /> : null}
                    </button>
                  );
                })}
              </div>
            </div>

            <nav className="flex-1 space-y-1 p-3">
              {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
                const activo = pathname === href;
                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setMenuMovil(false)}
                    className={`flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium ${
                      activo ? "bg-white/10 text-white" : "text-slate-400 hover:bg-white/5"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className={`h-4 w-4 ${activo ? "text-blue-400" : ""}`} />
                      {label}
                    </span>
                    {href === "/conexiones" && conexionesAlerta > 0 ? (
                      <span className="rounded-full bg-amber-400 px-1.5 py-0.5 text-[10px] font-semibold text-slate-950">
                        {conexionesAlerta}
                      </span>
                    ) : null}
                  </Link>
                );
              })}
            </nav>

            <div className="flex flex-wrap gap-4 border-t border-slate-800 px-4 py-3 text-xs text-slate-400">
              <Link href="/landing" onClick={() => setMenuMovil(false)}>
                Landing
              </Link>
              <Link href="/login" onClick={() => setMenuMovil(false)}>
                Ingresar
              </Link>
              <Link href="/privacidad" onClick={() => setMenuMovil(false)}>
                Privacidad
              </Link>
            </div>
          </div>
        </div>
      ) : null}

      {/* Contenido principal */}
      <div className="flex min-h-screen flex-col lg:pl-64">
        {/* Barra superior con filtros globales */}
        <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 bg-white/85 px-4 py-3 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMenuMovil(true)}
              className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 shadow-xs hover:bg-slate-50 lg:hidden"
              aria-label="Abrir menú"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-bold tracking-tight text-slate-950 sm:text-lg">
                  {actualMeta.label}
                </h1>
                <span className="hidden rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 sm:inline">
                  {actualMeta.descripcion}
                </span>
              </div>
              <p className="text-xs text-slate-500">
                {marca.nombre} · últimos {periodo} días
                {moneda === "USD" ? ` · TC prom. $${numero(cambioPromedio)}` : ""}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Selector de período */}
            <div
              className="inline-flex rounded-xl border border-slate-200/90 bg-slate-100/80 p-0.5"
              role="group"
              aria-label="Período de análisis"
            >
              {PERIODOS.map((p) => (
                <button
                  key={p.valor}
                  type="button"
                  onClick={() => setPeriodo(p.valor)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                    periodo === p.valor
                      ? "bg-white text-slate-950 shadow-xs"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  {p.etiqueta}
                </button>
              ))}
            </div>

            {/* Selector de moneda */}
            <div
              className="inline-flex rounded-xl border border-slate-200/90 bg-slate-100/80 p-0.5"
              role="group"
              aria-label="Moneda de visualización"
              title="Convertir al tipo de cambio diario ayuda a comparar períodos sin distorsión inflacionaria"
            >
              {MONEDAS.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMoneda(m)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                    moneda === m
                      ? "bg-slate-950 text-white shadow-xs"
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
        className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-slate-200 bg-white/95 backdrop-blur-md lg:hidden"
      >
        {NAV_ITEMS.slice(0, 5).map(({ href, label, icon: Icon }) => {
          const activo = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={`relative flex flex-col items-center gap-0.5 py-2 text-[10px] font-semibold transition ${
                activo ? "text-blue-600" : "text-slate-500"
              }`}
            >
              {activo ? (
                <span className="absolute top-0 h-0.5 w-8 rounded-full bg-blue-600" />
              ) : null}
              <Icon className="h-4 w-4" />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
