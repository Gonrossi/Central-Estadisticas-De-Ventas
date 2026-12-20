"use client";

import { useSyncExternalStore, type ReactNode } from "react";

const suscribirVacio = () => () => {};

/**
 * Evita renderizar gráficos de Recharts durante el prerender estático de Next.js 16
 * (Recharts usa Math.random() para IDs de SVG), manteniendo la altura reservada sin saltos.
 */
export function ContenedorGrafico({
  altura = "h-72",
  children,
}: {
  altura?: string;
  children: ReactNode;
}) {
  const esCliente = useSyncExternalStore(
    suscribirVacio,
    () => true,
    () => false,
  );

  if (!esCliente) {
    return <div className={`${altura} w-full animate-pulse rounded-lg bg-slate-100/80`} />;
  }

  return <div className={`${altura} w-full`}>{children}</div>;
}
