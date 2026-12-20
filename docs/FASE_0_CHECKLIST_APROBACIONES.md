# Checklist operativa — Fase 0 (Aprobaciones de APIs y fundaciones)

> **Por qué es crítica esta fase:** programar el panel y los conectores es predecible, pero las revisiones de **Meta**, **Google** y **TikTok** pueden tardar de 2 a 6 semanas y rechazan solicitudes si faltan el dominio propio, la política de privacidad o el video demo. Conviene iniciar estos trámites en paralelo con el desarrollo.

## 1. Requisitos previos comunes (hacer primero)

- [ ] **Dominio propio** con HTTPS (ej.: `unifique.app` o similar) apuntando a un deploy público en Vercel.
- [ ] **Email corporativo** del mismo dominio (ej.: `soporte@...` y `privacidad@...`) para recibir notificaciones de revisión.
- [ ] **Páginas públicas activas en producción** (ya incluidas en este repositorio):
  - [ ] `/landing` — explica qué hace la app y qué datos consulta en modo solo lectura.
  - [ ] `/privacidad` — política de privacidad detallada (obligatoria para Meta, Google, Shopify y TikTok).
  - [ ] `/terminos` — términos y condiciones de servicio.
- [ ] **Datos legales / empresa registrada** (CUIT / razón social o LLC según país): Meta Business Verification y Google Ads suelen requerir documentación de entidad legal.
- [ ] **Proyecto Supabase productivo** con la migración aplicada (`docs/GUIA_SUPABASE.md`) y `TOKENS_KEY` configurada en Vercel.

---

## 2. Mercado Libre Developers (Fase 1 — más rápido)

1. Ingresar a [developers.mercadolibre.com](https://developers.mercadolibre.com) con una cuenta de Mercado Libre (idealmente cuenta corporativa dedicada).
2. Crear la aplicación:
   - **Redirect URI:** `https://TU-DOMINIO/api/oauth/mercadolibre/callback`
   - **Permisos (scopes):** lectura (`read`) y acceso offline (`offline_access`) para obtener `refresh_token`.
   - **Tópicos de notificaciones (webhooks):** `orders_v2`, `items` (para futura sincronización en tiempo real).
3. Copiar `App ID` → `ML_CLIENT_ID` y `Secret Key` → `ML_CLIENT_SECRET`.
4. **Atención multi-país:** verificar en el panel de ML Developers si la app requiere alta separada o habilitación para sitios adicionales (`MLA`, `MLB`, `MLM`, `MLC`, `MCO`, `MLU`, `MPE`).
5. **Regla técnica crítica:** el `access_token` expira a las ~6 h y el `refresh_token` **es de un solo uso**. El worker de sincronización debe renovar bajo lock por `conexion_id` y guardar el nuevo par antes de soltar el lock.

---

## 3. Meta for Developers — Marketing API (Fase 1 — camino crítico)

1. Crear una cuenta de **Meta Business Manager** y completar la **Verificación del negocio** (documentación societaria + verificación de dominio + teléfono/email).
2. En [developers.facebook.com](https://developers.facebook.com), crear una app de tipo **Empresa (Business)** y añadir el producto **Marketing API**.
3. Configurar **Facebook Login for Business / OAuth**:
   - **Valid OAuth Redirect URI:** `https://TU-DOMINIO/api/oauth/meta/callback`
   - **URL de Política de Privacidad:** `https://TU-DOMINIO/privacidad`
   - **URL de Eliminación de Datos:** `https://TU-DOMINIO/privacidad#eliminacion`
4. Solicitar **App Review** para **Acceso Avanzado** en:
   - `ads_read` (lectura de métricas e Insights de campañas).
   - `business_management` (listar cuentas publicitarias vinculadas al negocio del cliente).
5. **Screencast obligatorio para App Review:** grabar un video corto (1–2 min, en inglés o con subtítulos claros) mostrando:
   - Inicio de sesión del usuario en Unifique.
   - Clic en *Conectar OAuth* en `/conexiones` → pantalla de consentimiento de Meta.
   - Retorno a Unifique y visualización de gasto, clics y ROAS en `/publicidad`.
6. **Nota técnica:** los tokens de larga duración duran ~60 días; programar recordatorio de reconexión a los 50 días.

---

## 4. Google Cloud — Google Analytics 4 (Fase 1 — camino crítico)

1. Crear proyecto en [console.cloud.google.com](https://console.cloud.google.com) (ej. `unifique-prod`).
2. Habilitar las APIs:
   - **Google Analytics Data API** (`analyticsdata.googleapis.com`)
   - **Google Analytics Admin API** (`analyticsadmin.googleapis.com`, para listar propiedades del usuario).
3. Configurar la **Pantalla de consentimiento OAuth** (*Tipo: Externo*):
   - Dominios autorizados: `TU-DOMINIO`
   - Enlaces: Home (`/landing`), Privacidad (`/privacidad`), Términos (`/terminos`).
   - Scope sensible: `https://www.googleapis.com/auth/analytics.readonly`.
4. Crear credenciales **ID de cliente OAuth 2.0 (Aplicación web)**:
   - **URI de redireccionamiento autorizado:** `https://TU-DOMINIO/api/oauth/ga4/callback`
   - Copiar `GOOGLE_CLIENT_ID` y `GOOGLE_CLIENT_SECRET`.
5. **Enviar a verificación OAuth de Google:**
   - Demostrar propiedad del dominio en Google Search Console.
   - Adjuntar video no listado en YouTube mostrando la barra de direcciones con el `client_id`, el consentimiento de `analytics.readonly` y las métricas de sesiones mostradas en `/trafico`.

---

## 5. Google Ads API (Fase 2 — solicitar temprano)

1. Crear una cuenta administradora (**Google Ads Manager / MCC**) para Unifique.
2. Desde el Centro de API dentro del MCC, solicitar un **Developer Token** (empieza en nivel *Test Account*).
3. Completar el formulario de ascenso a **Basic Access** (adjuntando documento de diseño del producto, capturas de `/publicidad` y explicación de que solo se consumen reportes `GAQL` de solo lectura).
4. Tiempo habitual de revisión: 1 a 3 semanas.

---

## 6. Tiendanube, Shopify y TikTok Ads (Fases 2 y 3)

- [ ] **Tiendanube / Nuvemshop:** darse de alta en el Portal de Partners (`partners.tiendanube.com`), crear app con scopes `read_orders` y `read_products`, y registrar webhook `order/paid`.
- [ ] **Shopify:** crear cuenta en `partners.shopify.com`, crear app pública, solicitar acceso a **Protected Customer Data** (nivel mínimo sin PII innecesaria) y scope `read_all_orders` para histórico mayor a 60 días.
- [ ] **TikTok for Developers:** registrarse en `business-api.tiktok.com`, solicitar acceso a Reporting API de solo lectura y registrar redirect URI.

---

## 7. Validación comercial en paralelo (Fase 0)

- [ ] Entrevistar a **5–10 potenciales clientes** (mitad vendedores de Mercado Libre + tienda propia, mitad agencias de performance de Argentina/México/Brasil).
- [ ] Mostrarles el prototipo en vivo (`/`, `/ventas`, `/publicidad`, `/productos`) y validar:
  1. Qué métricas revisan todas las mañanas y cuáles sobran.
  2. Si necesitan informes PDF marca blanca antes que alertas de WhatsApp o al revés.
  3. Disposición a pagar por los planes *Inicial*, *Pro* y *Agencia*.
