/**
 * Contrato común para todos los conectores.
 * Cada plataforma implementa la misma interfaz y devuelve registros
 * ya normalizados al modelo unificado (ver supabase/migrations).
 */

export type Plataforma =
  | "mercadolibre"
  | "tiendanube"
  | "shopify"
  | "vtex"
  | "woocommerce"
  | "amazon"
  | "meta"
  | "google_ads"
  | "tiktok"
  | "mercado_ads"
  | "mercadopago"
  | "stripe"
  | "ga4"
  | "gsc"
  | "klaviyo"
  | "webhook_api";

export type TipoDato =
  | "ventas"
  | "publicidad"
  | "trafico"
  | "pagos"
  | "retencion"
  | "personalizado";

export interface Tokens {
  accessToken: string;
  refreshToken?: string;
  /** Fecha de expiración del access token. */
  expiraEn?: Date;
  scopes?: string[];
}

export interface CuentaExterna {
  id: string;
  nombre: string;
  /** Sitio de Mercado Libre (MLA, MLB...) o código de país. */
  sitio?: string;
  moneda?: string;
}

export interface RangoFechas {
  desde: Date;
  hasta: Date;
}

export type EstadoVenta = "pagada" | "cancelada" | "reembolsada" | "pendiente";

export interface VentaNormalizada {
  idExterno: string;
  fechaHora: Date;
  estado: EstadoVenta;
  moneda: string;
  totalBruto: number;
  comisiones: number;
  costoEnvio: number;
  totalNeto: number;
  pais?: string;
  items: {
    idProductoExterno: string;
    sku?: string;
    titulo: string;
    cantidad: number;
    precioUnitario: number;
  }[];
}

export interface AnuncioDiarioNormalizado {
  fecha: string; // YYYY-MM-DD en la zona horaria de la cuenta
  campanaId: string;
  campanaNombre?: string;
  moneda: string;
  gasto: number;
  impresiones: number;
  clics: number;
  conversiones: number;
  valorConversiones: number;
}

export interface TraficoDiarioNormalizado {
  fecha: string;
  fuente: string;
  medio: string;
  sesiones: number;
  usuarios: number;
  conversiones: number;
  ingresos: number;
}

export interface ContextoSync {
  tokens: Tokens;
  cuenta: CuentaExterna;
  rango: RangoFechas;
}

export interface Conector {
  plataforma: Plataforma;
  nombre: string;
  tipos: TipoDato[];

  /** URL a la que se redirige al usuario para autorizar el acceso. */
  urlAutorizacion(params: { state: string; redirectUri: string; sitio?: string }): string;
  /** Intercambia el código OAuth por tokens. */
  canjearCodigo(params: { code: string; redirectUri: string }): Promise<Tokens>;
  /** Renueva el access token. Algunas plataformas rotan el refresh token. */
  refrescar(tokens: Tokens): Promise<Tokens>;
  /** Cuentas disponibles para conectar (seller, ad accounts, propiedades GA4...). */
  listarCuentas(tokens: Tokens): Promise<CuentaExterna[]>;

  ventas?(ctx: ContextoSync): AsyncGenerator<VentaNormalizada[]>;
  publicidad?(ctx: ContextoSync): Promise<AnuncioDiarioNormalizado[]>;
  trafico?(ctx: ContextoSync): Promise<TraficoDiarioNormalizado[]>;
}

export class ErrorConector extends Error {
  constructor(
    public plataforma: Plataforma,
    mensaje: string,
    public status?: number,
    /** true si el usuario debe volver a autorizar la conexión. */
    public requiereReconexion = false,
  ) {
    super(`[${plataforma}] ${mensaje}`);
  }
}
