"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Activity,
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Database,
  ExternalLink,
  History,
  KeyRound,
  PlugZap,
  RefreshCw,
  Search,
  Settings2,
  ShieldCheck,
  SlidersHorizontal,
  Webhook,
  X,
} from "lucide-react";
import { usePanel } from "@/components/contexto-panel";
import {
  ETIQUETA_CATEGORIA,
  PLATAFORMAS,
  PLATAFORMAS_OAUTH_LISTAS,
  type CategoriaPlataforma,
  type InfoPlataforma,
} from "@/lib/conectores/registro";
import type { Plataforma } from "@/lib/conectores/tipos";
import type { ConexionDemo } from "@/lib/demo/datos";
import { numero } from "@/lib/formato";

const SITIOS_ML = [
  { codigo: "MLA", pais: "Argentina" },
  { codigo: "MLB", pais: "Brasil" },
  { codigo: "MLM", pais: "México" },
  { codigo: "MLC", pais: "Chile" },
  { codigo: "MCO", pais: "Colombia" },
  { codigo: "MLU", pais: "Uruguay" },
  { codigo: "MPE", pais: "Perú" },
];

const IMPLEMENTADAS = PLATAFORMAS_OAUTH_LISTAS;

type FiltroEstado = "todas" | "activa" | "reconectar" | "no_conectada";
type FiltroCategoria = "todas" | CategoriaPlataforma;

function BannerRetornoOAuth() {
  const params = useSearchParams();
  const conectado = params.get("conectado");
  const cuentas = params.get("cuentas");
  const guardado = params.get("guardado") === "1";
  const nota = params.get("nota");
  const error = params.get("error");

  if (!conectado && !error) return null;

  if (error) {
    return (
      <div className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-900">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
        <div>
          <p className="font-semibold">No se pudo completar la autorización</p>
          <p className="mt-0.5 text-rose-800">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900">
      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
      <div>
        <p className="font-semibold">Autorización OAuth recibida ({conectado})</p>
        <p className="mt-0.5 text-emerald-800">
          {guardado
            ? `Se guardaron ${cuentas ?? "0"} cuentas con tokens cifrados en Supabase.`
            : `Se detectaron ${cuentas ?? "0"} cuentas (${nota ?? "pendiente de configurar Supabase"}).`}
        </p>
      </div>
    </div>
  );
}

function etiquetaFrecuencia(f?: ConexionDemo["frecuencia"]): string {
  if (f === "15m") return "Cada 15 min";
  if (f === "6h") return "Cada 6 horas";
  if (f === "24h") return "Diario (06:00)";
  return "Cada 1 hora";
}

export default function PaginaConexiones() {
  const { marca, logsSync, cambioPromedio, actualizarConexion } = usePanel();
  const [sitioML, setSitioML] = useState(marca.sitioML || "MLA");
  const [categoriaFiltro, setCategoriaFiltro] = useState<FiltroCategoria>("todas");
  const [estadoFiltro, setEstadoFiltro] = useState<FiltroEstado>("todas");
  const [busqueda, setBusqueda] = useState("");
  const [avisoLocal, setAvisoLocal] = useState<string | null>(null);
  const [exitoLocal, setExitoLocal] = useState<string | null>(null);
  const [probando, setProbando] = useState<Plataforma | null>(null);
  const [sincronizandoGlobal, setSincronizandoGlobal] = useState(false);
  const [sincronizandoUno, setSincronizandoUno] = useState<Plataforma | null>(null);
  const [detallePlataforma, setDetallePlataforma] = useState<Plataforma | null>(null);
  const [webhookCopiado, setWebhookCopiado] = useState(false);

  const estadoPorPlataforma = useMemo(
    () => new Map(marca.conexiones.map((c) => [c.plataforma, c])),
    [marca.conexiones],
  );

  const activas = marca.conexiones.filter((c) => c.estado === "activa").length;
  const reconectar = marca.conexiones.filter((c) => c.estado === "reconectar").length;
  const pendientes = PLATAFORMAS.length - activas - reconectar;
  const tasaSalud = Math.round(((activas) / Math.max(1, activas + reconectar)) * 100);

  const plataformasVisibles = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return PLATAFORMAS.filter((p) => {
      const con = estadoPorPlataforma.get(p.plataforma);
      const est = con?.estado ?? "no_conectada";
      if (categoriaFiltro !== "todas" && p.categoria !== categoriaFiltro) return false;
      if (estadoFiltro !== "todas" && est !== estadoFiltro) return false;
      if (
        q &&
        !p.nombre.toLowerCase().includes(q) &&
        !p.descripcion.toLowerCase().includes(q) &&
        !ETIQUETA_CATEGORIA[p.categoria].toLowerCase().includes(q) &&
        !(con?.cuenta ?? "").toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [categoriaFiltro, estadoFiltro, busqueda, estadoPorPlataforma]);

  const infoDetalle: InfoPlataforma | null = useMemo(
    () => PLATAFORMAS.find((p) => p.plataforma === detallePlataforma) ?? null,
    [detallePlataforma],
  );

  const conexionDetalle = detallePlataforma
    ? estadoPorPlataforma.get(detallePlataforma)
    : undefined;

  async function iniciarOAuth(plataforma: Plataforma) {
    setAvisoLocal(null);
    setExitoLocal(null);
    setProbando(plataforma);
    const qs = plataforma === "mercadolibre" ? `?sitio=${sitioML}` : "";
    const url = `/api/oauth/${plataforma}${qs}`;

    try {
      const res = await fetch(`${url}${qs ? "&" : "?"}verificar=1`);
      if (res.ok) {
        const data = (await res.json()) as { url?: string };
        if (data.url) {
          window.location.assign(data.url);
          return;
        }
      }
      const err = (await res.json().catch(() => ({}))) as { error?: string };
      setAvisoLocal(
        err.error ??
          `Configurá las credenciales de API en .env.local para OAuth real de ${plataforma}. Mientras tanto, podés activar la conexión en modo demo desde "Configurar".`,
      );
    } catch {
      setAvisoLocal("No se pudo iniciar el flujo OAuth en este entorno.");
    } finally {
      setProbando(null);
    }
  }

  function sincronizarUna(plataforma: Plataforma, tipo: "incremental" | "backfill" = "incremental") {
    const info = PLATAFORMAS.find((p) => p.plataforma === plataforma);
    const con = estadoPorPlataforma.get(plataforma);
    setSincronizandoUno(plataforma);
    setAvisoLocal(null);
    window.setTimeout(() => {
      const registros = tipo === "backfill" ? 2480 : 185 + (plataforma.length * 37);
      actualizarConexion(
        plataforma,
        {
          estado: "activa",
          cuenta: con?.cuenta ?? `${info?.nombre ?? plataforma} · ${marca.nombre}`,
          sitio: plataforma === "mercadolibre" ? sitioML : con?.sitio,
          ultimoSync: "Recién (actualizado)",
          nota: undefined,
          registrosSync: (con?.registrosSync ?? 420) + registros,
        },
        {
          id: `sync-${plataforma}-${Date.now()}`,
          plataforma,
          fecha: "Ahora",
          tipo,
          estado: "ok",
          registros,
          duracionMs: tipo === "backfill" ? 1840 : 640,
          detalle:
            tipo === "backfill"
              ? `Backfill de ${con?.ventanaDias ?? 90} días completado sin errores`
              : `Sincronización manual completada para ${marca.nombre}`,
        },
      );
      setSincronizandoUno(null);
      setExitoLocal(
        `${info?.nombre ?? plataforma} sincronizada correctamente (+${numero(registros)} registros).`,
      );
    }, 550);
  }

  function reconectarCuenta(plataforma: Plataforma) {
    sincronizarUna(plataforma, "incremental");
  }

  function desconectarCuenta(plataforma: Plataforma) {
    const info = PLATAFORMAS.find((p) => p.plataforma === plataforma);
    actualizarConexion(plataforma, {
      estado: "no_conectada",
      ultimoSync: undefined,
      nota: "Desconectada manualmente por el administrador",
    });
    setExitoLocal(`Se pausó y desconectó ${info?.nombre ?? plataforma} para ${marca.nombre}.`);
  }

  function simularSyncGlobal() {
    setSincronizandoGlobal(true);
    setAvisoLocal(null);
    window.setTimeout(() => {
      for (const c of marca.conexiones) {
        if (c.estado === "activa") {
          actualizarConexion(
            c.plataforma,
            { ultimoSync: "Recién (actualizado)" },
            c.plataforma === "mercadolibre"
              ? {
                  id: `sync-global-${Date.now()}`,
                  plataforma: "mercadolibre",
                  fecha: "Ahora",
                  tipo: "incremental",
                  estado: "ok",
                  registros: 412,
                  duracionMs: 790,
                  detalle: `Sincronización global ejecutada (${activas} fuentes activas)`,
                }
              : undefined,
          );
        }
      }
      setSincronizandoGlobal(false);
      setExitoLocal(`Se actualizaron las ${activas} integraciones activas de ${marca.nombre}.`);
    }, 650);
  }

  const primeraAlerta = marca.conexiones.find((c) => c.estado === "reconectar");

  return (
    <div className="space-y-5">
      <Suspense fallback={null}>
        <BannerRetornoOAuth />
      </Suspense>

      {exitoLocal ? (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-950">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span className="font-semibold">{exitoLocal}</span>
          </div>
          <button
            type="button"
            onClick={() => setExitoLocal(null)}
            className="rounded-lg px-2 py-0.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
          >
            Cerrar
          </button>
        </div>
      ) : null}

      {avisoLocal ? (
        <div className="flex items-start justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-950">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <div>
              <p className="font-semibold">Credenciales de API pendientes</p>
              <p className="mt-0.5 text-amber-900">{avisoLocal}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setAvisoLocal(null)}
            className="rounded-lg px-2 py-1 text-xs font-semibold text-amber-900 hover:bg-amber-100"
          >
            Cerrar
          </button>
        </div>
      ) : null}

      {/* Monitor de salud de integraciones (4 tarjetas) */}
      <section className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-[#2a2245] bg-[#0b0914] p-4 text-white shadow-lg shadow-[#161226]/20 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#b7b0ce]">Fuentes conectadas</span>
            <span className="rounded-full bg-[#00e5a0] px-2 py-0.5 text-[10px] font-extrabold text-[#0b0914]">
              EN VIVO
            </span>
          </div>
          <p className="mt-2.5 text-2xl font-black tabular-nums">
            {activas} <span className="text-sm font-semibold text-[#8e86a8]">/ {PLATAFORMAS.length}</span>
          </p>
          <p className="mt-1.5 text-[11px] text-[#b7b0ce]">
            OAuth solo lectura · cifrado AES-256-GCM
          </p>
        </div>

        <div className="card-elevated rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#70688a]">Salud de sincronización</span>
            <Activity className="h-4 w-4 text-[#5b21b6]" />
          </div>
          <p className="mt-2.5 text-2xl font-black text-[#5b21b6] tabular-nums">{tasaSalud}%</p>
          <p className="mt-1.5 text-[11px] text-[#70688a]">
            {logsSync.filter((l) => l.estado === "ok").length} ejecuciones exitosas recientes
          </p>
        </div>

        <div className="card-elevated rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#70688a]">Cobertura y moneda</span>
            <Database className="h-4 w-4 text-[#0891b2]" />
          </div>
          <p className="mt-2.5 text-2xl font-black text-[#0b0914] tabular-nums">180 días</p>
          <p className="mt-1.5 text-[11px] text-[#70688a]">
            TC diario sincronizado · prom. ${numero(cambioPromedio)}
          </p>
        </div>

        <div
          className={`rounded-2xl border p-4 sm:p-5 ${
            reconectar > 0
              ? "border-amber-300 bg-amber-50/70"
              : "card-elevated border-emerald-200/70"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#524c63]">Alertas de token</span>
            <KeyRound
              className={`h-4 w-4 ${reconectar > 0 ? "text-amber-600" : "text-emerald-600"}`}
            />
          </div>
          <p className="mt-2.5 text-2xl font-black text-[#0b0914] tabular-nums">{reconectar}</p>
          <div className="mt-1.5 flex items-center justify-between gap-2">
            <span className="text-[11px] text-[#524c63]">
              {reconectar > 0 ? "Requiere re-autorización" : "Todos los tokens vigentes"}
            </span>
            {primeraAlerta ? (
              <button
                type="button"
                onClick={() => reconectarCuenta(primeraAlerta.plataforma)}
                className="rounded-lg bg-[#0b0914] px-2.5 py-1 text-[10px] font-extrabold text-[#00e5a0] hover:bg-[#1e1833]"
              >
                Resolver
              </button>
            ) : null}
          </div>
        </div>
      </section>

      {/* Cabecera de controles, sitio ML y filtros */}
      <section className="card-elevated rounded-2xl p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <h2 className="text-sm font-bold text-[#0b0914]">
              Integraciones oficiales de {marca.nombre}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#524c63]">
              Unifique solicita únicamente permisos de <strong>solo lectura</strong>. Nunca
              modificamos campañas, precios ni publicaciones. Hacé clic en{" "}
              <strong>Configurar</strong> en cualquier plataforma para ver sus scopes, ajustar la
              frecuencia de sync o correr un backfill histórico.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-2 rounded-xl border border-[#e6e3ec] bg-[#f9f8fc] px-3 py-1.5">
              <label htmlFor="sitio-ml" className="text-xs font-semibold text-[#524c63]">
                Sitio ML:
              </label>
              <select
                id="sitio-ml"
                value={sitioML}
                onChange={(e) => setSitioML(e.target.value)}
                className="rounded-lg border border-[#e6e3ec] bg-white px-2 py-1 text-xs font-bold text-[#0b0914]"
              >
                {SITIOS_ML.map((s) => (
                  <option key={s.codigo} value={s.codigo}>
                    {s.codigo} — {s.pais}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={simularSyncGlobal}
              disabled={sincronizandoGlobal}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#5b21b6] px-3.5 py-2 text-xs font-extrabold text-white shadow-xs transition hover:bg-[#4c1d95] disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 text-[#00e5a0] ${sincronizandoGlobal ? "animate-spin" : ""}`}
              />
              {sincronizandoGlobal ? "Sincronizando todo..." : "Sincronizar todas"}
            </button>
          </div>
        </div>

        {/* Filtros por categoría (16 conectores) */}
        <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-[#e8e5f2] pt-3.5">
          {(
            [
              ["todas", `Todas (${PLATAFORMAS.length})`],
              ["marketplaces", "Marketplaces"],
              ["tiendas", "Tiendas"],
              ["publicidad", "Publicidad"],
              ["pagos", "Pagos y finanzas"],
              ["trafico_crm", "Tráfico y CRM"],
              ["api", "Webhook / ERP"],
            ] as const
          ).map(([cat, label]) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoriaFiltro(cat)}
              className={`rounded-xl px-3 py-1.5 text-[11px] font-bold transition ${
                categoriaFiltro === cat
                  ? "bg-[#5b21b6] text-white shadow-xs"
                  : "border border-[#e6e3ec] bg-[#f9f8fc] text-[#524c63] hover:border-[#c4b5fd] hover:text-[#0b0914]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Filtros por búsqueda y estado */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute top-2 left-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                type="search"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar VTEX, Mercado Pago, Klaviyo..."
                className="w-60 rounded-xl border border-[#e6e3ec] bg-[#f9f8fc] py-1.5 pr-3 pl-8 text-xs text-[#0b0914] focus:border-[#5b21b6] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="inline-flex rounded-xl border border-[#e6e3ec] bg-[#f2eff7] p-0.5">
              {(
                [
                  ["todas", `Todos (${PLATAFORMAS.length})`],
                  ["activa", `Activas (${activas})`],
                  ["reconectar", `Alerta (${reconectar})`],
                  ["no_conectada", `Disponibles (${pendientes})`],
                ] as const
              ).map(([est, label]) => (
                <button
                  key={est}
                  type="button"
                  onClick={() => setEstadoFiltro(est)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                    estadoFiltro === est
                      ? "bg-white text-[#0b0914] shadow-xs"
                      : "text-[#70688a] hover:text-[#0b0914]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <span className="text-[11px] font-semibold text-[#70688a]">
            {IMPLEMENTADAS.size} conectores OAuth listos · {PLATAFORMAS.length} integraciones en
            catálogo
          </span>
        </div>
      </section>

      {/* Grilla de plataformas */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {plataformasVisibles.map((info) => {
          const con = estadoPorPlataforma.get(info.plataforma);
          const implementada = IMPLEMENTADAS.has(info.plataforma);
          const estado = con?.estado ?? "no_conectada";
          const cargandoEsta = sincronizandoUno === info.plataforma;

          return (
            <article
              key={info.plataforma}
              className="card-elevated flex flex-col justify-between rounded-2xl p-4 sm:p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xs font-black text-[#0b0914]"
                      style={{
                        backgroundColor: `${info.color}22`,
                        border: `1px solid ${info.color}66`,
                      }}
                    >
                      {info.nombre.slice(0, 2).toUpperCase()}
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <h3 className="text-sm font-bold text-[#0b0914]">{info.nombre}</h3>
                        <span className="rounded-md bg-[#f2eff7] px-1.5 py-0.5 text-[9.5px] font-extrabold text-[#5b21b6]">
                          {info.metodoAuth}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#70688a]">
                        {ETIQUETA_CATEGORIA[info.categoria]} · {etiquetaFrecuencia(con?.frecuencia)}
                      </p>
                    </div>
                  </div>

                  {estado === "activa" ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-200/70">
                      <CheckCircle2 className="h-3 w-3" />
                      Activa
                    </span>
                  ) : estado === "reconectar" ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-800 ring-1 ring-amber-200/70">
                      <RefreshCw className="h-3 w-3" />
                      Reconectar
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                      <Clock className="h-3 w-3" />
                      Pendiente
                    </span>
                  )}
                </div>

                <p className="mt-2.5 text-xs leading-relaxed text-[#524c63]">{info.descripcion}</p>

                {con?.cuenta ? (
                  <p className="mt-2.5 text-xs text-[#3f3b4d]">
                    Cuenta:{" "}
                    <span className="font-mono font-bold text-[#0b0914]">{con.cuenta}</span>
                    {con.ultimoSync ? (
                      <span className="text-[#70688a]"> · Sync: {con.ultimoSync}</span>
                    ) : null}
                  </p>
                ) : null}

                {con?.nota ? (
                  <p className="mt-1.5 text-xs font-semibold text-amber-700">{con.nota}</p>
                ) : null}

                {/* Scopes OAuth resumidos */}
                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#5b21b6]" />
                  {info.scopes.map((sc) => (
                    <code
                      key={sc}
                      className="rounded-md bg-[#f4f1fc] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#5b21b6]"
                    >
                      {sc.replace("https://www.googleapis.com/auth/", "")}
                    </code>
                  ))}
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#e8e5f2] pt-3">
                <button
                  type="button"
                  onClick={() => setDetallePlataforma(info.plataforma)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#e6e3ec] bg-white px-3 py-1.5 text-xs font-bold text-[#3f3b4d] transition hover:border-[#c4b5fd] hover:text-[#5b21b6]"
                >
                  <Settings2 className="h-3.5 w-3.5" />
                  Configurar
                </button>

                <div className="flex items-center gap-2">
                  {estado === "reconectar" ? (
                    <button
                      type="button"
                      disabled={cargandoEsta}
                      onClick={() => reconectarCuenta(info.plataforma)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#0b0914] px-3.5 py-1.5 text-xs font-extrabold text-[#00e5a0] transition hover:bg-[#1e1833] disabled:opacity-60"
                    >
                      <RefreshCw className={`h-3.5 w-3.5 ${cargandoEsta ? "animate-spin" : ""}`} />
                      {cargandoEsta ? "Reconectando..." : "Reconectar ahora"}
                    </button>
                  ) : estado === "activa" ? (
                    <button
                      type="button"
                      disabled={cargandoEsta}
                      onClick={() => sincronizarUna(info.plataforma)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#ddd4f7] bg-[#f4f1fc] px-3 py-1.5 text-xs font-bold text-[#5b21b6] transition hover:bg-[#ede9fe] disabled:opacity-60"
                    >
                      <RefreshCw className={`h-3.5 w-3.5 ${cargandoEsta ? "animate-spin" : ""}`} />
                      {cargandoEsta ? "Sincronizando..." : "Sync ahora"}
                    </button>
                  ) : implementada ? (
                    <button
                      type="button"
                      disabled={probando === info.plataforma}
                      onClick={() => iniciarOAuth(info.plataforma)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#5b21b6] px-3.5 py-1.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#4c1d95] disabled:opacity-60"
                    >
                      {probando === info.plataforma ? "Verificando..." : "Conectar OAuth"}
                      <ExternalLink className="h-3.5 w-3.5" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={cargandoEsta}
                      onClick={() => sincronizarUna(info.plataforma)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#ddd4f7] bg-white px-3 py-1.5 text-xs font-bold text-[#5b21b6] transition hover:bg-[#f4f1fc]"
                    >
                      <PlugZap className="h-3.5 w-3.5" />
                      Activar en demo
                    </button>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </section>

      {/* Historial de sincronizaciones recientes */}
      <section className="card-elevated rounded-2xl p-4 sm:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-[#5b21b6]" />
            <div>
              <h3 className="text-sm font-bold text-[#0b0914]">
                Historial reciente de sincronizaciones
              </h3>
              <p className="text-xs text-[#70688a]">
                Registro auditable de webhooks, ingesta incremental y backfills de {marca.nombre}
              </p>
            </div>
          </div>
          <span className="rounded-full bg-[#f4f1fc] px-2.5 py-1 text-[11px] font-bold text-[#5b21b6]">
            {logsSync.length} eventos registrados
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-xs">
            <thead>
              <tr className="border-b border-[#e8e5f2] text-[11px] font-semibold text-[#70688a]">
                <th className="pb-2.5">Fecha</th>
                <th className="pb-2.5">Plataforma</th>
                <th className="pb-2.5">Tipo</th>
                <th className="pb-2.5">Detalle</th>
                <th className="pb-2.5 text-right">Registros</th>
                <th className="pb-2.5 text-right">Duración</th>
                <th className="pb-2.5 text-right">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f2eff7] tabular-nums">
              {logsSync.slice(0, 10).map((log) => {
                const info = PLATAFORMAS.find((p) => p.plataforma === log.plataforma);
                return (
                  <tr key={log.id} className="hover:bg-[#f9f8fc]">
                    <td className="py-2.5 font-mono text-[11px] text-[#70688a]">{log.fecha}</td>
                    <td className="py-2.5 font-bold text-[#0b0914]">
                      {info?.nombre ?? log.plataforma}
                    </td>
                    <td className="py-2.5">
                      <span className="rounded-md bg-[#f2eff7] px-2 py-0.5 text-[10px] font-bold uppercase text-[#524c63]">
                        {log.tipo}
                      </span>
                    </td>
                    <td className="py-2.5 text-[#524c63]">{log.detalle}</td>
                    <td className="py-2.5 text-right font-semibold text-[#0b0914]">
                      {numero(log.registros)}
                    </td>
                    <td className="py-2.5 text-right text-[#70688a]">{log.duracionMs} ms</td>
                    <td className="py-2.5 text-right">
                      {log.estado === "ok" ? (
                        <span className="inline-flex rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-extrabold text-emerald-700">
                          OK
                        </span>
                      ) : (
                        <span className="inline-flex rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-extrabold text-rose-700">
                          ERROR
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Drawer lateral de configuración de conector */}
      {infoDetalle ? (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={`Configurar ${infoDetalle.nombre}`}
        >
          <div
            className="fixed inset-0 bg-[#0b0914]/65 backdrop-blur-xs"
            onClick={() => setDetallePlataforma(null)}
          />
          <div className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#241e3b] bg-[#0b0914] px-5 py-4 text-white">
              <div className="flex items-center gap-3">
                <SlidersHorizontal className="h-4 w-4 text-[#00e5a0]" />
                <div>
                  <h3 className="text-sm font-black">{infoDetalle.nombre}</h3>
                  <p className="text-[11px] text-[#b7b0ce]">
                    Configuración de conector · {marca.nombre}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDetallePlataforma(null)}
                aria-label="Cerrar panel"
                className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto p-5 text-xs">
              <div>
                <p className="font-bold text-[#0b0914]">Datos que extrae Unifique</p>
                <ul className="mt-2 space-y-1.5 text-[#524c63]">
                  {infoDetalle.datosExtraidos.map((d) => (
                    <li key={d} className="flex items-center gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-[#e8e5f2] bg-[#f9f8fc] p-3.5">
                <p className="font-bold text-[#0b0914]">Permisos ({infoDetalle.metodoAuth})</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {infoDetalle.scopes.map((sc) => (
                    <code
                      key={sc}
                      className="rounded-md bg-white px-2 py-1 font-mono text-[10px] font-bold text-[#5b21b6] ring-1 ring-[#ddd4f7]"
                    >
                      {sc}
                    </code>
                  ))}
                </div>
                <p className="mt-2.5 text-[11px] text-[#70688a]">
                  <strong>Requisito:</strong> {infoDetalle.requisito}
                </p>
              </div>

              {infoDetalle.plataforma === "webhook_api" ? (
                <div className="rounded-xl border border-[#2a2245] bg-[#0b0914] p-3.5 text-white">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-[#00e5a0]">
                      <Webhook className="h-3.5 w-3.5" />
                      ENDPOINT DE INGESTA ERP / WEBHOOK
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        void navigator.clipboard.writeText(
                          `https://unifique-latam.vercel.app/api/webhooks/${marca.id}`,
                        );
                        setWebhookCopiado(true);
                        window.setTimeout(() => setWebhookCopiado(false), 1800);
                      }}
                      className="inline-flex items-center gap-1 rounded-md bg-white/10 px-2 py-0.5 text-[10px] font-bold text-white hover:bg-white/20"
                    >
                      {webhookCopiado ? (
                        <>
                          <Check className="h-3 w-3 text-[#00e5a0]" />
                          Copiado
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          Copiar URL
                        </>
                      )}
                    </button>
                  </div>
                  <code className="mt-2 block break-all rounded-lg bg-[#161226] p-2 font-mono text-[10px] text-[#c4b5fd]">
                    POST https://unifique-latam.vercel.app/api/webhooks/{marca.id}
                  </code>
                  <p className="mt-2 text-[10px] text-[#b7b0ce]">
                    Compatible con Tango, Contabilium, Zapier, Make y n8n (firma HMAC-SHA256).
                  </p>
                </div>
              ) : null}

              <div className="space-y-3">
                <div>
                  <label className="block font-bold text-[#0b0914]">
                    Frecuencia de sincronización
                  </label>
                  <select
                    value={conexionDetalle?.frecuencia ?? "1h"}
                    onChange={(e) =>
                      actualizarConexion(infoDetalle.plataforma, {
                        frecuencia: e.target.value as ConexionDemo["frecuencia"],
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-[#e6e3ec] bg-white px-3 py-2 text-xs font-semibold text-[#0b0914]"
                  >
                    <option value="15m">Cada 15 minutos (alta prioridad)</option>
                    <option value="1h">Cada 1 hora (recomendado)</option>
                    <option value="6h">Cada 6 horas</option>
                    <option value="24h">Una vez al día (06:00)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-[#0b0914]">
                    Ventana de historial (backfill)
                  </label>
                  <div className="mt-1 grid grid-cols-3 gap-2">
                    {([30, 90, 180] as const).map((dias) => (
                      <button
                        key={dias}
                        type="button"
                        onClick={() =>
                          actualizarConexion(infoDetalle.plataforma, { ventanaDias: dias })
                        }
                        className={`rounded-xl border py-2 text-xs font-bold transition ${
                          (conexionDetalle?.ventanaDias ?? 180) === dias
                            ? "border-[#5b21b6] bg-[#f4f1fc] text-[#5b21b6]"
                            : "border-[#e6e3ec] bg-white text-[#524c63]"
                        }`}
                      >
                        {dias} días
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-2 border-t border-[#e8e5f2] pt-4">
                <button
                  type="button"
                  onClick={() => sincronizarUna(infoDetalle.plataforma, "backfill")}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#5b21b6] py-2.5 text-xs font-extrabold text-white transition hover:bg-[#4c1d95]"
                >
                  <RefreshCw className="h-3.5 w-3.5 text-[#00e5a0]" />
                  Ejecutar backfill histórico ahora
                </button>

                {IMPLEMENTADAS.has(infoDetalle.plataforma) ? (
                  <button
                    type="button"
                    onClick={() => iniciarOAuth(infoDetalle.plataforma)}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#ddd4f7] bg-[#f4f1fc] py-2.5 text-xs font-bold text-[#5b21b6] transition hover:bg-[#ede9fe]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Iniciar autorización OAuth oficial
                  </button>
                ) : null}

                {conexionDetalle?.estado === "activa" ? (
                  <button
                    type="button"
                    onClick={() => {
                      desconectarCuenta(infoDetalle.plataforma);
                      setDetallePlataforma(null);
                    }}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 py-2 text-xs font-bold text-rose-700 transition hover:bg-rose-100"
                  >
                    Pausar y desconectar cuenta
                  </button>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
