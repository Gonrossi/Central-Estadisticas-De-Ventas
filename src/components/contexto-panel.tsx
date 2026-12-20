"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { MARCAS_DEMO, obtenerMarcaDemo, type MarcaDemo } from "@/lib/demo/datos";
import { cortarPeriodo, resumir, type Moneda, type Periodo, type Resumen } from "@/lib/metricas";

interface EstadoPanel {
  marcaId: string;
  setMarcaId: (id: string) => void;
  marca: MarcaDemo;
  marcas: MarcaDemo[];
  periodo: Periodo;
  setPeriodo: (p: Periodo) => void;
  moneda: Moneda;
  setMoneda: (m: Moneda) => void;
  actual: MarcaDemo["dias"];
  anterior: MarcaDemo["dias"];
  resumenActual: Resumen;
  resumenAnterior: Resumen;
  /** Factor proporcional del período seleccionado sobre los 180 días base para tablas demo. */
  factorPeriodo: number;
  /** Tipo de cambio promedio del período para convertir montos de tablas demo a USD. */
  cambioPromedio: number;
}

const ContextoPanel = createContext<EstadoPanel | null>(null);

export function ProveedorPanel({ children }: { children: ReactNode }) {
  const [marcaId, setMarcaId] = useState<string>(MARCAS_DEMO[0].id);
  const [periodo, setPeriodo] = useState<Periodo>(30);
  const [moneda, setMoneda] = useState<Moneda>("ARS");

  const valor = useMemo<EstadoPanel>(() => {
    const marca = obtenerMarcaDemo(marcaId);
    const { actual, anterior } = cortarPeriodo(marca.dias, periodo);
    const resumenActual = resumir(actual, moneda);
    const resumenAnterior = resumir(anterior, moneda);
    const cambioPromedio =
      actual.reduce((acc, d) => acc + d.cambio, 0) / Math.max(1, actual.length);

    return {
      marcaId,
      setMarcaId,
      marca,
      marcas: MARCAS_DEMO,
      periodo,
      setPeriodo,
      moneda,
      setMoneda,
      actual,
      anterior,
      resumenActual,
      resumenAnterior,
      factorPeriodo: periodo / 90,
      cambioPromedio,
    };
  }, [marcaId, periodo, moneda]);

  return <ContextoPanel.Provider value={valor}>{children}</ContextoPanel.Provider>;
}

export function usePanel(): EstadoPanel {
  const ctx = useContext(ContextoPanel);
  if (!ctx) throw new Error("usePanel debe usarse dentro de ProveedorPanel");
  return ctx;
}
