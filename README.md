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

### 1. Panel web adaptable (`src/app/panel/`)
- **Resumen (`/panel`)**: 3 vistas intercambiables (*Ejecutivo* con cascada de rentabilidad P&L, *Mapa semanal* de intensidad Lun–Dom y *Multi-Empresa* lado a lado con logos de cada marca), KPIs con sparklines, MER global, mix de canales y top SKUs.
- **Ventas (`/panel/ventas`)**: evolución diaria apilada o ritmo semanal, cascada operativa, comisiones estimadas y exportación CSV.
- **Publicidad (`/panel/publicidad`)**: inversión vs. valor por plataforma, **simulador interactivo de presupuesto Ads**, detalle ordenable por campaña y exportación CSV.
- **Tráfico (`/panel/trafico`)**: sesiones GA4, **embudo de conversión visual**, tabla fuente/medio UTM y exportación CSV.
- **Productos (`/panel/productos`)**: catálogo unificado por SKU, **matriz estratégica de 4 cuadrantes**, días estimados de cobertura de stock y exportación CSV.
- **Reportes (`/panel/reportes`)**: 4 plantillas ejecutivas (*Ejecutivo*, *Performance Ads*, *SKU & Stock*, *Consolidado Agencia*), membrete imprimible a **PDF con el logo de cada empresa** (opción marca blanca), resumen listo para WhatsApp, descargas CSV para Excel y envíos automáticos programados.
- **Conexiones (`/panel/conexiones`)**: monitor de salud de sincronización, reconexión interactiva, drawer de configuración por conector (scopes OAuth solo lectura, frecuencia, backfill histórico), selector de sitio ML (`MLA` a `MPE`) e historial de ejecuciones.
- **Logos de empresas y multi-marca**: modal global para subir el logo de cada empresa a **Supabase Storage (`logos-empresas`)** (con respaldo local en modo demo), personalizar fondo del contenedor y sumar nuevas empresas cliente al portal.

### 2. Web de inicio y páginas públicas requeridas para Fase 0 (Meta / Google / ML)
- **Web de inicio comercial (`/`)**: hero interactivo con mockup en vivo (`ARS / USD`, *Pulso*, *Marca blanca*, *Alertas*), cobertura LATAM, comparativa Antes vs. Con Unifique, galería interactiva de módulos, calculadora de MER/ahorro, planes con toggle mensual/anual, FAQ y formulario de onboarding conectado a Supabase (`solicitudes_acceso`). Redirecciones automáticas desde `/inicio` y `/landing`.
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

Abrí `http://localhost:3000` (Web de inicio) o `http://localhost:3000/panel` (panel demo). Funciona de inmediato con datos de demostración deterministas de 180 días para dos marcas (*Norte Deportivo* y *Casa Botánica*).

Para activar Supabase Auth y OAuth real, copiá `.env.example` a `.env.local` y seguí [docs/GUIA_SUPABASE.md](docs/GUIA_SUPABASE.md).
