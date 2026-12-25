import { pedirJSON } from "./http";
import { ErrorConector, type Conector, type CuentaExterna, type Tokens } from "./tipos";

const API_BASE = "https://api.tiendanube.com/v1";

function config() {
  const clientId = process.env.TIENDANUBE_APP_ID;
  const clientSecret = process.env.TIENDANUBE_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    throw new Error("Faltan TIENDANUBE_APP_ID o TIENDANUBE_CLIENT_SECRET en .env.local");
  }
  return { clientId, clientSecret };
}

interface TokenRespuestaTN {
  access_token: string;
  token_type: string;
  scope?: string;
  user_id: number;
}

interface TiendaTN {
  id: number;
  name?: { es?: string; pt?: string; en?: string };
  main_currency?: string;
  country?: string;
  original_domain?: string;
}

export const tiendanube: Conector = {
  plataforma: "tiendanube",
  nombre: "Tiendanube",
  tipos: ["ventas"],

  urlAutorizacion({ state }) {
    const { clientId } = config();
    const params = new URLSearchParams({ state });
    return `https://www.tiendanube.com/apps/${clientId}/authorize?${params.toString()}`;
  },

  async canjearCodigo({ code }) {
    const { clientId, clientSecret } = config();
    const data = await pedirJSON<TokenRespuestaTN>(
      "tiendanube",
      "https://www.tiendanube.com/apps/authorize/token",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          client_id: clientId,
          client_secret: clientSecret,
          grant_type: "authorization_code",
          code,
        }),
      },
    );

    return {
      accessToken: `${data.user_id}:${data.access_token}`,
      scopes: data.scope ? data.scope.split(",").map((s) => s.trim()) : ["read_orders", "read_products"],
    };
  },

  async refrescar(tokens: Tokens) {
    // Los tokens de Tiendanube no expiran hasta revocación explícita de la app.
    return tokens;
  },

  async listarCuentas(tokens): Promise<CuentaExterna[]> {
    const [storeId, rawToken] = tokens.accessToken.split(":");
    if (!storeId || !rawToken) {
      throw new ErrorConector("tiendanube", "Token de Tiendanube incompleto", 401, true);
    }

    const tienda = await pedirJSON<TiendaTN>("tiendanube", `${API_BASE}/${storeId}/store`, {
      headers: {
        Authentication: `bearer ${rawToken}`,
        "User-Agent": "Unifique Analytics (soporte@unifique.latam)",
      },
    });

    const nombre =
      tienda.name?.es ?? tienda.name?.pt ?? tienda.name?.en ?? tienda.original_domain ?? `Tienda ${storeId}`;

    return [
      {
        id: String(tienda.id ?? storeId),
        nombre,
        sitio: tienda.country ?? "AR",
        moneda: tienda.main_currency ?? "ARS",
      },
    ];
  },
};
