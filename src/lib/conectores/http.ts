import { ErrorConector, type Plataforma } from "./tipos";

/**
 * fetch con reintentos exponenciales para límites de uso (429) y errores 5xx.
 */
export async function pedirJSON<T>(
  plataforma: Plataforma,
  url: string,
  init: RequestInit = {},
  intentos = 4,
): Promise<T> {
  for (let intento = 0; ; intento++) {
    const res = await fetch(url, init);

    if (res.ok) return (await res.json()) as T;

    const reintentable = res.status === 429 || res.status >= 500;
    if (reintentable && intento < intentos - 1) {
      const retryAfter = Number(res.headers.get("retry-after"));
      const espera = retryAfter > 0 ? retryAfter * 1000 : 500 * 2 ** intento;
      await new Promise((r) => setTimeout(r, espera));
      continue;
    }

    const cuerpo = await res.text().catch(() => "");
    throw new ErrorConector(
      plataforma,
      `HTTP ${res.status}: ${cuerpo.slice(0, 300)}`,
      res.status,
      res.status === 401 || res.status === 403,
    );
  }
}

export function aFechaISO(d: Date): string {
  return d.toISOString().slice(0, 10);
}
