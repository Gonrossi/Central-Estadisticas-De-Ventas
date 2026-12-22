import Link from "next/link";
import type { ReactNode } from "react";
import { LogoUnifique } from "./logo-unifique";

export function MarcoPublico({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-[#f9f8fc] text-[#0b0914]">
      <header className="sticky top-0 z-30 border-b border-[#241e3b] bg-[#0b0914]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/inicio" aria-label="Unifique Web de Inicio">
            <LogoUnifique tamano={36} variante="dark" subtitulo="LATAM COMMERCE" />
          </Link>

          <nav className="flex items-center gap-3 text-xs font-bold text-zinc-400 sm:gap-5">
            <Link href="/inicio#plataforma" className="hidden transition hover:text-white md:inline">
              Plataforma
            </Link>
            <Link href="/inicio#modulos" className="hidden transition hover:text-white md:inline">
              Vistas
            </Link>
            <Link href="/inicio#calculadora" className="hidden transition hover:text-white lg:inline">
              Calculadora
            </Link>
            <Link href="/inicio#planes" className="hidden transition hover:text-white sm:inline">
              Planes
            </Link>
            <Link href="/inicio#faq" className="hidden transition hover:text-white lg:inline">
              FAQ
            </Link>
            <Link
              href="/login"
              className="rounded-xl border border-[#352b57] bg-[#161226] px-3.5 py-1.5 text-white transition hover:border-[#6d28d9]"
            >
              Ingresar
            </Link>
            <Link
              href="/"
              className="rounded-xl bg-[#00e5a0] px-3.5 py-1.5 font-extrabold text-[#0b0914] shadow-xs transition hover:bg-[#34f5b8]"
            >
              Abrir portal →
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-[#241e3b] bg-[#0b0914] py-12 text-xs text-[#b7b0ce]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
            <div className="md:col-span-2">
              <LogoUnifique tamano={34} variante="dark" subtitulo="LATAM COMMERCE" />
              <p className="mt-3 max-w-sm leading-relaxed text-[#8e86a8]">
                Centralizá ventas de Mercado Libre, Tiendanube y Shopify junto con Meta Ads, Google
                Ads, TikTok Ads y GA4. Reportes con el logo de tu empresa y MER real en ARS y USD.
              </p>
            </div>
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-white">
                Producto
              </p>
              <ul className="mt-3 space-y-2">
                <li>
                  <Link href="/" className="transition hover:text-[#00e5a0]">
                    Portal interactivo (Demo)
                  </Link>
                </li>
                <li>
                  <Link href="/reportes" className="transition hover:text-[#00e5a0]">
                    Reportes PDF & Marca blanca
                  </Link>
                </li>
                <li>
                  <Link href="/conexiones" className="transition hover:text-[#00e5a0]">
                    Integraciones OAuth
                  </Link>
                </li>
                <li>
                  <Link href="/inicio#planes" className="transition hover:text-[#00e5a0]">
                    Planes y precios
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-white">
                Legal y acceso
              </p>
              <ul className="mt-3 space-y-2">
                <li>
                  <Link href="/login" className="transition hover:text-[#00e5a0]">
                    Ingresar / Crear cuenta
                  </Link>
                </li>
                <li>
                  <Link href="/privacidad" className="transition hover:text-[#00e5a0]">
                    Política de privacidad
                  </Link>
                </li>
                <li>
                  <Link href="/terminos" className="transition hover:text-[#00e5a0]">
                    Términos de servicio
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#241e3b] pt-6 text-[11px] text-[#70688a]">
            <p>© 2026 Unifique. · Todo tu comercio LATAM, en un solo pulso.</p>
            <p>OAuth de solo lectura · Cifrado AES-256-GCM · Aislamiento RLS</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
