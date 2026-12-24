import { timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { metric } from "@vercel/functions";
import { guardarConexionesOAuth } from "@/lib/conectores/persistencia";
import { obtenerConector } from "@/lib/conectores/registro";
import type { Plataforma } from "@/lib/conectores/tipos";

const PERMITIDAS = new Set<Plataforma>(["mercadolibre", "meta", "ga4"]);
const COOKIE_STATE = "unifique_oauth_state";

function baseUrl(req: NextRequest): string {
  return (process.env.NEXT_PUBLIC_APP_URL ?? req.nextUrl.origin).replace(/\/$/, "");
}

function coincideSeguro(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ plataforma: string }> },
) {
  const inicio = performance.now();
  const { plataforma } = await context.params;
  const origen = baseUrl(req);

  const redirigirError = (mensaje: string, platTag: string) => {
    metric("oauth.callback", 1, { plataforma: platTag, outcome: "error" });
    const destino = new URL("/panel/conexiones", origen);
    destino.searchParams.set("error", mensaje);
    const res = NextResponse.redirect(destino);
    res.cookies.delete(COOKIE_STATE);
    return res;
  };

  if (!PERMITIDAS.has(plataforma as Plataforma)) {
    return redirigirError("Plataforma OAuth no soportada.", "invalida");
  }

  const plat = plataforma as Plataforma;
  const errorProveedor = req.nextUrl.searchParams.get("error");
  if (errorProveedor) {
    return redirigirError(`Autorización rechazada por ${plat}: ${errorProveedor}`, plat);
  }

  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");
  const cookieState = req.cookies.get(COOKIE_STATE)?.value;

  if (!code || !state || !cookieState || !coincideSeguro(cookieState, `${plat}:${state}`)) {
    return redirigirError("Estado OAuth inválido o expirado. Volvé a intentarlo.", plat);
  }

  try {
    const conector = obtenerConector(plat);
    const redirectUri = `${origen}/api/oauth/${plat}/callback`;
    const tokens = await conector.canjearCodigo({ code, redirectUri });
    const cuentas = await conector.listarCuentas(tokens);

    const persistencia = await guardarConexionesOAuth({
      plataforma: plat,
      tokens,
      cuentas,
    });

    const destino = new URL("/panel/conexiones", origen);
    destino.searchParams.set("conectado", plat);
    destino.searchParams.set("cuentas", String(cuentas.length));
    destino.searchParams.set("guardado", persistencia.guardado ? "1" : "0");
    if (persistencia.motivo) destino.searchParams.set("nota", persistencia.motivo);

    const res = NextResponse.redirect(destino);
    res.cookies.delete(COOKIE_STATE);

    metric("oauth.callback", 1, { plataforma: plat, outcome: "success" });
    return res;
  } catch (err) {
    const mensaje = err instanceof Error ? err.message : "Error al canjear el código OAuth";
    return redirigirError(mensaje, plat);
  } finally {
    metric("oauth.duration_ms", performance.now() - inicio, {
      etapa: "callback",
      plataforma: plat,
    });
  }
}
