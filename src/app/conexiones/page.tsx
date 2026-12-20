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
      <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-900">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
        <div>
          <p className="font-semibold">No se pudo completar la autorización</p>
          <p className="mt-0.5 text-rose-800">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900">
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
  const [avisoLocal, setAvisoLocal] = useState<string | null>(null);
  const [probando, setProbando] = useState<Plataforma | null>(null);

  const estadoPorPlataforma = new Map(marca.conexiones.map((c) => [c.plataforma, c]));

  async function iniciarOAuth(plataforma: Plataforma) {
    setAvisoLocal(null);
    setProbando(plataforma);
    const qs = plataforma === "mercadolibre" ? `?sitio=${sitioML}` : "";
    const url = `/api/oauth/${plataforma}${qs}`;

    try {
      // Verificamos si las credenciales de entorno están cargadas antes de navegar.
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

  return (
    <div className="space-y-5">
      <Suspense fallback={null}>
        <BannerRetornoOAuth />
      </Suspense>

      {avisoLocal ? (
        <div className="flex items-start justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <div>
              <p className="font-semibold">Credenciales de API pendientes</p>
              <p className="mt-0.5">{avisoLocal}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setAvisoLocal(null)}
            className="text-xs font-medium text-amber-800 hover:underline"
          >
            Cerrar
          </button>
        </div>
      ) : null}

      {/* Cabecera explicativa + selector de sitio Mercado Libre */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
        <div className="max-w-2xl">
          <h2 className="text-sm font-semibold text-slate-900">
            Integraciones de {marca.nombre}
          </h2>
          <p className="mt-1 text-xs text-slate-600">
            Todas las conexiones usan acceso <strong>OAuth de solo lectura</strong> y tokens
            cifrados con AES-256-GCM. Las aprobaciones de Meta, Google y TikTok son el camino
            crítico de la Fase 0.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
          <label htmlFor="sitio-ml" className="text-xs font-medium text-slate-600">
            Sitio Mercado Libre:
          </label>
          <select
            id="sitio-ml"
            value={sitioML}
            onChange={(e) => setSitioML(e.target.value)}
            className="rounded border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-800"
          >
            {SITIOS_ML.map((s) => (
              <option key={s.codigo} value={s.codigo}>
                {s.codigo} — {s.pais}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Grilla de plataformas */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {PLATAFORMAS.map((info) => {
          const con = estadoPorPlataforma.get(info.plataforma);
          const implementada = IMPLEMENTADAS.has(info.plataforma);
          const estado = con?.estado ?? "no_conectada";

          return (
            <article
              key={info.plataforma}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-xs"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-xs font-bold text-slate-900"
                      style={{ backgroundColor: `${info.color}22`, border: `1px solid ${info.color}66` }}
                    >
                      {info.nombre.slice(0, 2).toUpperCase()}
                    </span>
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900">{info.nombre}</h3>
                      <p className="text-[11px] text-slate-500">
                        Fase {info.fase} · {info.tipos.join(", ")}
                      </p>
                    </div>
                  </div>

                  {estado === "activa" ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700">
                      <CheckCircle2 className="h-3 w-3" />
                      Activa (demo)
                    </span>
                  ) : estado === "reconectar" ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-800">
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
                    Cuenta vinculada: <span className="font-mono font-medium">{con.cuenta}</span>
                    {con.ultimoSync ? (
                      <span className="text-slate-400"> · Sync: {con.ultimoSync}</span>
                    ) : null}
                  </p>
                ) : null}

                {con?.nota ? (
                  <p className="mt-1.5 text-xs text-amber-700">{con.nota}</p>
                ) : null}

                <div className="mt-3 flex items-start gap-2 rounded-lg bg-slate-50 p-2.5 text-[11px] text-slate-600">
                  <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                  <span>
                    <strong>Requisito API:</strong> {info.requisito}
                  </span>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="text-[11px] text-slate-500">
                  {implementada ? "Conector OAuth implementado" : `Planificado para Fase ${info.fase}`}
                </span>

                {implementada ? (
                  <button
                    type="button"
                    disabled={probando === info.plataforma}
                    onClick={() => iniciarOAuth(info.plataforma)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-slate-800 disabled:opacity-60"
                  >
                    {probando === info.plataforma ? "Verificando..." : "Conectar OAuth"}
                    <ExternalLink className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <span className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-400">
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
