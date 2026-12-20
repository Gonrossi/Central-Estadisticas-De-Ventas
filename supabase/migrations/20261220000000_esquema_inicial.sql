-- =====================================================================
-- Unifique — Esquema inicial
-- Multi-cliente (organizaciones → marcas → conexiones) + modelo unificado
-- de ventas, publicidad y tráfico. Pensado para Supabase (PostgreSQL 15+).
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- Tipos
-- ---------------------------------------------------------------------
create type rol_usuario as enum ('duenio', 'admin', 'analista', 'lectura');

create type plataforma as enum (
  'mercadolibre', 'tiendanube', 'shopify',      -- ventas
  'meta', 'google_ads', 'tiktok', 'mercado_ads', -- publicidad
  'ga4'                                          -- tráfico
);

create type estado_conexion as enum ('activa', 'error', 'reconectar', 'pausada');
create type estado_venta as enum ('pagada', 'cancelada', 'reembolsada', 'pendiente');

-- ---------------------------------------------------------------------
-- Multi-cliente
-- ---------------------------------------------------------------------
create table organizaciones (
  id          uuid primary key default gen_random_uuid(),
  nombre      text not null,
  tipo        text not null default 'vendedor' check (tipo in ('vendedor', 'agencia')),
  pais        char(2),
  plan        text not null default 'inicial',
  creado_en   timestamptz not null default now()
);

create table miembros (
  organizacion_id uuid not null references organizaciones(id) on delete cascade,
  usuario_id      uuid not null references auth.users(id) on delete cascade,
  rol             rol_usuario not null default 'analista',
  creado_en       timestamptz not null default now(),
  primary key (organizacion_id, usuario_id)
);

create table marcas (
  id              uuid primary key default gen_random_uuid(),
  organizacion_id uuid not null references organizaciones(id) on delete cascade,
  nombre          text not null,
  pais            char(2) not null default 'AR',
  moneda_base     char(3) not null default 'ARS',
  zona_horaria    text not null default 'America/Argentina/Buenos_Aires',
  logo_url        text,          -- marca blanca para informes de agencias
  creado_en       timestamptz not null default now()
);
create index on marcas (organizacion_id);

-- Usuarios con rol 'lectura' (ej. el cliente final de una agencia) solo ven
-- las marcas listadas acá.
create table accesos_marca (
  marca_id   uuid not null references marcas(id) on delete cascade,
  usuario_id uuid not null references auth.users(id) on delete cascade,
  primary key (marca_id, usuario_id)
);

-- ---------------------------------------------------------------------
-- Conexiones e ingesta
-- ---------------------------------------------------------------------
create table conexiones (
  id                uuid primary key default gen_random_uuid(),
  marca_id          uuid not null references marcas(id) on delete cascade,
  plataforma        plataforma not null,
  cuenta_externa_id text not null,         -- seller_id ML, ad account Meta, property GA4...
  cuenta_nombre     text,
  sitio             text,                  -- sitio ML (MLA, MLB...) o país
  moneda            char(3),
  estado            estado_conexion not null default 'activa',
  ultimo_sync       timestamptz,
  ultimo_error      text,
  creado_en         timestamptz not null default now(),
  unique (marca_id, plataforma, cuenta_externa_id)
);

-- Tokens cifrados en la aplicación (AES-256-GCM). Sin políticas RLS:
-- solo accesible con la service role desde el backend.
create table credenciales_conexion (
  conexion_id     uuid primary key references conexiones(id) on delete cascade,
  access_token    text not null,   -- cifrado
  refresh_token   text,            -- cifrado
  expira_en       timestamptz,
  scopes          text[],
  actualizado_en  timestamptz not null default now()
);

create table sync_ejecuciones (
  id            bigserial primary key,
  conexion_id   uuid not null references conexiones(id) on delete cascade,
  tipo          text not null check (tipo in ('backfill', 'incremental', 'webhook')),
  desde         timestamptz,
  hasta         timestamptz,
  estado        text not null default 'en_curso' check (estado in ('en_curso', 'ok', 'error')),
  registros     integer not null default 0,
  error         text,
  iniciado_en   timestamptz not null default now(),
  finalizado_en timestamptz
);
create index on sync_ejecuciones (conexion_id, iniciado_en desc);

-- Capa cruda: se guarda la respuesta original para poder re-procesar.
create table datos_crudos (
  id           bigserial primary key,
  conexion_id  uuid not null references conexiones(id) on delete cascade,
  recurso      text not null,      -- 'order', 'insight', 'report_row'...
  id_externo   text not null,
  payload      jsonb not null,
  recibido_en  timestamptz not null default now(),
  unique (conexion_id, recurso, id_externo)
);

-- ---------------------------------------------------------------------
-- Modelo unificado
-- ---------------------------------------------------------------------
create table productos (
  id             uuid primary key default gen_random_uuid(),
  marca_id       uuid not null references marcas(id) on delete cascade,
  sku            text not null,           -- clave para unir ML + tienda propia
  titulo         text not null,
  costo_unitario numeric(14, 2),          -- opcional, lo carga el usuario
  moneda_costo   char(3),
  unique (marca_id, sku)
);

create table productos_externos (
  conexion_id   uuid not null references conexiones(id) on delete cascade,
  id_externo    text not null,
  producto_id   uuid references productos(id) on delete set null,
  titulo        text,
  sku           text,
  primary key (conexion_id, id_externo)
);

create table ventas (
  id           uuid primary key default gen_random_uuid(),
  marca_id     uuid not null references marcas(id) on delete cascade,
  conexion_id  uuid not null references conexiones(id) on delete cascade,
  canal        plataforma not null,
  id_externo   text not null,
  pais         char(2),
  fecha_hora   timestamptz not null,
  estado       estado_venta not null,
  moneda       char(3) not null,
  total_bruto  numeric(14, 2) not null,
  comisiones   numeric(14, 2) not null default 0,
  costo_envio  numeric(14, 2) not null default 0,
  total_neto   numeric(14, 2) not null,
  unique (conexion_id, id_externo)
);
create index on ventas (marca_id, fecha_hora);

create table ventas_items (
  id                   bigserial primary key,
  venta_id             uuid not null references ventas(id) on delete cascade,
  producto_id          uuid references productos(id) on delete set null,
  id_producto_externo  text,
  sku                  text,
  titulo               text not null,
  cantidad             integer not null,
  precio_unitario      numeric(14, 2) not null
);
create index on ventas_items (venta_id);

create table rendimiento_anuncios (
  marca_id            uuid not null references marcas(id) on delete cascade,
  conexion_id         uuid not null references conexiones(id) on delete cascade,
  fecha               date not null,
  plataforma          plataforma not null,
  campana_id          text not null,
  campana_nombre      text,
  moneda              char(3) not null,
  gasto               numeric(14, 2) not null default 0,
  impresiones         bigint not null default 0,
  clics               bigint not null default 0,
  conversiones        numeric(12, 2) not null default 0,
  valor_conversiones  numeric(14, 2) not null default 0,
  primary key (conexion_id, fecha, campana_id)
);
create index on rendimiento_anuncios (marca_id, fecha);

create table trafico_diario (
  marca_id      uuid not null references marcas(id) on delete cascade,
  conexion_id   uuid not null references conexiones(id) on delete cascade,
  fecha         date not null,
  fuente        text not null,
  medio         text not null,
  sesiones      integer not null default 0,
  usuarios      integer not null default 0,
  conversiones  integer not null default 0,
  ingresos      numeric(14, 2) not null default 0,
  moneda        char(3),
  primary key (conexion_id, fecha, fuente, medio)
);
create index on trafico_diario (marca_id, fecha);

-- Unidades de moneda local por 1 USD, por día.
create table tipos_cambio (
  fecha    date not null,
  moneda   char(3) not null,
  por_usd  numeric(18, 6) not null,
  primary key (fecha, moneda)
);

-- ---------------------------------------------------------------------
-- Agregados (vista con security_invoker para respetar RLS)
-- ---------------------------------------------------------------------
create view ventas_diarias with (security_invoker = true) as
select
  v.marca_id,
  (v.fecha_hora at time zone m.zona_horaria)::date as fecha,
  v.canal,
  v.moneda,
  count(*) filter (where v.estado = 'pagada')                 as ordenes,
  coalesce(sum(v.total_bruto) filter (where v.estado = 'pagada'), 0) as bruto,
  coalesce(sum(v.total_neto)  filter (where v.estado = 'pagada'), 0) as neto
from ventas v
join marcas m on m.id = v.marca_id
group by 1, 2, 3, 4;

-- ---------------------------------------------------------------------
-- Seguridad a nivel de fila (RLS)
-- Escrituras de datos sincronizados: solo backend con service role.
-- ---------------------------------------------------------------------
create or replace function es_miembro(org uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from miembros
    where organizacion_id = org and usuario_id = auth.uid()
  );
$$;

create or replace function puede_ver_marca(m uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1
    from marcas ma
    join miembros mi on mi.organizacion_id = ma.organizacion_id
    where ma.id = m
      and mi.usuario_id = auth.uid()
      and (
        mi.rol <> 'lectura'
        or exists (select 1 from accesos_marca am where am.marca_id = ma.id and am.usuario_id = auth.uid())
      )
  );
$$;

alter table organizaciones        enable row level security;
alter table miembros              enable row level security;
alter table marcas                enable row level security;
alter table accesos_marca         enable row level security;
alter table conexiones            enable row level security;
alter table credenciales_conexion enable row level security;  -- sin políticas a propósito
alter table sync_ejecuciones      enable row level security;
alter table datos_crudos          enable row level security;  -- sin políticas a propósito
alter table productos             enable row level security;
alter table productos_externos    enable row level security;
alter table ventas                enable row level security;
alter table ventas_items          enable row level security;
alter table rendimiento_anuncios  enable row level security;
alter table trafico_diario        enable row level security;
alter table tipos_cambio          enable row level security;

create policy "ver mis organizaciones" on organizaciones
  for select using (es_miembro(id));

create policy "ver miembros de mi organización" on miembros
  for select using (es_miembro(organizacion_id));

create policy "ver marcas permitidas" on marcas
  for select using (puede_ver_marca(id));

create policy "ver mis accesos" on accesos_marca
  for select using (usuario_id = auth.uid());

create policy "ver conexiones" on conexiones
  for select using (puede_ver_marca(marca_id));

create policy "ver sincronizaciones" on sync_ejecuciones
  for select using (exists (
    select 1 from conexiones c where c.id = conexion_id and puede_ver_marca(c.marca_id)
  ));

create policy "ver productos" on productos
  for select using (puede_ver_marca(marca_id));

create policy "ver productos externos" on productos_externos
  for select using (exists (
    select 1 from conexiones c where c.id = conexion_id and puede_ver_marca(c.marca_id)
  ));

create policy "ver ventas" on ventas
  for select using (puede_ver_marca(marca_id));

create policy "ver items" on ventas_items
  for select using (exists (
    select 1 from ventas v where v.id = venta_id and puede_ver_marca(v.marca_id)
  ));

create policy "ver anuncios" on rendimiento_anuncios
  for select using (puede_ver_marca(marca_id));

create policy "ver tráfico" on trafico_diario
  for select using (puede_ver_marca(marca_id));

create policy "tipos de cambio públicos" on tipos_cambio
  for select to authenticated using (true);
