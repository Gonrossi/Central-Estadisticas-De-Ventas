import { aFechaISO, pedirJSON } from "./http";
import type { Conector, Tokens, TraficoDiarioNormalizado } from "./tipos";

/**
 * Conector de Google Analytics 4 — Google Analytics Data API (runReport).
 * Scope `analytics.readonly` (sensible): requiere verificación OAuth de Google
 * para uso público.
 */

const SCOPE = "https://www.googleapis.com/auth/analytics.readonly";

function credenciales() {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) throw new Error("Faltan GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET");
  return { clientId, clientSecret };
}

interface RespuestaToken {
  access_token: string;
  refresh_token?: string;
  expires_in: number;
  scope: string;
}

function aTokens(r: RespuestaToken, refreshPrevio?: string): Tokens {
  return {
    accessToken: r.access_token,
    refreshToken: r.refresh_token ?? refreshPrevio,
    expiraEn: new Date(Date.now() + r.expires_in * 1000),
    scopes: r.scope.split(" "),
  };
}

interface Reporte {
  rows?: { dimensionValues: { value: string }[]; metricValues: { value: string }[] }[];
  rowCount?: number;
}

export const ga4: Conector = {
  plataforma: "ga4",
  nombre: "Google Analytics 4",
  tipos: ["trafico"],

  urlAutorizacion({ state, redirectUri }) {
    const { clientId } = credenciales();
    const q = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: "code",
      scope: SCOPE,
      access_type: "offline",
      prompt: "consent",
      include_granted_scopes: "true",
      state,
    });
    return `https://accounts.google.com/o/oauth2/v2/auth?${q}`;
  },

  async canjearCodigo({ code, redirectUri }) {
    const { clientId, clientSecret } = credenciales();
    const r = await pedirJSON<RespuestaToken>("ga4", "https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    });
    return aTokens(r);
  },

  async refrescar(tokens) {
    const { clientId, clientSecret } = credenciales();
    if (!tokens.refreshToken) throw new Error("Conexión sin refresh token");
    const r = await pedirJSON<RespuestaToken>("ga4", "https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        refresh_token: tokens.refreshToken,
        grant_type: "refresh_token",
      }),
    });
    return aTokens(r, tokens.refreshToken);
  },

  async listarCuentas(tokens) {
    const r = await pedirJSON<{
      accountSummaries?: {
        displayName: string;
        propertySummaries?: { property: string; displayName: string }[];
      }[];
    }>("ga4", "https://analyticsadmin.googleapis.com/v1beta/accountSummaries?pageSize=200", {
      headers: { authorization: `Bearer ${tokens.accessToken}` },
    });
    return (r.accountSummaries ?? []).flatMap((a) =>
      (a.propertySummaries ?? []).map((p) => ({
        id: p.property.replace("properties/", ""),
        nombre: `${a.displayName} › ${p.displayName}`,
      })),
    );
  },

  async trafico({ tokens, cuenta, rango }) {
    const filas: TraficoDiarioNormalizado[] = [];
    const limite = 10000;
    let offset = 0;

    while (true) {
      const r = await pedirJSON<Reporte>(
        "ga4",
        `https://analyticsdata.googleapis.com/v1beta/properties/${cuenta.id}:runReport`,
        {
          method: "POST",
          headers: {
            authorization: `Bearer ${tokens.accessToken}`,
            "content-type": "application/json",
          },
          body: JSON.stringify({
            dateRanges: [{ startDate: aFechaISO(rango.desde), endDate: aFechaISO(rango.hasta) }],
            dimensions: [{ name: "date" }, { name: "sessionSource" }, { name: "sessionMedium" }],
            metrics: [
              { name: "sessions" },
              { name: "totalUsers" },
              { name: "keyEvents" },
              { name: "purchaseRevenue" },
            ],
            limit: limite,
            offset,
          }),
        },
      );

      for (const row of r.rows ?? []) {
        const [fecha, fuente, medio] = row.dimensionValues.map((d) => d.value);
        const [sesiones, usuarios, conversiones, ingresos] = row.metricValues.map((m) =>
          Number(m.value),
        );
        filas.push({
          fecha: `${fecha.slice(0, 4)}-${fecha.slice(4, 6)}-${fecha.slice(6, 8)}`,
          fuente,
          medio,
          sesiones,
          usuarios,
          conversiones,
          ingresos,
        });
      }

      offset += limite;
      if (!r.rowCount || offset >= r.rowCount) break;
    }
    return filas;
  },
};
