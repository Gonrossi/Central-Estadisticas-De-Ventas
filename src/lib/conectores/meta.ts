import { aFechaISO, pedirJSON } from "./http";
import type { AnuncioDiarioNormalizado, Conector, Tokens } from "./tipos";

/**
 * Conector de Meta Ads (Facebook / Instagram) — Marketing API, endpoint Insights.
 * Requiere App Review con permiso `ads_read` (acceso avanzado) y verificación del negocio.
 * Los tokens de usuario de larga duración duran ~60 días y no tienen refresh token:
 * hay que pedir al usuario que reconecte antes del vencimiento.
 */

const VERSION = process.env.META_API_VERSION ?? "v23.0";
const GRAPH = `https://graph.facebook.com/${VERSION}`;

/** Tipos de acción que se cuentan como compra. */
const ACCIONES_COMPRA = ["purchase", "omni_purchase", "offsite_conversion.fb_pixel_purchase"];

interface FilaInsight {
  date_start: string;
  campaign_id: string;
  campaign_name: string;
  spend?: string;
  impressions?: string;
  clicks?: string;
  actions?: { action_type: string; value: string }[];
  action_values?: { action_type: string; value: string }[];
}

function credenciales() {
  const appId = process.env.META_APP_ID;
  const appSecret = process.env.META_APP_SECRET;
  if (!appId || !appSecret) throw new Error("Faltan META_APP_ID / META_APP_SECRET");
  return { appId, appSecret };
}

/** Toma el primer tipo de compra presente para no contar dos veces la misma conversión. */
function valorCompra(lista?: { action_type: string; value: string }[]): number {
  if (!lista) return 0;
  for (const tipo of ACCIONES_COMPRA) {
    const a = lista.find((x) => x.action_type === tipo);
    if (a) return Number(a.value);
  }
  return 0;
}

async function tokenLargo(tokenCorto: string): Promise<Tokens> {
  const { appId, appSecret } = credenciales();
  const q = new URLSearchParams({
    grant_type: "fb_exchange_token",
    client_id: appId,
    client_secret: appSecret,
    fb_exchange_token: tokenCorto,
  });
  const r = await pedirJSON<{ access_token: string; expires_in?: number }>(
    "meta",
    `${GRAPH}/oauth/access_token?${q}`,
  );
  return {
    accessToken: r.access_token,
    expiraEn: r.expires_in ? new Date(Date.now() + r.expires_in * 1000) : undefined,
  };
}

export const meta: Conector = {
  plataforma: "meta",
  nombre: "Meta Ads",
  tipos: ["publicidad"],

  urlAutorizacion({ state, redirectUri }) {
    const { appId } = credenciales();
    const q = new URLSearchParams({
      client_id: appId,
      redirect_uri: redirectUri,
      state,
      scope: "ads_read,business_management",
      response_type: "code",
    });
    return `https://www.facebook.com/${VERSION}/dialog/oauth?${q}`;
  },

  async canjearCodigo({ code, redirectUri }) {
    const { appId, appSecret } = credenciales();
    const q = new URLSearchParams({
      client_id: appId,
      client_secret: appSecret,
      redirect_uri: redirectUri,
      code,
    });
    const corto = await pedirJSON<{ access_token: string }>("meta", `${GRAPH}/oauth/access_token?${q}`);
    return tokenLargo(corto.access_token);
  },

  async refrescar(tokens) {
    // Un token largo todavía válido puede canjearse por otro nuevo.
    return tokenLargo(tokens.accessToken);
  },

  async listarCuentas(tokens) {
    const q = new URLSearchParams({
      fields: "account_id,name,currency",
      limit: "200",
      access_token: tokens.accessToken,
    });
    const r = await pedirJSON<{ data: { account_id: string; name: string; currency: string }[] }>(
      "meta",
      `${GRAPH}/me/adaccounts?${q}`,
    );
    return r.data.map((c) => ({ id: c.account_id, nombre: c.name, moneda: c.currency }));
  },

  async publicidad({ tokens, cuenta, rango }) {
    const filas: AnuncioDiarioNormalizado[] = [];
    let url: string | undefined =
      `${GRAPH}/act_${cuenta.id}/insights?` +
      new URLSearchParams({
        level: "campaign",
        time_increment: "1",
        time_range: JSON.stringify({ since: aFechaISO(rango.desde), until: aFechaISO(rango.hasta) }),
        fields: "campaign_id,campaign_name,spend,impressions,clicks,actions,action_values",
        limit: "500",
        access_token: tokens.accessToken,
      });

    while (url) {
      const pagina: { data: FilaInsight[]; paging?: { next?: string } } = await pedirJSON(
        "meta",
        url,
      );
      for (const f of pagina.data) {
        filas.push({
          fecha: f.date_start,
          campanaId: f.campaign_id,
          campanaNombre: f.campaign_name,
          moneda: cuenta.moneda ?? "USD",
          gasto: Number(f.spend ?? 0),
          impresiones: Number(f.impressions ?? 0),
          clics: Number(f.clicks ?? 0),
          conversiones: valorCompra(f.actions),
          valorConversiones: valorCompra(f.action_values),
        });
      }
      url = pagina.paging?.next;
    }
    return filas;
  },
};
