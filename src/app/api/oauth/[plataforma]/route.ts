import { randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { metric } from "@vercel/functions";
import { obtenerConector } from "@/lib/conectores/registro";
import type { Plataforma } from "@/lib/conectores/tipos";

const PERMITIDAS = new Set<Plataforma>(["mercadolibre", "meta", "ga4"]);
const COOKIE_STATE = "unifique_oauth_state";

function baseUrl(req: NextRequest): string {
  return (process.env.NEXT_PUBLIC_APP_URL ?? req.nextUrl.origin).replace(/\/$/, "");
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ plataforma: string }> },
) {
  const inicio = performance.now();
  const { plataforma } = await context.params;

  if (!PERMITIDAS.has(plataforma as Plataforma)) {
    metric("oauth.start", 1, { plataforma: "invalida", outcome: "error" });
    return NextResponse.json(
      { error: `El conector "${plataforma}" no está habilitado todavía.` },
      { status: 400 },
    );
  }

  const plat = plataforma as Plataforma;

  try {
    const conector = obtenerConector(plat);
    const state = randomBytes(24).toString("base64url");
    const redirectUri = `${baseUrl(req)}/api/oauth/${plat}/callback`;
    const sitio = req.nextUrl.searchParams.get("sitio") ?? "MLA";
    const url = conector.urlAutorizacion({ state, redirectUri, sitio });

    const soloVerificar = req.nextUrl.searchParams.get("verificar") === "1";
    const res = soloVerificar
      ? NextResponse.json({ ok: true, url })
      : NextResponse.redirect(url);

    res.cookies.set(COOKIE_STATE, `${plat}:${state}`, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: `/api/oauth/${plat}`,
      maxAge: 600,
    });

    metric("oauth.start", 1, { plataforma: plat, outcome: "success" });
    return res;
  } catch (err) {
    const mensaje = err instanceof Error ? err.message : "Error iniciando OAuth";
    metric("oauth.start", 1, { plataforma: plat, outcome: "error" });
    return NextResponse.json(
      {
        error: `${mensaje}. Revisá el archivo .env.example y cargá tus credenciales en .env.local.`,
      },
      { status: 503 },
    );
  } finally {
    metric("oauth.duration_ms", performance.now() - inicio, {
      etapa: "start",
      plataforma: plat,
    });
  }
}
