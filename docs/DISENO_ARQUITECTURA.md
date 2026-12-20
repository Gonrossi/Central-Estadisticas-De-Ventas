# Documento de diseño — Plataforma unificada de analítica de ventas (SaaS LATAM)

> Marca oficial: **"Unifique"** — *Todo tu comercio LATAM, en un solo pulso*  
> Repositorio: `Gonrossi/Central-Estadisticas-De-Ventas`  
> Estado: v1.0 — marca definida en OpenPencil y base funcional desplegada

## 1. Visión

Una **web SaaS adaptable a celular** donde un negocio (o una agencia que lo gestiona) conecta sus cuentas de **Mercado Libre, Meta Ads, Google Analytics 4, Google Ads, Tiendanube, Shopify y TikTok Ads**, y ve en un solo panel:

- **Cuánto vendió** en total y por canal (ML, tienda propia).
- **Cuánto invirtió** en publicidad y qué devolvió (ROAS / MER).
- **De dónde viene el tráfico** y cómo convierte.
- **Qué productos y campañas** rinden mejor o peor.

**Diferencial frente a lo que existe:** Mercado Libre como ciudadano de primera clase + multi-moneda LATAM (incluido el problema de inflación en ARS) + precio accesible para pymes y agencias de la región.

## 2. Usuarios y modelo multi-cliente

```mermaid
erDiagram
    ORGANIZACION ||--o{ USUARIO : "tiene"
    ORGANIZACION ||--o{ MARCA : "gestiona"
    MARCA ||--o{ CONEXION : "conecta"
    CONEXION }o--|| PLATAFORMA : "de tipo"
    ORGANIZACION ||--|| SUSCRIPCION : "paga"
```

| Concepto | Descripción |
|---|---|
| **Organización** | Quien paga: un vendedor o una agencia. |
| **Marca / Espacio** | Un negocio analizado. Un vendedor tiene 1; una agencia tiene N (uno por cliente). |
| **Usuario** | Roles: *Dueño*, *Admin*, *Analista*, *Solo lectura* (ej.: el cliente final de una agencia). |
| **Conexión** | Una cuenta de plataforma autorizada por OAuth (ej.: una cuenta de ML Argentina, una cuenta publicitaria de Meta). |

Aislamiento de datos estricto por organización mediante Row Level Security (RLS) en PostgreSQL/Supabase (`supabase/migrations/20261220000000_esquema_inicial.sql`).

## 3. Arquitectura general

```mermaid
flowchart LR
  subgraph Fuentes
    ML["Mercado Libre (por país)"]
    META[Meta Marketing API]
    GA4[GA4 Data API]
    GADS[Google Ads API]
    TN[Tiendanube API]
    SH[Shopify Admin API]
    TT[TikTok Marketing API]
  end

  subgraph Ingesta
    OAUTH["Gestor OAuth + tokens cifrados"]
    SCHED["Planificador de sincronización"]
    WORK["Workers por conector (cola + reintentos)"]
    HOOK["Receptor de webhooks"]
  end

  subgraph Datos
    RAW[("Datos crudos por fuente")]
    CORE[("Modelo unificado")]
    AGG[("Agregados diarios")]
    FX[("Tipos de cambio diarios")]
  end

  subgraph Producto
    API[API backend]
    WEB["Web app adaptable"]
    JOBS["Alertas e informes programados"]
  end

  Fuentes --> OAUTH
  SCHED --> WORK
  HOOK --> WORK
  WORK --> RAW --> CORE --> AGG
  FX --> AGG
  AGG --> API --> WEB
  AGG --> JOBS
```

### Principios
1. **Guardar crudo primero, transformar después** — permite re-procesar si cambia la lógica sin volver a pedir datos a las APIs.
2. **Sincronización incremental** — histórico inicial (backfill, ej. 13 meses) + actualizaciones cada 1–6 h + webhooks donde existan (ML, Tiendanube, Shopify).
3. **Cada conector es un módulo aislado** con la misma interfaz (`src/lib/conectores/tipos.ts`): `urlAutorizacion`, `canjearCodigo`, `refrescar`, `listarCuentas`, `ventas` / `publicidad` / `trafico`.
4. **Re-sincronizar ventanas recientes** — las plataformas de anuncios corrigen datos de los últimos días (atribución tardía); se recalculan siempre los últimos 3–7 días.

## 4. Conectores — detalle y riesgos

| Plataforma | API | Datos a extraer | Requisitos / riesgos |
|---|---|---|---|
| **Mercado Libre** | REST + OAuth2, multi-sitio (MLA, MLB, MLM, MLC, MCO, MLU, MPE…) | Órdenes, ítems, visitas, envíos, reclamos, Mercado Ads (Product Ads) | Access token dura ~6 h y el refresh token es de un solo uso → persistencia atómica obligatoria. Límites de llamadas. Webhooks de órdenes. |
| **Meta Ads** | Marketing API (Insights) | Gasto, impresiones, clics, conversiones y valor de conversión por campaña / conjunto / anuncio | Requiere **App Review** (permiso `ads_read` con acceso avanzado) y **verificación del negocio**. Lleva semanas → iniciar en Fase 0. |
| **Google Analytics 4** | Google Analytics Data API | Sesiones, usuarios, fuente/medio, conversiones, ingresos e-commerce | Scope sensible (`analytics.readonly`) → **verificación OAuth de Google**. Cuotas por propiedad. |
| **Google Ads** | Google Ads API (GAQL) | Gasto, clics, conversiones por campaña | Requiere **developer token** con acceso *Basic*. Ideal operar con cuenta MCC. |
| **Tiendanube / Nuvemshop** | REST + OAuth (app de partners) | Órdenes, productos, métricas mínimas | Registro como partner; webhooks de órdenes. Fuerte en AR/BR/MX. |
| **Shopify** | Admin GraphQL API (app pública) | Órdenes, productos, reembolsos | Revisión de **datos protegidos de clientes**; `read_all_orders` para más de 60 días de histórico. |
| **TikTok Ads** | TikTok Marketing API | Gasto, clics, conversiones por campaña | Aprobación de app de desarrollador. |

> **Camino crítico:** Las aprobaciones de Meta, Google (OAuth + Ads) y TikTok pueden tardar semanas y piden política de privacidad (`/privacidad`), términos (`/terminos`), sitio público (`/landing`), video demo y empresa registrada. Ver detalle paso a paso en [FASE_0_CHECKLIST_APROBACIONES.md](./FASE_0_CHECKLIST_APROBACIONES.md).

## 5. Modelo de datos unificado

```mermaid
erDiagram
    MARCA ||--o{ VENTA : ""
    MARCA ||--o{ RENDIMIENTO_ANUNCIO : ""
    MARCA ||--o{ TRAFICO : ""
    VENTA ||--o{ VENTA_ITEM : ""
    VENTA_ITEM }o--|| PRODUCTO : ""
    RENDIMIENTO_ANUNCIO }o--|| CAMPANA : ""

    VENTA {
        id string
        canal string "mercadolibre | tiendanube | shopify"
        pais string
        fecha_hora timestamp
        estado string "pagada | cancelada | reembolsada"
        moneda string
        total_bruto decimal
        comisiones decimal
        costo_envio decimal
        total_neto decimal
    }
    RENDIMIENTO_ANUNCIO {
        fecha date
        plataforma string "meta | google_ads | tiktok | mercado_ads"
        campana_id string
        moneda string
        gasto decimal
        impresiones int
        clics int
        conversiones decimal
        valor_conversiones decimal
    }
    TRAFICO {
        fecha date
        fuente string
        medio string
        sesiones int
        usuarios int
        conversiones int
        ingresos decimal
    }
    PRODUCTO {
        sku string "clave para unir ML y tienda propia"
        titulo string
        costo decimal "opcional, cargado por el usuario"
    }
```

### Reglas clave
- **Multi-moneda:** se guarda siempre la moneda original + tabla `tipos_cambio` diaria. El usuario elige ver en moneda local o en USD.
- **Inflación (Argentina y otros):** opción de comparar períodos en USD al tipo de cambio diario para evitar sesgo nominal.
- **Zona horaria por marca:** los días se cortan en la hora local del negocio.
- **Unificación de productos por SKU** para sumar ventas de un mismo producto en ML + Tiendanube + Shopify.
- **Costo de producto opcional** → habilita margen real y rentabilidad.

## 6. Métricas

| Métrica | Fórmula | Nota |
|---|---|---|
| Facturación total | Σ ventas pagadas (todos los canales) | Bruta y neta de comisiones/envíos |
| Ticket promedio | Facturación / nº de órdenes | |
| Inversión publicitaria | Σ gasto (Meta + Google + TikTok + Mercado Ads) | |
| **MER** (Marketing Efficiency Ratio) | Facturación total / inversión total | Métrica honesta de toda la cuenta |
| ROAS por plataforma | Valor de conversiones reportado / gasto | Según lo que reporta cada red |
| Tasa de conversión | Órdenes web / sesiones GA4 | |
| Margen de contribución | Neto − costo de producto − gasto publicitario | Requiere costos cargados |

> **Limitación de atribución:** Mercado Libre no informa de qué anuncio externo vino una venta. Por eso el producto muestra **métricas combinadas (MER)** y **correlaciones** (gasto vs. ventas en el tiempo) en lugar de prometer atribución exacta. Para la tienda propia sí se puede usar UTM + GA4/Tiendanube/Shopify.

## 7. Funcionalidades por módulo

| Módulo | Ruta | Estado actual |
|---|---|---|
| **Resumen** | `/` | Implementado (datos demo + multi-marca + ARS/USD) |
| **Ventas** | `/ventas` | Implementado (filtro por canal, gráfico apilado y tabla de comisiones) |
| **Publicidad** | `/publicidad` | Implementado (gasto vs. valor reportado y campañas) |
| **Tráfico** | `/trafico` | Implementado (sesiones GA4, órdenes web y fuente/medio) |
| **Productos** | `/productos` | Implementado (SKU unificado, margen y alertas de stock) |
| **Conexiones** | `/conexiones` | Implementado (catálogo, selector sitio ML y OAuth Fase 1) |
| **Landing / Legales / Login** | `/landing`, `/privacidad`, `/terminos`, `/login` | Implementado para requisitos de Fase 0 y Supabase Auth |
| **Alertas / Informes PDF / Marca blanca** | Fase 3 | Planificado |
| **Asistente IA** | Fase 4 | Planificado |

## 8. Stack tecnológico

| Capa | Tecnología | Motivo |
|---|---|---|
| Frontend + API | **Next.js 16 (TypeScript) + Tailwind CSS 4** | Web adaptable, un solo lenguaje y App Router |
| Hosting | **Vercel** | Despliegues automáticos, previews y observabilidad (`@vercel/functions`) |
| Base de datos y Auth | **PostgreSQL (Supabase)** | Auth integrado, RLS nativo multi-cliente |
| Analítica | Postgres con vistas/agregados al inicio → ClickHouse/BigQuery a escala | Empezar simple y escalar sin reescribir |
| Gráficos | **Recharts 3** | Composable y responsive |
| Pagos (Fase 3) | **Mercado Pago** (LATAM) + **Stripe** (internacional) | Cobro local en cada país |
| Secretos | Tokens OAuth cifrados en reposo con **AES-256-GCM** (`src/lib/cripto.ts`) | Nunca en texto plano ni expuestos por RLS |

## 9. Seguridad y cumplimiento

- Tokens OAuth cifrados; acceso de solo lectura en todas las plataformas.
- Minimización de datos personales de compradores (no guardar nombre/email/teléfono salvo necesidad explícita).
- Cumplimiento base LATAM: **LGPD** (Brasil), **Ley 25.326** (Argentina), **LFPDPPP** (México), Ley 1581 (Colombia), Ley 19.628 (Chile).
- Política de privacidad (`/privacidad`) y términos (`/terminos`) públicos en el mismo dominio.

## 10. Plan por fases

| Fase | Objetivo | Contenido | Duración estimada |
|---|---|---|---|
| **0. Fundaciones** | Desbloquear aprobaciones | Dominio + deploy público (`/landing`, `/privacidad`, `/terminos`), solicitudes en Meta / Google / ML / TikTok, validación con 5–10 clientes | 3–6 semanas (en paralelo) |
| **1. MVP** | Primer valor real | Supabase Auth + RLS, conectores reales **Mercado Libre + Meta Ads + GA4**, worker de sincronización, Resumen + Ventas + Publicidad | 8–10 semanas |
| **2. Tiendas y Google** | Cubrir e-commerce propio | **Google Ads, Tiendanube, Shopify**, catálogo unificado por SKU, Tráfico | 6–8 semanas |
| **3. Agencias** | Producto vendible | **TikTok Ads, Mercado Ads**, alertas, informes PDF, marca blanca, roles, cobros con Mercado Pago / Stripe | 6–8 semanas |
| **4. Inteligencia** | Diferenciación | Asistente IA en lenguaje natural, anomalías, pronósticos | Continuo |

## 11. Modelo de negocio (borrador)

| Plan | Para | Incluye |
|---|---|---|
| **Inicial** | Vendedor chico | 1 marca, 3 conexiones, sincronización diaria |
| **Pro** | Pyme | 1–3 marcas, todas las conexiones, alertas, sincronización horaria |
| **Agencia** | Agencias | N marcas, marca blanca, informes para clientes, usuarios de solo lectura |
