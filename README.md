# Unifique — Centralizar Estadísticas de Ventas (SaaS LATAM)

Plataforma web SaaS adaptable a celular para centralizar analítica de ventas, inversión publicitaria y tráfico web de **Mercado Libre, Meta Ads, Google Analytics 4, Google Ads, Tiendanube, Shopify y TikTok Ads** en un solo modelo de datos multi-cliente (vendedores directos y agencias).

## Documentación y diseño (OpenPencil)

Toda la identidad de marca, pantallas editables en OpenPencil, arquitectura y pasos operativos están versionados en este repositorio:

- **[Investigación de mercado y diferenciación visual](docs/INVESTIGACION_MERCADO_MARCA.md)** — comparativa de competidores LATAM/globales y 3 gamas recomendadas para Violeta.
- **[Identidad de marca y archivos OpenPencil](docs/IDENTIDAD_DE_MARCA.md)** — logo escultórico **"Nexo U"**, gama cromática (`design/unifique-tokens.css`), Brand Book (`design/unifique-marca.fig`) y pantallas (`design/unifique-pantallas.fig`).
- **[Diseño y arquitectura completa](docs/DISENO_ARQUITECTURA.md)** — visión, modelo multi-cliente, conectores, modelo de datos unificado, métricas (MER vs. ROAS), seguridad y plan por fases.
- **[Checklist operativa de Fase 0](docs/FASE_0_CHECKLIST_APROBACIONES.md)** — guía paso a paso para aprobar las apps en Mercado Libre, Meta Ads, Google Analytics 4, Google Ads, Tiendanube, Shopify y TikTok.
- **[Guía de conexión con Supabase](docs/GUIA_SUPABASE.md)** — cómo aplicar el esquema SQL, activar Auth y guardar tokens OAuth cifrados.

## Qué incluye el repositorio

### 1. Panel web adaptable (`src/app/`)
- **Resumen (`/`)**: facturación bruta y neta, inversión publicitaria, **MER global**, órdenes, ticket promedio, gráfico ventas vs. inversión, mix de canales, resumen de pauta y top productos por SKU.
- **Ventas (`/ventas`)**: evolución diaria apilada por canal (Mercado Libre, Tiendanube, Shopify), comisiones estimadas y ticket promedio.
- **Publicidad (`/publicidad`)**: inversión vs. valor reportado por plataforma y detalle por campaña.
- **Tráfico (`/trafico`)**: sesiones GA4, órdenes en tienda propia y tabla fuente/medio.
- **Productos (`/productos`)**: catálogo unificado por SKU entre Mercado Libre y tienda propia, margen estimado y alertas de stock bajo.
- **Conexiones (`/conexiones`)**: estado de integraciones, selector de sitio de Mercado Libre (`MLA` a `MPE`), requisitos de Fase 0 e inicio de flujo OAuth.
- **Multi-marca y multi-moneda**: selector de marcas (modo agencia) y conversión diaria **ARS / USD** para comparar períodos sin distorsión inflacionaria.

### 2. Páginas públicas requeridas para Fase 0 (Meta / Google / ML)
- **Landing comercial (`/landing`)**
- **Política de privacidad (`/privacidad`)** — redactada para App Review de Meta, verificación OAuth de Google y normativa LATAM (Ley 25.326, LGPD, LFPDPPP).
- **Términos de servicio (`/terminos`)**
- **Acceso / Registro (`/login`)** — conectado a Supabase Auth con acceso directo al modo demo.

### 3. Base de datos, conectores y seguridad
- **Esquema PostgreSQL / Supabase** (`supabase/migrations/20261220000000_esquema_inicial.sql`): multi-cliente con RLS, capa cruda, modelo unificado (`ventas`, `rendimiento_anuncios`, `trafico_diario`, `productos`, `tipos_cambio`) y vista diaria.
- **Conectores OAuth Fase 1** (`src/lib/conectores/`): interfaz común e implementaciones iniciales para **Mercado Libre**, **Meta Ads** y **Google Analytics 4**.
- **Persistencia segura**: cifrado `AES-256-GCM` (`src/lib/cripto.ts`), validación CSRF en `/api/oauth/[plataforma]` y `/api/oauth/[plataforma]/callback`, persistencia en Supabase (`src/lib/conectores/persistencia.ts`) y métricas de observabilidad (`@vercel/functions`).

## Cómo ejecutarlo localmente

```bash
npm install
npm run dev
```

Abrí `http://localhost:3000` (panel demo) o `http://localhost:3000/landing` (sitio público). Funciona de inmediato con datos de demostración deterministas de 180 días para dos marcas (*Norte Deportivo* y *Casa Botánica*).

Para activar Supabase Auth y OAuth real, copiá `.env.example` a `.env.local` y seguí [docs/GUIA_SUPABASE.md](docs/GUIA_SUPABASE.md).
