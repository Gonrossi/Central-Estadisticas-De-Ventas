import { pedirJSON } from "./http";
import type { Conector, EstadoVenta, Tokens, VentaNormalizada } from "./tipos";

/**
 * Conector de Mercado Libre.
 * - OAuth2: el access token dura ~6 h y el refresh token es de UN SOLO USO
 *   (cada refresco devuelve uno nuevo que hay que persistir de inmediato).
 * - Ventas: /orders/search filtrando por vendedor y fecha de creación.
 */

const API = "https://api.mercadolibre.com";

/** Dominio de autorización según el sitio de Mercado Libre. */
const DOMINIOS_AUTH: Record<string, string> = {
  MLA: "https://auth.mercadolibre.com.ar",
  MLB: "https://auth.mercadolivre.com.br",
  MLM: "https://auth.mercadolibre.com.mx",
  MLC: "https://auth.mercadolibre.cl",
  MCO: "https://auth.mercadolibre.com.co",
  MLU: "https://auth.mercadolibre.com.uy",
  MPE: "https://auth.mercadolibre.com.pe",
};

const PAIS_POR_SITIO: Record<string, string> = {
  MLA: "AR", MLB: "BR", MLM: "MX", MLC: "CL", MCO: "CO", MLU: "UY", MPE: "PE",
};

interface RespuestaToken {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  scope: string;
  user_id: number;
}

interface OrdenML {
  id: number;
  date_created: string;
  status: string;
  currency_id: string;
  total_amount: number;
  paid_amount?: number;
  shipping?: { cost?: number };
  order_items: {
    item: { id: string; title: string; seller_sku?: string | null };
    quantity: number;
    unit_price: number;
    sale_fee?: number;
  }[];
}

function credenciales() {
  const clientId = process.env.ML_CLIENT_ID;
  const clientSecret = process.env.ML_CLIENT_SECRET;
  if (!clientId || !clientSecret) throw new Error("Faltan ML_CLIENT_ID / ML_CLIENT_SECRET");
  return { clientId, clientSecret };
}

function aTokens(r: RespuestaToken): Tokens {
  return {
    accessToken: r.access_token,
    refreshToken: r.refresh_token,
    expiraEn: new Date(Date.now() + r.expires_in * 1000),
    scopes: r.scope?.split(" "),
  };
}

function mapearEstado(status: string): EstadoVenta {
  switch (status) {
    case "paid":
      return "pagada";
    case "cancelled":
    case "invalid":
      return "cancelada";
    default:
      return "pendiente";
  }
}

export function normalizarOrden(o: OrdenML, sitio?: string): VentaNormalizada {
  const comisiones = o.order_items.reduce((s, i) => s + (i.sale_fee ?? 0) * i.quantity, 0);
  const costoEnvio = o.shipping?.cost ?? 0;
  return {
    idExterno: String(o.id),
    fechaHora: new Date(o.date_created),
    estado: mapearEstado(o.status),
    moneda: o.currency_id,
    totalBruto: o.total_amount,
    comisiones,
    costoEnvio,
    totalNeto: o.total_amount - comisiones,
    pais: sitio ? PAIS_POR_SITIO[sitio] : undefined,
    items: o.order_items.map((i) => ({
      idProductoExterno: i.item.id,
      sku: i.item.seller_sku ?? undefined,
      titulo: i.item.title,
      cantidad: i.quantity,
      precioUnitario: i.unit_price,
    })),
  };
}

export const mercadolibre: Conector = {
  plataforma: "mercadolibre",
  nombre: "Mercado Libre",
  tipos: ["ventas"],

  urlAutorizacion({ state, redirectUri, sitio = "MLA" }) {
    const { clientId } = credenciales();
    const base = DOMINIOS_AUTH[sitio] ?? DOMINIOS_AUTH.MLA;
    const q = new URLSearchParams({
      response_type: "code",
      client_id: clientId,
      redirect_uri: redirectUri,
      state,
    });
    return `${base}/authorization?${q}`;
  },

  async canjearCodigo({ code, redirectUri }) {
    const { clientId, clientSecret } = credenciales();
    const r = await pedirJSON<RespuestaToken>("mercadolibre", `${API}/oauth/token`, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded", accept: "application/json" },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        client_id: clientId,
        client_secret: clientSecret,
        code,
        redirect_uri: redirectUri,
      }),
    });
    return aTokens(r);
  },

  async refrescar(tokens) {
    const { clientId, clientSecret } = credenciales();
    if (!tokens.refreshToken) throw new Error("Conexión sin refresh token");
    const r = await pedirJSON<RespuestaToken>("mercadolibre", `${API}/oauth/token`, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded", accept: "application/json" },
      body: new URLSearchParams({
        grant_type: "refresh_token",
        client_id: clientId,
        client_secret: clientSecret,
        refresh_token: tokens.refreshToken,
      }),
    });
    return aTokens(r);
  },

  async listarCuentas(tokens) {
    const yo = await pedirJSON<{ id: number; nickname: string; site_id: string }>(
      "mercadolibre",
      `${API}/users/me`,
      { headers: { authorization: `Bearer ${tokens.accessToken}` } },
    );
    return [{ id: String(yo.id), nombre: yo.nickname, sitio: yo.site_id }];
  },

  async *ventas({ tokens, cuenta, rango }) {
    const limite = 50;
    let offset = 0;
    while (true) {
      const q = new URLSearchParams({
        seller: cuenta.id,
        "order.date_created.from": rango.desde.toISOString(),
        "order.date_created.to": rango.hasta.toISOString(),
        sort: "date_asc",
        limit: String(limite),
        offset: String(offset),
      });
      const pagina = await pedirJSON<{ results: OrdenML[]; paging: { total: number } }>(
        "mercadolibre",
        `${API}/orders/search?${q}`,
        { headers: { authorization: `Bearer ${tokens.accessToken}` } },
      );
      if (pagina.results.length === 0) return;
      yield pagina.results.map((o) => normalizarOrden(o, cuenta.sitio));
      offset += limite;
      if (offset >= pagina.paging.total) return;
    }
  },
};
