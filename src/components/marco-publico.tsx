import Link from "next/link";
import type { ReactNode } from "react";
import { Layers } from "lucide-react";

export function MarcoPublico({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/landing" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white">
              <Layers className="h-4 w-4" />
            </span>
            <span className="text-sm font-semibold tracking-tight text-slate-900">
              Unifica
            </span>
          </Link>

          <nav className="flex items-center gap-4 text-xs font-medium text-slate-600 sm:gap-6">
            <Link href="/landing" className="hover:text-slate-900">
              Producto
            </Link>
            <Link href="/privacidad" className="hidden hover:text-slate-900 sm:inline">
              Privacidad
            </Link>
            <Link href="/terminos" className="hidden hover:text-slate-900 sm:inline">
              Términos
            </Link>
            <Link
              href="/login"
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-slate-800 hover:bg-slate-50"
            >
              Ingresar
            </Link>
            <Link
              href="/"
              className="rounded-lg bg-slate-900 px-3 py-1.5 text-white hover:bg-slate-800"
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
            © 2026 Unifica · Analítica unificada de ventas y publicidad para Latinoamérica.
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
