import { pedirJSON } from "./http";
import { ErrorConector, type Conector, type CuentaExterna, type Tokens } from "./tipos";

const SCOPES_SHOPIFY = "read_orders,read_products,read_analytics";

function config() {
  const clientId = process.env.SHOPIFY_CLIENT_ID;
  const clientSecret = process.env.SHOPIFY_CLIENT_SECRET;
  const defaultShop = process.env.SHOPIFY_DEFAULT_SHOP;
  if (!clientId || !clientSecret) {
    throw new Error("Faltan SHOPIFY_CLIENT_ID o SHOPIFY_CLIENT_SECRET en .env.local");
  }
  return { clientId, clientSecret, defaultShop };
}

function normalizarShop(dominio?: string): string {
  const limpio = (dominio ?? "").trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, "");
  if (!limpio) {
    throw new Error("Indicá el dominio *.myshopify.com de tu tienda en SHOPIFY_DEFAULT_SHOP o en ?sitio=...");
  }
  return limpio.endsWith(".myshopify.com") ? limpio : `${limpio}.myshopify.com`;
}

export const shopify: Conector = {
  plataforma: "shopify",
  nombre: "Shopify",
  tipos: ["ventas"],

  urlAutorizacion({ state, redirectUri, sitio }) {
    const { clientId, defaultShop } = config();
    const shop = normalizarShop(sitio || defaultShop);
    const params = new URLSearchParams({
      client_id: clientId,
      scope: SCOPES_SHOPIFY,
      redirect_uri: redirectUri,
      state,
    });
    return `https://${shop}/admin/oauth/authorize?${params.toString()}`;
  },

  async canjearCodigo({ code }) {
    const { clientId, clientSecret, defaultShop } = config();
    const shop = normalizarShop(defaultShop);
    const data = await pedirJSON<{ access_token: string; scope?: string }>(
      "shopify",
      `https://${shop}/admin/oauth/access_token`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          client_id: clientId,
          client_secret: clientSecret,
          code,
        }),
      },
    );

    return {
      accessToken: `${shop}|${data.access_token}`,
      scopes: data.scope ? data.scope.split(",") : SCOPES_SHOPIFY.split(","),
    };
  },

  async refrescar(tokens: Tokens) {
    // Los offline access tokens de Shopify no expiran hasta desinstalar la app.
    return tokens;
  },

  async listarCuentas(tokens): Promise<CuentaExterna[]> {
    const [shop, accessToken] = tokens.accessToken.split("|");
    if (!shop || !accessToken) {
      throw new ErrorConector("shopify", "Token de Shopify inválido", 401, true);
    }

    const res = await pedirJSON<{
      shop: { id: number; name: string; country_code?: string; currency?: string };
    }>("shopify", `https://${shop}/admin/api/2025-01/shop.json`, {
      headers: { "X-Shopify-Access-Token": accessToken },
    });

    return [
      {
        id: String(res.shop.id),
        nombre: res.shop.name || shop,
        sitio: res.shop.country_code ?? "AR",
        moneda: res.shop.currency ?? "USD",
      },
    ];
  },
};
