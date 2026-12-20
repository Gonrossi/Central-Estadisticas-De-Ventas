"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  ExternalLink,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import { usePanel } from "@/components/contexto-panel";
import { PLATAFORMAS } from "@/lib/conectores/registro";
import type { Plataforma } from "@/lib/conectores/tipos";

const SITIOS_ML = [
  { codigo: "MLA", pais: "Argentina" },
  { codigo: "MLB", pais: "Brasil" },
  { codigo: "MLM", pais: "México" },
  { codigo: "MLC", pais: "Chile" },
  { codigo: "MCO", pais: "Colombia" },
  { codigo: "MLU", pais: "Uruguay" },
  { codigo: "MPE", pais: "Perú" },
];

const IMPLEMENTADAS = new Set<Plataforma>(["mercadolibre", "meta", "ga4"]);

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

export default function PaginaConexiones() {
  const { marca } = usePanel();
  const [sitioML, setSitioML] = useState(marca.sitioML || "MLA");
  const [faseFiltro, setFaseFiltro] = useState<0 | 1 | 2 | 3>(0);
  const [avisoLocal, setAvisoLocal] = useState<string | null>(null);
  const [probando, setProbando] = useState<Plataforma | null>(null);
  const [sincronizando, setSincronizando] = useState(false);
  const [ultimaSyncDemo, setUltimaSyncDemo] = useState<string | null>(null);

  const estadoPorPlataforma = new Map(marca.conexiones.map((c) => [c.plataforma, c]));

  const activas = marca.conexiones.filter((c) => c.estado === "activa").length;
  const reconectar = marca.conexiones.filter((c) => c.estado === "reconectar").length;
  const pendientes = PLATAFORMAS.length - activas - reconectar;

  const plataformasVisibles = PLATAFORMAS.filter((p) =>
    faseFiltro === 0 ? true : p.fase === faseFiltro,
  );

  async function iniciarOAuth(plataforma: Plataforma) {
    setAvisoLocal(null);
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
          `Configurá las variables de entorno en .env.local para probar OAuth con ${plataforma}.`,
      );
    } catch {
      setAvisoLocal("No se pudo iniciar el flujo OAuth en este entorno.");
    } finally {
      setProbando(null);
    }
  }

  function simularSync() {
    setSincronizando(true);
    window.setTimeout(() => {
      setSincronizando(false);
      setUltimaSyncDemo("Recién (actualizado)");
    }, 650);
  }

  return (
    <div className="space-y-5">
      <Suspense fallback={null}>
        <BannerRetornoOAuth />
      </Suspense>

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

      {/* Cabecera de estado + controles */}
      <section className="card-elevated rounded-2xl p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <h2 className="text-sm font-semibold text-slate-950">
              Integraciones de {marca.nombre}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Acceso <strong>OAuth de solo lectura</strong> y tokens cifrados con{" "}
              <code className="rounded bg-slate-100 px-1 py-0.5 text-[11px]">AES-256-GCM</code>.
              Las aprobaciones de Meta, Google y TikTok son el camino crítico de la Fase 0.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5">
              <label htmlFor="sitio-ml" className="text-xs font-medium text-slate-600">
                Sitio ML:
              </label>
              <select
                id="sitio-ml"
                value={sitioML}
                onChange={(e) => setSitioML(e.target.value)}
                className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-800"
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
              onClick={simularSync}
              disabled={sincronizando}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50 disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${sincronizando ? "animate-spin" : ""}`} />
              {sincronizando ? "Sincronizando..." : "Sincronizar ahora"}
            </button>
          </div>
        </div>

        {/* Resumen + filtro por fase */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              {activas} activas
            </span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-amber-700">
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              {reconectar} para reconectar
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium text-slate-500">
              <span className="h-2 w-2 rounded-full bg-slate-300" />
              {pendientes} pendientes
            </span>
          </div>

          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100/80 p-0.5">
            {(
              [
                [0, "Todas"],
                [1, "Fase 1 · MVP"],
                [2, "Fase 2"],
                [3, "Fase 3"],
              ] as const
            ).map(([fase, etiqueta]) => (
              <button
                key={fase}
                type="button"
                onClick={() => setFaseFiltro(fase)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                  faseFiltro === fase
                    ? "bg-white text-slate-950 shadow-xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {etiqueta}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Grilla de plataformas */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {plataformasVisibles.map((info) => {
          const con = estadoPorPlataforma.get(info.plataforma);
          const implementada = IMPLEMENTADAS.has(info.plataforma);
          const estado = con?.estado ?? "no_conectada";

          return (
            <article
              key={info.plataforma}
              className="card-elevated flex flex-col justify-between rounded-2xl p-4 sm:p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span
                      className="flex h-10 w-10 items-center justify-center rounded-xl text-xs font-bold text-slate-900"
                      style={{
                        backgroundColor: `${info.color}20`,
                        border: `1px solid ${info.color}55`,
                      }}
                    >
                      {info.nombre.slice(0, 2).toUpperCase()}
                    </span>
                    <div>
                      <h3 className="text-sm font-semibold text-slate-950">{info.nombre}</h3>
                      <p className="text-[11px] text-slate-500">
                        Fase {info.fase} · {info.tipos.join(", ")}
                      </p>
                    </div>
                  </div>

                  {estado === "activa" ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200/70">
                      <CheckCircle2 className="h-3 w-3" />
                      Activa (demo)
                    </span>
                  ) : estado === "reconectar" ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 ring-1 ring-amber-200/70">
                      <RefreshCw className="h-3 w-3" />
                      Reconectar
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                      <Clock className="h-3 w-3" />
                      Pendiente
                    </span>
                  )}
                </div>

                {con?.cuenta ? (
                  <p className="mt-3 text-xs text-slate-700">
                    Cuenta:{" "}
                    <span className="font-mono font-semibold text-slate-900">{con.cuenta}</span>
                    {con.ultimoSync ? (
                      <span className="text-slate-400">
                        {" "}
                        · Sync: {estado === "activa" && ultimaSyncDemo ? ultimaSyncDemo : con.ultimoSync}
                      </span>
                    ) : null}
                  </p>
                ) : null}

                {con?.nota ? (
                  <p className="mt-1.5 text-xs font-medium text-amber-700">{con.nota}</p>
                ) : null}

                <div className="mt-3 flex items-start gap-2 rounded-xl border border-slate-200/70 bg-slate-50/90 p-2.5 text-[11px] text-slate-600">
                  <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                  <span>
                    <strong className="text-slate-800">Requisito API:</strong> {info.requisito}
                  </span>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="text-[11px] font-medium text-slate-500">
                  {implementada
                    ? "Conector OAuth listo"
                    : `Planificado para Fase ${info.fase}`}
                </span>

                {implementada ? (
                  <button
                    type="button"
                    disabled={probando === info.plataforma}
                    onClick={() => iniciarOAuth(info.plataforma)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-slate-950 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-slate-800 disabled:opacity-60"
                  >
                    {probando === info.plataforma ? "Verificando..." : "Conectar OAuth"}
                    <ExternalLink className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <span className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-400">
                    Próximamente
                  </span>
                )}
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}
