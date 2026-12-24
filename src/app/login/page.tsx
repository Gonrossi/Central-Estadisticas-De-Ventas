"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { AlertCircle, ArrowRight, CheckCircle2, Lock } from "lucide-react";
import { MarcoPublico } from "@/components/marco-publico";
import { crearClienteNavegador } from "@/lib/supabase/cliente";

export default function PaginaLogin() {
  const router = useRouter();
  const [modo, setModo] = useState<"ingresar" | "registrar">("ingresar");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [exito, setExito] = useState<string | null>(null);

  const supabase = crearClienteNavegador();

  async function enviar(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setExito(null);

    if (!supabase) {
      setError(
        "Supabase aún no está configurado en este entorno (.env.local). Podés explorar el panel completo en modo demo.",
      );
      return;
    }

    setCargando(true);
    try {
      if (modo === "ingresar") {
        const { error: err } = await supabase.auth.signInWithPassword({ email, password });
        if (err) throw err;
        router.push("/panel");
        router.refresh();
      } else {
        const { error: err } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
        });
        if (err) throw err;
        setExito("Cuenta creada. Revisá tu casilla de correo para confirmar el acceso.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo autenticar.");
    } finally {
      setCargando(false);
    }
  }

  return (
    <MarcoPublico>
      <div className="mx-auto flex max-w-md flex-col px-4 py-14 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <Lock className="h-3.5 w-3.5" />
            Acceso seguro con Supabase Auth
          </div>
          <h1 className="mt-2 text-xl font-bold tracking-tight text-slate-900">
            {modo === "ingresar" ? "Ingresar a Unifique" : "Crear cuenta"}
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Centralizá tus cuentas de Mercado Libre, Meta Ads, GA4 y tienda propia.
          </p>

          {!supabase ? (
            <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
              Entorno local en <strong>modo demostración</strong> (faltan{" "}
              <code>NEXT_PUBLIC_SUPABASE_URL</code> y{" "}
              <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>). Ver{" "}
              <code>docs/GUIA_SUPABASE.md</code>.
            </div>
          ) : null}

          {error ? (
            <div className="mt-4 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          ) : null}

          {exito ? (
            <div className="mt-4 flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{exito}</span>
            </div>
          ) : null}

          <form onSubmit={enviar} className="mt-5 space-y-4">
            <div>
              <label htmlFor="email" className="block text-xs font-medium text-slate-700">
                Email
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nombre@empresa.com"
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-[#5b21b6] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-xs font-medium text-slate-700">
                Contraseña
              </label>
              <input
                id="password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mínimo 6 caracteres"
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-[#5b21b6] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={cargando}
              className="w-full rounded-lg bg-[#5b21b6] py-2.5 text-sm font-semibold text-white transition hover:bg-[#4c1d95] disabled:opacity-60"
            >
              {cargando
                ? "Procesando..."
                : modo === "ingresar"
                  ? "Ingresar"
                  : "Crear cuenta"}
            </button>
          </form>

          <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs">
            <button
              type="button"
              onClick={() => {
                setModo((m) => (m === "ingresar" ? "registrar" : "ingresar"));
                setError(null);
                setExito(null);
              }}
              className="font-semibold text-[#5b21b6] hover:underline"
            >
              {modo === "ingresar" ? "¿No tenés cuenta? Registrate" : "¿Ya tenés cuenta? Ingresá"}
            </button>

            <Link
              href="/panel"
              className="inline-flex items-center gap-1 font-medium text-slate-600 hover:text-slate-900"
            >
              Ir al demo
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </MarcoPublico>
  );
}
