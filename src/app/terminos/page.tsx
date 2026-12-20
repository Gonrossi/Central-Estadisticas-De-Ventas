import type { Metadata } from "next";
import { MarcoPublico } from "@/components/marco-publico";

export const metadata: Metadata = {
  title: "Términos de servicio — Unifique",
  description:
    "Condiciones generales de uso de la plataforma SaaS de analítica unificada Unifique.",
};

export default function PaginaTerminos() {
  return (
    <MarcoPublico>
      <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
          Última actualización: diciembre 2026
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
          Términos de servicio
        </h1>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-slate-700">
          <section>
            <h2 className="text-base font-semibold text-slate-900">1. Objeto del servicio</h2>
            <p className="mt-2">
              Unifique es una aplicación web de analítica comercial que consolida métricas de
              ventas, publicidad digital y tráfico web provenientes de cuentas autorizadas por
              el cliente mediante OAuth de solo lectura.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-slate-900">
              2. Autorización y responsabilidad sobre cuentas conectadas
            </h2>
            <p className="mt-2">
              El usuario declara contar con facultades suficientes (como titular de la marca o
              como agencia debidamente autorizada) para vincular cuentas de Mercado Libre, Meta
              Ads, Google Analytics 4, Google Ads, Tiendanube, Shopify o TikTok Ads.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-slate-900">
              3. Disponibilidad de APIs externas y metodología de métricas
            </h2>
            <p className="mt-2">
              La sincronización depende de la disponibilidad y cuotas de las APIs de terceros.
              Las métricas combinadas (como el MER global) y la conversión multi-moneda son
              herramientas de apoyo a la gestión y no reemplazan registros contables o fiscales
              oficiales.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-slate-900">
              4. Propiedad de los datos y confidencialidad
            </h2>
            <p className="mt-2">
              Todos los datos sincronizados pertenecen en todo momento al cliente. Unifique solo
              los procesa para prestar el servicio contratado conforme a nuestra Política de
              Privacidad.
            </p>
          </section>
        </div>
      </article>
    </MarcoPublico>
  );
}
