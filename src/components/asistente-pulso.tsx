"use client";

import { useState, type FormEvent } from "react";
import { ArrowUpRight, Bot, Send, Sparkles, X } from "lucide-react";
import { usePanel } from "./contexto-panel";
import { CANALES_ADS, CANALES_VENTA } from "@/lib/demo/datos";
import { NOMBRE_ADS, NOMBRE_CANAL } from "./etiquetas";
import { decimal, dinero, numero, porcentaje } from "@/lib/formato";
import { cortarPeriodo, resumir, variacion } from "@/lib/metricas";

interface Mensaje {
  id: string;
  rol: "ia" | "usuario";
  texto: string;
}

const SUGERENCIAS = [
  "¿Cuál es mi rentabilidad real post-Ads?",
  "¿Qué SKUs se quedan sin stock primero?",
  "¿Dónde conviene mover presupuesto de Ads?",
  "Compará todas mis empresas",
];

interface Props {
  abierto: boolean;
  onCerrar: () => void;
}

export function AsistentePulso({ abierto, onCerrar }: Props) {
  const {
    marca,
    marcas,
    periodo,
    moneda,
    resumenActual,
    resumenAnterior,
    factorPeriodo,
  } = usePanel();

  const [entrada, setEntrada] = useState("");
  const [mensajes, setMensajes] = useState<Mensaje[]>([
    {
      id: "bienvenida",
      rol: "ia",
      texto: `Hola, soy Pulso IA. Analizo en vivo los datos de ${marca.nombre} (${periodo}D en ${moneda}). Preguntame sobre margen real, MER, pauta, stock o comparativas entre empresas.`,
    },
  ]);

  if (!abierto) return null;

  function generarRespuesta(consulta: string): string {
    const q = consulta.toLowerCase();

    // 1. Rentabilidad / Margen / P&L
    if (/margen|rentab|post-ads|comision|caja|ganancia|neto/.test(q)) {
      const comisiones = resumenActual.facturacion - resumenActual.neto;
      const postAds = resumenActual.neto - resumenActual.inversion;
      const pctPostAds = resumenActual.facturacion ? postAds / resumenActual.facturacion : 0;
      return `En los últimos ${periodo} días (${moneda}), ${marca.nombre} facturó ${dinero(resumenActual.facturacion, moneda, true)} brutos. Descontando ${dinero(comisiones, moneda, true)} de comisiones y ${dinero(resumenActual.inversion, moneda, true)} de Ads, tu contribución operativa post-Ads es de ${dinero(postAds, moneda, true)} (${porcentaje(pctPostAds)} sobre bruto).`;
    }

    // 2. Stock / SKUs
    if (/stock|sku|producto|reponer|quiebre|inventario/.test(q)) {
      const criticos = [...marca.productos]
        .map((p) => {
          const tot =
            Math.round(p.unidades.mercadolibre * factorPeriodo) +
            Math.round(p.unidades.tiendanube * factorPeriodo) +
            Math.round(p.unidades.shopify * factorPeriodo);
          const diasStock = tot > 0 ? Math.max(1, Math.round(p.stock / (tot / Math.max(1, periodo)))) : 99;
          return { ...p, diasStock };
        })
        .sort((a, b) => a.diasStock - b.diasStock)
        .slice(0, 3);

      const lista = criticos
        .map((c) => `• ${c.titulo} (${c.sku}): ${c.stock} u. (~${c.diasStock} días de cobertura)`)
        .join("\n");
      return `Los 3 SKUs con mayor riesgo de quiebre en ${marca.nombre} son:\n${lista}\nRecomendación: reponé primero el de menor cobertura antes de escalar pauta.`;
    }

    // 3. Presupuesto / Ads / ROAS
    if (/presupuesto|ads|pauta|roas|campa|meta|google|tiktok/.test(q)) {
      const redes = CANALES_ADS.map((p) => {
        const a = resumenActual.porAds[p];
        return { p, gasto: a.gasto, valor: a.valor, roas: a.gasto > 0 ? a.valor / a.gasto : 0 };
      }).sort((a, b) => b.roas - a.roas);
      const mejor = redes[0];
      const menor = redes[redes.length - 1];
      return `Tu mejor red actual por ROAS reportado es ${NOMBRE_ADS[mejor.p]} (${decimal(mejor.roas)}x con ${dinero(mejor.gasto, moneda, true)} invertidos), mientras ${NOMBRE_ADS[menor.p]} rinde ${decimal(menor.roas)}x. Reasignar 20–25% desde ${NOMBRE_ADS[menor.p]} hacia ${NOMBRE_ADS[mejor.p]} mejora tu MER global (${decimal(resumenActual.mer)}x) sin aumentar presupuesto total.`;
    }

    // 4. Comparativa multi-empresa
    if (/empresa|marca|agencia|compar|todas/.test(q)) {
      const lineas = marcas.map((m) => {
        const { actual: actM } = cortarPeriodo(m.dias, periodo);
        const r = resumir(actM, moneda);
        return `• ${m.nombre}: ${dinero(r.facturacion, moneda, true)} · MER ${decimal(r.mer)}x · ${numero(r.ordenes)} órdenes`;
      });
      return `Resumen comparativo de tus ${marcas.length} empresas (${periodo}D en ${moneda}):\n${lineas.join("\n")}`;
    }

    // 5. Resumen / MER / Canales (default inteligente)
    const deltaFact = variacion(resumenActual.facturacion, resumenAnterior.facturacion);
    const lider = [...CANALES_VENTA].sort(
      (a, b) => resumenActual.porCanal[b].bruto - resumenActual.porCanal[a].bruto,
    )[0];
    const shareLider = resumenActual.facturacion
      ? resumenActual.porCanal[lider].bruto / resumenActual.facturacion
      : 0;
    return `Pulso ejecutivo de ${marca.nombre} (${periodo}D · ${moneda}):\n• Facturación: ${dinero(resumenActual.facturacion, moneda, true)} (${deltaFact !== null ? `${deltaFact >= 0 ? "+" : ""}${porcentaje(deltaFact)}` : "—"} vs. ant.)\n• Inversión Ads: ${dinero(resumenActual.inversion, moneda, true)} · MER global: ${decimal(resumenActual.mer)}x\n• Canal líder: ${NOMBRE_CANAL[lider]} (${porcentaje(shareLider)})\n• Órdenes: ${numero(resumenActual.ordenes)} · Ticket prom.: ${dinero(resumenActual.ticket, moneda)}`;
  }

  function enviarConsulta(texto: string) {
    const limpio = texto.trim();
    if (!limpio) return;
    const respuesta = generarRespuesta(limpio);
    setMensajes((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, rol: "usuario", texto: limpio },
      { id: `ia-${Date.now() + 1}`, rol: "ia", texto: respuesta },
    ]);
    setEntrada("");
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    enviarConsulta(entrada);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end print:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Asistente Pulso IA"
    >
      <div className="fixed inset-0 bg-[#0b0914]/60 backdrop-blur-xs" onClick={onCerrar} />
      <div className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#2a2245] bg-[#0b0914] text-white shadow-2xl">
        {/* Cabecera */}
        <div className="flex items-center justify-between border-b border-[#241e3b] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#5b21b6] text-[#00e5a0] shadow-md">
              <Bot className="h-4 w-4" />
            </span>
            <div>
              <div className="flex items-center gap-1.5">
                <h2 className="text-sm font-black tracking-tight">Pulso IA</h2>
                <span className="rounded-full bg-[#00e5a0] px-1.5 py-0.5 text-[9px] font-black text-[#0b0914]">
                  EN VIVO
                </span>
              </div>
              <p className="text-[11px] text-[#b7b0ce]">
                Analista de {marca.nombre} · {periodo}D · {moneda}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCerrar}
            aria-label="Cerrar Pulso IA"
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Preguntas sugeridas rápidas */}
        <div className="border-b border-[#241e3b] bg-[#161226]/70 px-4 py-3">
          <p className="mb-2 flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider text-[#8e86a8]">
            <Sparkles className="h-3 w-3 text-[#00e5a0]" />
            Consultas instantáneas
          </p>
          <div className="flex flex-wrap gap-1.5">
            {SUGERENCIAS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => enviarConsulta(s)}
                className="inline-flex items-center gap-1 rounded-lg border border-[#2d254a] bg-[#0b0914] px-2.5 py-1 text-[11px] font-semibold text-[#e2dbfc] transition hover:border-[#00e5a0]/60 hover:text-[#00e5a0]"
              >
                {s}
                <ArrowUpRight className="h-3 w-3 opacity-60" />
              </button>
            ))}
          </div>
        </div>

        {/* Conversación */}
        <div className="flex-1 space-y-3 overflow-y-auto p-4 text-xs">
          {mensajes.map((m) => (
            <div
              key={m.id}
              className={`flex ${m.rol === "usuario" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[88%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 leading-relaxed ${
                  m.rol === "usuario"
                    ? "bg-[#5b21b6] font-semibold text-white"
                    : "border border-[#2a2245] bg-[#161226] text-[#e4e1f0]"
                }`}
              >
                {m.texto}
              </div>
            </div>
          ))}
        </div>

        {/* Input */}
        <form onSubmit={onSubmit} className="border-t border-[#241e3b] p-3.5">
          <div className="flex items-center gap-2 rounded-xl border border-[#2d254a] bg-[#161226] p-1.5">
            <input
              type="text"
              value={entrada}
              onChange={(e) => setEntrada(e.target.value)}
              placeholder="Preguntá sobre MER, stock, pauta o margen..."
              className="flex-1 bg-transparent px-2.5 py-1.5 text-xs text-white placeholder-[#70688a] focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Enviar consulta"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#00e5a0] text-[#0b0914] transition hover:bg-[#34f5b8]"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
