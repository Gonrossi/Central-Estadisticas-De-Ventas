"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  BarChart3,
  Bot,
  Building2,
  Coins,
  FileSpreadsheet,
  Globe,
  ImagePlus,
  Megaphone,
  Package,
  Plug,
  Plus,
  Search,
  ShoppingBag,
  Users,
  X,
} from "lucide-react";
import { usePanel } from "./contexto-panel";

interface AccionComando {
  id: string;
  grupo: "Navegación" | "Acciones rápidas" | "Empresas";
  titulo: string;
  subtitulo: string;
  icono: typeof BarChart3;
  ejecutar: () => void;
}

interface Props {
  abierto: boolean;
  onCerrar: () => void;
  onAbrirIA: () => void;
}

export function PaletaComandos({ abierto, onCerrar, onAbrirIA }: Props) {
  const router = useRouter();
  const {
    marcas,
    marcaId,
    setMarcaId,
    moneda,
    setMoneda,
    setPeriodo,
    abrirModalMarca,
  } = usePanel();
  const [busqueda, setBusqueda] = useState("");

  useEffect(() => {
    if (!abierto) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCerrar();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [abierto, onCerrar]);

  const acciones = useMemo<AccionComando[]>(() => {
    const ir = (href: string) => () => {
      router.push(href);
      onCerrar();
    };

    const lista: AccionComando[] = [
      { id: "nav-resumen", grupo: "Navegación", titulo: "Resumen ejecutivo", subtitulo: "/panel · KPIs, Cascada y Mapa semanal", icono: BarChart3, ejecutar: ir("/panel") },
      { id: "nav-ventas", grupo: "Navegación", titulo: "Ventas por canal", subtitulo: "/panel/ventas · ML, Tiendanube y Shopify", icono: ShoppingBag, ejecutar: ir("/panel/ventas") },
      { id: "nav-pub", grupo: "Navegación", titulo: "Publicidad y Simulador Ads", subtitulo: "/panel/publicidad · MER, ROAS y campañas", icono: Megaphone, ejecutar: ir("/panel/publicidad") },
      { id: "nav-trafico", grupo: "Navegación", titulo: "Tráfico GA4 y Embudo", subtitulo: "/panel/trafico · Sesiones y conversión", icono: Activity, ejecutar: ir("/panel/trafico") },
      { id: "nav-prod", grupo: "Navegación", titulo: "Productos y Cobertura de Stock", subtitulo: "/panel/productos · Matriz SKU", icono: Package, ejecutar: ir("/panel/productos") },
      { id: "nav-cli", grupo: "Navegación", titulo: "Clientes, Cohortes y LTV", subtitulo: "/panel/clientes · Retención y CAC", icono: Users, ejecutar: ir("/panel/clientes") },
      { id: "nav-rep", grupo: "Navegación", titulo: "Reportes PDF, CSV y Marca Blanca", subtitulo: "/panel/reportes · Informes y envíos", icono: FileSpreadsheet, ejecutar: ir("/panel/reportes") },
      { id: "nav-con", grupo: "Navegación", titulo: "Conexiones (16 plataformas)", subtitulo: "/panel/conexiones · OAuth, API y Webhook", icono: Plug, ejecutar: ir("/panel/conexiones") },
      { id: "nav-web", grupo: "Navegación", titulo: "Web de inicio pública", subtitulo: "/ · Sitio comercial y calculadora", icono: Globe, ejecutar: ir("/") },
      {
        id: "act-ia",
        grupo: "Acciones rápidas",
        titulo: "Abrir Pulso IA (Asistente analítico)",
        subtitulo: "Consultá margen, stock, pauta o comparativas en vivo",
        icono: Bot,
        ejecutar: () => {
          onCerrar();
          onAbrirIA();
        },
      },
      {
        id: "act-logo",
        grupo: "Acciones rápidas",
        titulo: "Subir o editar logo de empresa",
        subtitulo: "Supabase Storage o respaldo local para sidebar y PDF",
        icono: ImagePlus,
        ejecutar: () => {
          onCerrar();
          abrirModalMarca("logo");
        },
      },
      {
        id: "act-nueva",
        grupo: "Acciones rápidas",
        titulo: "Sumar nueva empresa cliente",
        subtitulo: "Alta rápida multi-marca con logo propio",
        icono: Plus,
        ejecutar: () => {
          onCerrar();
          abrirModalMarca("nueva");
        },
      },
      {
        id: "act-moneda",
        grupo: "Acciones rápidas",
        titulo: `Cambiar moneda a ${moneda === "ARS" ? "USD (dólares)" : "ARS (pesos)"}`,
        subtitulo: "Conversión diaria histórica sin distorsión",
        icono: Coins,
        ejecutar: () => {
          setMoneda(moneda === "ARS" ? "USD" : "ARS");
          onCerrar();
        },
      },
      {
        id: "act-90d",
        grupo: "Acciones rápidas",
        titulo: "Cambiar período a últimos 90 días",
        subtitulo: "Vista trimestral consolidada",
        icono: BarChart3,
        ejecutar: () => {
          setPeriodo(90);
          onCerrar();
        },
      },
    ];

    for (const m of marcas) {
      if (m.id === marcaId) continue;
      lista.push({
        id: `emp-${m.id}`,
        grupo: "Empresas",
        titulo: `Cambiar a ${m.nombre}`,
        subtitulo: `${m.rubro} · ${m.sitioML}`,
        icono: Building2,
        ejecutar: () => {
          setMarcaId(m.id);
          onCerrar();
        },
      });
    }

    return lista;
  }, [router, onCerrar, onAbrirIA, abrirModalMarca, moneda, setMoneda, setPeriodo, marcas, marcaId, setMarcaId]);

  const filtradas = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    if (!q) return acciones;
    return acciones.filter(
      (a) =>
        a.titulo.toLowerCase().includes(q) ||
        a.subtitulo.toLowerCase().includes(q) ||
        a.grupo.toLowerCase().includes(q),
    );
  }, [acciones, busqueda]);

  if (!abierto) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-16 sm:pt-24 print:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Paleta de comandos rápida"
    >
      <div className="fixed inset-0 bg-[#0b0914]/70 backdrop-blur-xs" onClick={onCerrar} />
      <div className="relative z-10 w-full max-w-xl overflow-hidden rounded-2xl border border-[#2d254a] bg-[#0b0914] text-white shadow-2xl">
        <div className="flex items-center gap-2.5 border-b border-[#241e3b] px-4 py-3">
          <Search className="h-4 w-4 text-[#00e5a0]" />
          <input
            type="text"
            autoFocus
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Escribí una vista, acción, empresa o 'Pulso IA'..."
            className="flex-1 bg-transparent text-sm text-white placeholder-[#70688a] focus:outline-none"
          />
          <button
            type="button"
            onClick={onCerrar}
            aria-label="Cerrar buscador"
            className="rounded-lg p-1 text-zinc-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto p-2">
          {filtradas.length === 0 ? (
            <p className="py-8 text-center text-xs text-[#8e86a8]">
              Sin resultados para &ldquo;{busqueda}&rdquo;.
            </p>
          ) : (
            <div className="space-y-1">
              {filtradas.map((item) => {
                const Icon = item.icono;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={item.ejecutar}
                    className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-[#161226]"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#1e1833] text-[#00e5a0]">
                        <Icon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-white">{item.titulo}</p>
                        <p className="truncate text-[11px] text-[#8e86a8]">{item.subtitulo}</p>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-md bg-white/5 px-2 py-0.5 text-[10px] font-semibold text-[#b7b0ce]">
                      {item.grupo}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-[#241e3b] bg-[#161226]/80 px-4 py-2 text-[10px] text-[#8e86a8]">
          <span>Atajo global: Ctrl + K / ⌘ + K</span>
          <span>ESC para cerrar</span>
        </div>
      </div>
    </div>
  );
}
