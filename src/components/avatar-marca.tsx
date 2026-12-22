"use client";

import { useState } from "react";
import type { FondoLogoMarca } from "@/lib/demo/datos";

interface Props {
  id: string;
  nombre: string;
  logoUrl?: string;
  logoFondo?: FondoLogoMarca;
  tamano?: "xs" | "sm" | "md" | "lg" | "xl";
  className?: string;
}

const TAMANOS: Record<NonNullable<Props["tamano"]>, string> = {
  xs: "h-6 w-6 rounded-md text-[10px]",
  sm: "h-8 w-8 rounded-lg text-xs",
  md: "h-10 w-10 rounded-xl text-sm",
  lg: "h-12 w-12 rounded-xl text-base",
  xl: "h-16 w-16 rounded-2xl text-lg",
};

const COLORES_FALLBACK = [
  "from-[#5b21b6] to-[#0891b2] text-white",
  "from-[#00e5a0] to-[#06b6d4] text-[#0b0914]",
  "from-[#4c1d95] to-[#7c3aed] text-white",
  "from-[#0891b2] to-[#00c48c] text-white",
  "from-[#f59e0b] to-[#d97706] text-[#0b0914]",
];

export function inicialesMarca(nombre: string): string {
  return nombre
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0] ?? "")
    .join("")
    .toUpperCase() || "EM";
}

function colorAvatarPorId(id: string): string {
  if (id === "casa-botanica") return COLORES_FALLBACK[1];
  if (id === "norte-deportivo") return COLORES_FALLBACK[0];
  let sum = 0;
  for (let i = 0; i < id.length; i++) sum += id.charCodeAt(i);
  return COLORES_FALLBACK[sum % COLORES_FALLBACK.length];
}

function claseFondoLogo(fondo: FondoLogoMarca = "claro"): string {
  if (fondo === "oscuro") return "bg-[#0b0914] ring-1 ring-white/15";
  if (fondo === "transparente") return "bg-transparent ring-1 ring-slate-200/70";
  return "bg-white ring-1 ring-slate-200/80 shadow-2xs";
}

export function AvatarMarca({
  id,
  nombre,
  logoUrl,
  logoFondo = "claro",
  tamano = "sm",
  className = "",
}: Props) {
  const [urlFallida, setUrlFallida] = useState<string | null>(null);
  const mostrarImg = Boolean(logoUrl) && urlFallida !== logoUrl;

  if (mostrarImg && logoUrl) {
    return (
      <span
        className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden p-1 ${TAMANOS[tamano]} ${claseFondoLogo(logoFondo)} ${className}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={logoUrl}
          alt={`Logo de ${nombre}`}
          onError={() => setUrlFallida(logoUrl)}
          className="h-full w-full object-contain"
        />
      </span>
    );
  }

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center bg-gradient-to-br font-black ${TAMANOS[tamano]} ${colorAvatarPorId(id)} ${className}`}
      aria-label={`Iniciales de ${nombre}`}
    >
      {inicialesMarca(nombre)}
    </span>
  );
}
