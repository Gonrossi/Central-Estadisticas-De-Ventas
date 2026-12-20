import type { Metadata } from "next";
import { MarcoPublico } from "@/components/marco-publico";

export const metadata: Metadata = {
  title: "Política de privacidad — Unifique",
  description:
    "Cómo recopilamos, protegemos y eliminamos datos conectados por OAuth desde Mercado Libre, Meta Ads, Google Analytics 4 y otras plataformas.",
};

export default function PaginaPrivacidad() {
  return (
    <MarcoPublico>
      <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
          Última actualización: diciembre 2026
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
          Política de privacidad
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-slate-600">
          Esta Política de Privacidad explica cómo <strong>Unifique</strong> recopila, utiliza,
          almacena y protege la información obtenida cuando conectás tus cuentas de plataformas
          de comercio electrónico y publicidad (como Mercado Libre, Meta Ads, Google Analytics 4,
          Google Ads, Tiendanube, Shopify y TikTok Ads).
        </p>

        <div className="mt-8 space-y-8 text-sm leading-relaxed text-slate-700">
          <section>
            <h2 className="text-base font-semibold text-slate-900">
              1. Datos que recopilamos (principio de minimización)
            </h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-5">
              <li>
                <strong>Datos de cuenta del usuario:</strong> correo electrónico, nombre y
                organización/marca dentro de Unifique.
              </li>
              <li>
                <strong>Datos de ventas y catálogo:</strong> identificadores de órdenes, fechas,
                estados, importes brutos/netos, comisiones, moneda, SKU, cantidades vendidas y
                stock. <strong>No almacenamos datos personales sensibles de compradores</strong>{" "}
                (ni tarjetas, documentos ni domicilios particulares) salvo lo estrictamente
                indispensable para mostrar métricas agregadas.
              </li>
              <li>
                <strong>Datos publicitarios y de tráfico:</strong> gasto, impresiones, clics,
                conversiones, ingresos reportados por campaña y sesiones agregadas por
                fuente/medio (Google Analytics 4).
              </li>
              <li>
                <strong>Tokens OAuth:</strong> credenciales de autorización de solo lectura para
                sincronizar las fuentes que habilitaste expresamente.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-base font-semibold text-slate-900">
              2. Uso de datos de Google API y Meta Marketing API
            </h2>
            <p className="mt-2">
              El uso y la transferencia de información recibida desde las APIs de Google cumple
              con la{" "}
              <strong>Google API Services User Data Policy</strong>, incluidos los requisitos de
              Uso Limitado (<em>Limited Use</em>). Los datos obtenidos desde Meta Ads (
              <code>ads_read</code>, <code>business_management</code>) y Google Analytics 4 (
              <code>analytics.readonly</code>) se utilizan exclusivamente para mostrar reportes
              analíticos al titular de la cuenta o a los miembros autorizados de su organización.
              Nunca vendemos datos, nunca los compartimos con terceros para publicidad ni los
              usamos para entrenar modelos externos de IA.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-slate-900">
              3. Seguridad y aislamiento multi-cliente
            </h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-5">
              <li>Todas las comunicaciones utilizan cifrado en tránsito (HTTPS/TLS).</li>
              <li>
                Los tokens OAuth se cifran en reposo con <strong>AES-256-GCM</strong> antes de
                almacenarse en base de datos y nunca se exponen al navegador.
              </li>
              <li>
                El acceso a métricas y ventas está aislado por organización y marca mediante
                políticas de seguridad a nivel de fila (Row Level Security).
              </li>
            </ul>
          </section>

          <section id="eliminacion">
            <h2 className="text-base font-semibold text-slate-900">
              4. Revocación de permisos y eliminación de datos
            </h2>
            <p className="mt-2">
              Podés desconectar cualquier integración en cualquier momento desde la sección{" "}
              <strong>Conexiones</strong> dentro de Unifique, o revocar el acceso directamente
              desde el panel de seguridad de Google, Meta, Mercado Libre, Tiendanube, Shopify o
              TikTok.
            </p>
            <p className="mt-2">
              Para solicitar la eliminación completa de tu cuenta y de todos los registros
              sincronizados, escribinos al correo de contacto de privacidad publicado en el
              dominio oficial indicando el email de tu cuenta. Procesamos la baja definitiva en
              un plazo máximo de 15 días hábiles.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-slate-900">
              5. Marco normativo en Latinoamérica
            </h2>
            <p className="mt-2">
              Respetamos los derechos de acceso, rectificación, cancelación y oposición
              contemplados en la Ley 25.326 (Argentina), LGPD (Brasil), LFPDPPP (México), Ley
              1581 (Colombia) y Ley 19.628 (Chile).
            </p>
          </section>
        </div>
      </article>
    </MarcoPublico>
  );
}
