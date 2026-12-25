"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  Activity,
  BarChart3,
  Bot,
  Check,
  ChevronsUpDown,
  FileSpreadsheet,
  Globe,
  ImagePlus,
  Megaphone,
  Menu,
  Package,
  Plug,
  Plus,
  Search,
  ShoppingBag,
  Users,
  X,
} from "lucide-react";
import { LogoUnifique } from "./logo-unifique";
import { AvatarMarca } from "./avatar-marca";
import { ModalMarca } from "./modal-marca";
import { AsistentePulso } from "./asistente-pulso";
import { PaletaComandos } from "./paleta-comandos";
import { usePanel } from "./contexto-panel";
import { numero } from "@/lib/formato";
import type { Moneda, Periodo } from "@/lib/metricas";

const NAV_ITEMS = [
  { href: "/panel", label: "Resumen", descripcion: "KPIs globales y MER", icon: BarChart3 },
  { href: "/panel/ventas", label: "Ventas", descripcion: "Canales y comisiones", icon: ShoppingBag },
  { href: "/panel/publicidad", label: "Publicidad", descripcion: "Meta, Google y TikTok", icon: Megaphone },
  { href: "/panel/trafico", label: "Tráfico", descripcion: "GA4 y embudo web", icon: Activity },
  { href: "/panel/productos", label: "Productos", descripcion: "SKUs unificados y stock", icon: Package },
  { href: "/panel/clientes", label: "Clientes", descripcion: "Cohortes, LTV y recompra", icon: Users },
  { href: "/panel/reportes", label: "Reportes", descripcion: "Informes, PDF y envíos", icon: FileSpreadsheet },
  { href: "/panel/conexiones", label: "Conexiones", descripcion: "16 integraciones OAuth/API", icon: Plug },
] as const;

const NAV_MOVIL = [NAV_ITEMS[0], NAV_ITEMS[1], NAV_ITEMS[5], NAV_ITEMS[6], NAV_ITEMS[7]];

const PERIODOS: { valor: Periodo; etiqueta: string }[] = [
  { valor: 7, etiqueta: "7D" },
  { valor: 30, etiqueta: "30D" },
  { valor: 90, etiqueta: "90D" },
];

const MONEDAS: Moneda[] = ["ARS", "USD"];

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
    abrirModalMarca,
  } = usePanel();
  const [menuMovil, setMenuMovil] = useState(false);
  const [selectorAbierto, setSelectorAbierto] = useState(false);
  const [iaAbierta, setIaAbierta] = useState(false);
  const [comandosAbierto, setComandosAbierto] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setComandosAbierto((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  if (!pathname.startsWith("/panel")) {
    return <>{children}</>;
  }

  const conexionesActivas = marca.conexiones.filter((c) => c.estado === "activa").length;
  const conexionesAlerta = marca.conexiones.filter((c) => c.estado === "reconectar").length;
  const actualMeta = metaRuta(pathname);

  return (
    <div className="min-h-screen bg-[#f9f8fc] text-[#0b0914] print:bg-white">
      {/* Barra lateral fija en escritorio (Obsidiana Nocturna #0B0914) */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-[#241e3b] bg-[#0b0914] text-zinc-200 lg:flex print:hidden">
        {/* Identidad */}
        <div className="flex h-16 items-center justify-between border-b border-[#241e3b] px-5">
          <Link href="/panel" aria-label="Unifique Resumen">
            <LogoUnifique tamano={36} variante="dark" subtitulo="LATAM COMMERCE" />
          </Link>
          <span className="rounded-full bg-[#00e5a0] px-2 py-0.5 text-[10px] font-extrabold text-[#0b0914]">
            PRO
          </span>
        </div>

        {/* Selector interactivo de marca + subida de logo */}
        <div className="relative border-b border-[#241e3b] p-3.5">
          <div className="flex items-center justify-between px-1">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#70688a]">
              Empresa activa
            </p>
            <button
              type="button"
              onClick={() => abrirModalMarca("logo")}
              className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-bold text-[#00e5a0] transition hover:bg-white/10"
              title="Subir o cambiar el logo de esta empresa"
            >
              <ImagePlus className="h-3 w-3" />
              {marca.logoUrl ? "Editar logo" : "Subir logo"}
            </button>
          </div>
          <button
            type="button"
            onClick={() => setSelectorAbierto((prev) => !prev)}
            aria-expanded={selectorAbierto}
            aria-label="Cambiar empresa activa"
            className="mt-1.5 flex w-full items-center justify-between gap-2 rounded-xl border border-[#2a2245] bg-[#161226] px-2.5 py-2 text-left transition hover:border-[#3d3263] hover:bg-[#1e1833]"
          >
            <span className="flex min-w-0 items-center gap-2.5">
              <AvatarMarca
                id={marca.id}
                nombre={marca.nombre}
                logoUrl={marca.logoUrl}
                logoFondo={marca.logoFondo}
                tamano="sm"
              />
              <span className="min-w-0">
                <span className="block truncate text-xs font-bold text-white">
                  {marca.nombre}
                </span>
                <span className="block truncate text-[11px] text-zinc-400">
                  {marca.rubro} · {marca.sitioML}
                </span>
              </span>
            </span>
            <ChevronsUpDown className="h-4 w-4 shrink-0 text-zinc-500" />
          </button>

          {selectorAbierto ? (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setSelectorAbierto(false)}
              />
              <div className="absolute right-3.5 left-3.5 z-20 mt-1.5 rounded-xl border border-[#2d254a] bg-[#151226] p-1.5 shadow-2xl shadow-black/70">
                <div className="max-h-56 space-y-0.5 overflow-y-auto">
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
                            : "text-zinc-300 hover:bg-white/5 hover:text-white"
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-2.5">
                          <AvatarMarca
                            id={m.id}
                            nombre={m.nombre}
                            logoUrl={m.logoUrl}
                            logoFondo={m.logoFondo}
                            tamano="xs"
                          />
                          <span className="min-w-0">
                            <span className="block truncate font-semibold">{m.nombre}</span>
                            <span className="block truncate text-[10px] text-zinc-400">
                              {m.rubro} · {m.sitioML}
                            </span>
                          </span>
                        </span>
                        {activa ? <Check className="h-3.5 w-3.5 shrink-0 text-[#00e5a0]" /> : null}
                      </button>
                    );
                  })}
                </div>
                <div className="mt-1.5 space-y-1 border-t border-white/10 pt-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectorAbierto(false);
                      abrirModalMarca("logo");
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-zinc-200 transition hover:bg-white/10"
                  >
                    <ImagePlus className="h-3.5 w-3.5 text-[#00e5a0]" />
                    Subir logo de empresa
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectorAbierto(false);
                      abrirModalMarca("nueva");
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-bold text-[#00e5a0] transition hover:bg-white/10"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Sumar nueva empresa
                  </button>
                </div>
              </div>
            </>
          ) : null}
        </div>

        {/* Navegación principal */}
        <nav className="flex-1 space-y-1 overflow-y-auto p-3" aria-label="Navegación principal">
          <p className="px-2.5 pb-1 text-[10px] font-bold uppercase tracking-wider text-zinc-500">
            Módulos
          </p>
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const activo = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={`group relative flex items-center justify-between rounded-xl px-3 py-2 text-[13px] font-semibold transition-all ${
                  activo
                    ? "bg-[#191922] text-white ring-1 ring-white/10"
                    : "text-zinc-400 hover:bg-white/5 hover:text-zinc-100"
                }`}
              >
                {activo ? (
                  <span className="absolute top-2 bottom-2 left-0 w-1 rounded-r-full bg-[#00e5a0]" />
                ) : null}
                <span className="flex items-center gap-2.5">
                  <Icon
                    className={`h-4 w-4 transition-colors ${
                      activo ? "text-[#00e5a0]" : "text-zinc-500 group-hover:text-zinc-300"
                    }`}
                  />
                  {label}
                </span>
                {href === "/panel/conexiones" && conexionesAlerta > 0 ? (
                  <span className="rounded-full bg-[#ffb800] px-1.5 py-0.5 text-[10px] font-extrabold text-[#0b0914]">
                    {conexionesAlerta}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>

        {/* Estado de sincronización y accesos públicos */}
        <div className="space-y-2.5 border-t border-zinc-800/90 p-3.5">
          <div className="rounded-xl border border-zinc-800 bg-[#15151b] p-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#00e5a0] opacity-60" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[#00e5a0]" />
                </span>
                <p className="text-xs font-bold text-[#00e5a0]">
                  {conexionesActivas} fuentes en vivo
                </p>
              </div>
              <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] font-semibold text-zinc-400">
                Demo
              </span>
            </div>
            <p className="mt-1.5 text-[11px] text-zinc-400">
              180 días · TC prom. ${numero(cambioPromedio)}
            </p>
          </div>

          <Link
            href="/"
            className="flex items-center justify-between rounded-xl border border-[#2d254a] bg-[#161226] px-3 py-2 text-xs font-bold text-zinc-200 transition hover:border-[#5b21b6] hover:text-white"
          >
            <span className="flex items-center gap-2">
              <Globe className="h-3.5 w-3.5 text-[#00e5a0]" />
              Web de inicio
            </span>
            <span className="text-[10px] text-[#00e5a0]">Abrir →</span>
          </Link>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 px-1 text-[11px] text-zinc-500">
            <Link href="/login" className="transition hover:text-white">
              Ingresar
            </Link>
            <Link href="/privacidad" className="transition hover:text-white">
              Privacidad
            </Link>
            <Link href="/terminos" className="transition hover:text-white">
              Términos
            </Link>
          </div>
        </div>
      </aside>

      {/* Menú lateral desplegable en móvil */}
      {menuMovil ? (
        <div className="fixed inset-0 z-50 lg:hidden print:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            onClick={() => setMenuMovil(false)}
          />
          <div className="fixed inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-[#0a0a0d] text-zinc-200 shadow-2xl">
            <div className="flex h-16 items-center justify-between border-b border-zinc-800 px-4">
              <LogoUnifique tamano={32} variante="dark" />
              <button
                type="button"
                onClick={() => setMenuMovil(false)}
                className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
                aria-label="Cerrar menú"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="border-b border-zinc-800 p-4">
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                  Empresa activa
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setMenuMovil(false);
                    abrirModalMarca("logo");
                  }}
                  className="text-[11px] font-bold text-[#00e5a0]"
                >
                  + Logo / Empresa
                </button>
              </div>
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
                          : "text-zinc-400 hover:bg-white/5"
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <AvatarMarca
                          id={m.id}
                          nombre={m.nombre}
                          logoUrl={m.logoUrl}
                          logoFondo={m.logoFondo}
                          tamano="xs"
                        />
                        <span>
                          <span className="block font-bold">{m.nombre}</span>
                          <span className="block text-[10px] text-zinc-400">{m.rubro}</span>
                        </span>
                      </span>
                      {activa ? <Check className="h-3.5 w-3.5 text-[#00e5a0]" /> : null}
                    </button>
                  );
                })}
              </div>
            </div>

            <nav className="flex-1 space-y-1 overflow-y-auto p-3">
              {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
                const activo = pathname === href;
                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setMenuMovil(false)}
                    className={`flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-semibold ${
                      activo ? "bg-[#191922] text-white" : "text-zinc-400 hover:bg-white/5"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className={`h-4 w-4 ${activo ? "text-[#00e5a0]" : ""}`} />
                      {label}
                    </span>
                    {href === "/panel/conexiones" && conexionesAlerta > 0 ? (
                      <span className="rounded-full bg-[#ffb800] px-1.5 py-0.5 text-[10px] font-extrabold text-[#0b0914]">
                        {conexionesAlerta}
                      </span>
                    ) : null}
                  </Link>
                );
              })}
            </nav>

            <div className="flex flex-wrap gap-4 border-t border-zinc-800 px-4 py-3 text-xs text-zinc-400">
              <Link href="/" onClick={() => setMenuMovil(false)} className="text-[#00e5a0] font-semibold">
                Web de inicio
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
      <div className="flex min-h-screen flex-col lg:pl-64 print:pl-0">
        {/* Barra superior con logo de empresa y filtros globales */}
        <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-[#e6e3ec] bg-white/90 px-4 py-3 backdrop-blur-md sm:px-6 print:hidden">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMenuMovil(true)}
              className="rounded-xl border border-[#e6e3ec] bg-white p-2 text-zinc-700 shadow-2xs hover:bg-zinc-50 lg:hidden"
              aria-label="Abrir menú"
            >
              <Menu className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => abrirModalMarca("logo")}
              title="Subir o editar logo de la empresa"
              className="group relative hidden shrink-0 rounded-xl transition hover:scale-105 sm:inline-flex"
            >
              <AvatarMarca
                id={marca.id}
                nombre={marca.nombre}
                logoUrl={marca.logoUrl}
                logoFondo={marca.logoFondo}
                tamano="md"
              />
              <span className="absolute -right-1 -bottom-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#5b21b6] text-white opacity-0 shadow-xs transition group-hover:opacity-100">
                <ImagePlus className="h-2.5 w-2.5" />
              </span>
            </button>

            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-black tracking-tight text-[#0a0a0f] sm:text-lg">
                  {actualMeta.label}
                </h1>
                <span className="hidden rounded-full bg-[#f2eff7] px-2.5 py-0.5 text-[11px] font-semibold text-[#524c63] sm:inline">
                  {actualMeta.descripcion}
                </span>
              </div>
              <p className="text-xs text-[#716b82]">
                {marca.nombre} · últimos {periodo} días
                {moneda === "USD" ? ` · TC prom. $${numero(cambioPromedio)}` : ""}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Buscador rápido Ctrl+K */}
            <button
              type="button"
              onClick={() => setComandosAbierto(true)}
              className="hidden items-center gap-2 rounded-xl border border-[#e6e3ec] bg-[#f9f8fc] px-2.5 py-1.5 text-xs font-semibold text-[#70688a] transition hover:border-[#c4b5fd] hover:text-[#0b0914] md:inline-flex"
              title="Abrir paleta de comandos (Ctrl+K)"
            >
              <Search className="h-3.5 w-3.5 text-[#5b21b6]" />
              <span className="hidden xl:inline">Buscar...</span>
              <kbd className="rounded bg-white px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#524c63] ring-1 ring-[#e6e3ec]">
                Ctrl K
              </kbd>
            </button>

            {/* Botón Pulso IA */}
            <button
              type="button"
              onClick={() => setIaAbierta(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0b0914] px-3 py-1.5 text-xs font-extrabold text-white shadow-xs transition hover:bg-[#1e1833]"
              title="Consultar al asistente analítico Pulso IA"
            >
              <Bot className="h-3.5 w-3.5 text-[#00e5a0]" />
              <span className="hidden sm:inline">Pulso IA</span>
            </button>

            {/* Botón rápido de logo de empresa */}
            <button
              type="button"
              onClick={() => abrirModalMarca("logo")}
              className="hidden items-center gap-1.5 rounded-xl border border-[#ddd4f7] bg-[#f4f1fc] px-2.5 py-1.5 text-xs font-bold text-[#5b21b6] transition hover:bg-[#ede9fe] xl:inline-flex"
            >
              <ImagePlus className="h-3.5 w-3.5" />
              {marca.logoUrl ? "Logo" : "+ Logo"}
            </button>

            {/* Selector de período */}
            <div
              className="inline-flex rounded-xl border border-[#e6e3ec] bg-[#f2eff7] p-0.5"
              role="group"
              aria-label="Período de análisis"
            >
              {PERIODOS.map((p) => (
                <button
                  key={p.valor}
                  type="button"
                  onClick={() => setPeriodo(p.valor)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                    periodo === p.valor
                      ? "bg-white text-[#0a0a0f] shadow-xs"
                      : "text-[#716b82] hover:text-[#0a0a0f]"
                  }`}
                >
                  {p.etiqueta}
                </button>
              ))}
            </div>

            {/* Selector de moneda */}
            <div
              className="inline-flex rounded-xl border border-[#e6e3ec] bg-[#f2eff7] p-0.5"
              role="group"
              aria-label="Moneda de visualización"
              title="Convertir al tipo de cambio diario ayuda a comparar períodos sin distorsión inflacionaria"
            >
              {MONEDAS.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMoneda(m)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                    moneda === m
                      ? "bg-[#5b21b6] text-white shadow-xs"
                      : "text-[#716b82] hover:text-[#0a0a0f]"
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-5 pb-24 sm:px-6 lg:pb-8 print:max-w-none print:p-0">
          {children}
        </main>
      </div>

      {/* Barra inferior fija oscura en móvil */}
      <nav
        aria-label="Navegación móvil"
        className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-[#241e3b] bg-[#0b0914]/95 backdrop-blur-md lg:hidden print:hidden"
      >
        {NAV_MOVIL.map(({ href, label, icon: Icon }) => {
          const activo = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={`relative flex flex-col items-center gap-0.5 py-2.5 text-[10px] font-bold transition ${
                activo ? "text-[#00e5a0]" : "text-zinc-400"
              }`}
            >
              {activo ? (
                <span className="absolute top-0 h-0.5 w-8 rounded-full bg-[#00e5a0]" />
              ) : null}
              <Icon className="h-4 w-4" />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Modal global para subir logos y sumar empresas */}
      <ModalMarca />

      {/* Asistente analítico Pulso IA */}
      <AsistentePulso abierto={iaAbierta} onCerrar={() => setIaAbierta(false)} />

      {/* Paleta de comandos rápida (Ctrl+K) */}
      <PaletaComandos
        abierto={comandosAbierto}
        onCerrar={() => setComandosAbierto(false)}
        onAbrirIA={() => setIaAbierta(true)}
      />
    </div>
  );
}
