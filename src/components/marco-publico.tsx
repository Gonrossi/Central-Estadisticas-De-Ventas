import Link from "next/link";
import type { ReactNode } from "react";
import { LogoUnifique } from "./logo-unifique";

export function MarcoPublico({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-[#f9f8fc] text-[#0b0914]">
      <header className="sticky top-0 z-20 border-b border-[#241e3b] bg-[#0b0914]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/landing" aria-label="Unifique Inicio">
            <LogoUnifique tamano={36} variante="dark" />
          </Link>

          <nav className="flex items-center gap-4 text-xs font-bold text-zinc-400 sm:gap-6">
            <Link href="/landing" className="transition hover:text-white">
              Producto
            </Link>
            <Link href="/privacidad" className="hidden transition hover:text-white sm:inline">
              Privacidad
            </Link>
            <Link href="/terminos" className="hidden transition hover:text-white sm:inline">
              Términos
            </Link>
            <Link
              href="/login"
              className="rounded-xl border border-zinc-700 bg-zinc-900 px-3.5 py-1.5 text-white transition hover:border-zinc-500"
            >
              Ingresar
            </Link>
            <Link
              href="/"
              className="rounded-xl bg-[#00e5a0] px-3.5 py-1.5 font-extrabold text-[#0b0914] shadow-xs transition hover:bg-[#34f5b8]"
            >
              Ver demo
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-[#e7e5e0] bg-white py-8 text-xs text-zinc-500">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6">
          <p className="font-medium text-zinc-600">
            © 2026 <strong className="text-[#0a0a0d]">Unifique.</strong> · Todo tu comercio LATAM,
            en un solo pulso.
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/landing" className="hover:text-[#0a0a0d]">
              Inicio
            </Link>
            <Link href="/privacidad" className="hover:text-[#0a0a0d]">
              Política de privacidad
            </Link>
            <Link href="/terminos" className="hover:text-[#0a0a0d]">
              Términos de servicio
            </Link>
            <Link href="/" className="hover:text-[#0a0a0d]">
              Panel demo
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
