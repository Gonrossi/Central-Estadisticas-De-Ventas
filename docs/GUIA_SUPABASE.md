# Guía de conexión con Supabase

Esta aplicación funciona **sin configuración** en modo demostración y activa automáticamente la autenticación y persistencia real de conexiones OAuth apenas se cargan las variables de Supabase en `.env.local` (o en Vercel).

## 1. Crear proyecto y aplicar migración

1. Creá un proyecto en [supabase.com](https://supabase.com) (región recomendada para LATAM: `sa-east-1` São Paulo).
2. Aplicá el esquema inicial ubicado en:
   - `supabase/migrations/20261220000000_esquema_inicial.sql`
   
   Podés hacerlo con la CLI de Supabase (`supabase db push`) o pegando el archivo completo en el **SQL Editor** del panel de Supabase.

## 2. Configurar Authentication

En **Authentication → URL Configuration**:

- **Site URL:** `http://localhost:3000` (en producción: `https://TU-DOMINIO`)
- **Redirect URLs:**
  - `http://localhost:3000/auth/callback`
  - `https://TU-DOMINIO/auth/callback`

## 3. Variables de entorno

Copiá `.env.example` a `.env.local` y completá:

```bash
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_SUPABASE_URL=https://TU-PROYECTO.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_anon_key
SUPABASE_SERVICE_ROLE_KEY=tu_service_role_key
TOKENS_KEY=... # 32 bytes en base64
```

Para generar `TOKENS_KEY`:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

## 4. Cómo se guardan los tokens OAuth

Cuando un usuario autenticado completa `/api/oauth/[plataforma]/callback`:

1. El servidor verifica la cookie CSRF (`unifique_oauth_state`) con `timingSafeEqual`.
2. Canjea el `code` por tokens y consulta `listarCuentas()`.
3. Si el usuario todavía no tiene organización/marca en PostgreSQL, `src/lib/conectores/persistencia.ts` crea una organización inicial y su primera marca.
4. Cifra `access_token` y `refresh_token` con **AES-256-GCM** (`src/lib/cripto.ts`) y los guarda en `credenciales_conexion` usando la `service_role` (esa tabla tiene RLS habilitado sin políticas, por lo que **nunca** es legible desde el navegador).
