import Link from "next/link";
import type { ReactNode } from "react";
import { LogoUnifique } from "./logo-unifique";

export function MarcoPublico({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-[#f5f7fb] text-slate-900">
      <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/landing" aria-label="Unifique Inicio">
            <LogoUnifique tamano={34} variante="light" />
          </Link>

          <nav className="flex items-center gap-4 text-xs font-semibold text-slate-600 sm:gap-6">
            <Link href="/landing" className="transition hover:text-slate-950">
              Producto
            </Link>
            <Link href="/privacidad" className="hidden transition hover:text-slate-950 sm:inline">
              Privacidad
            </Link>
            <Link href="/terminos" className="hidden transition hover:text-slate-950 sm:inline">
              Términos
            </Link>
            <Link
              href="/login"
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-slate-800 transition hover:bg-slate-50"
            >
              Ingresar
            </Link>
            <Link
              href="/"
              className="rounded-xl bg-[#4f46e5] px-3.5 py-1.5 text-white shadow-xs transition hover:bg-[#3730a3]"
            >
              Ver demo
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-slate-200 bg-white py-8 text-xs text-slate-500">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6">
          <p>
            © 2026 Unifique · Todo tu comercio LATAM, en un solo pulso.
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/landing" className="hover:text-slate-900">
              Inicio
            </Link>
            <Link href="/privacidad" className="hover:text-slate-900">
              Política de privacidad
            </Link>
            <Link href="/terminos" className="hover:text-slate-900">
              Términos de servicio
            </Link>
            <Link href="/" className="hover:text-slate-900">
              Panel demo
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
