-- =====================================================================
-- Unifique — Storage para logos de empresas, reportes programados y leads
-- Migración idempotente y no destructiva para Supabase (PostgreSQL 15+).
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Ampliar tabla marcas para perfil de empresa y presentación del logo
-- ---------------------------------------------------------------------
alter table public.marcas
  add column if not exists rubro text,
  add column if not exists sitio_ml text not null default 'MLA',
  add column if not exists logo_fondo text not null default 'claro'
    check (logo_fondo in ('claro', 'oscuro', 'transparente'));

-- Políticas RLS de escritura en marcas para dueños y admins de la organización
do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'marcas' and policyname = 'actualizar marcas permitidas'
  ) then
    create policy "actualizar marcas permitidas" on public.marcas
      for update to authenticated
      using (
        exists (
          select 1 from public.miembros mi
          where mi.organizacion_id = marcas.organizacion_id
            and mi.usuario_id = auth.uid()
            and mi.rol in ('duenio', 'admin')
        )
      )
      with check (
        exists (
          select 1 from public.miembros mi
          where mi.organizacion_id = marcas.organizacion_id
            and mi.usuario_id = auth.uid()
            and mi.rol in ('duenio', 'admin')
        )
      );
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'marcas' and policyname = 'crear marcas en mi organizacion'
  ) then
    create policy "crear marcas en mi organizacion" on public.marcas
      for insert to authenticated
      with check (
        exists (
          select 1 from public.miembros mi
          where mi.organizacion_id = marcas.organizacion_id
            and mi.usuario_id = auth.uid()
            and mi.rol in ('duenio', 'admin')
        )
      );
  end if;
end $$;

-- ---------------------------------------------------------------------
-- 2. Bucket de Supabase Storage para logos de empresas (marca blanca)
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'logos-empresas',
  'logos-empresas',
  true,
  2097152,
  array['image/png', 'image/jpeg', 'image/svg+xml', 'image/webp']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'storage' and tablename = 'objects' and policyname = 'logos empresas lectura publica'
  ) then
    create policy "logos empresas lectura publica" on storage.objects
      for select
      using (bucket_id = 'logos-empresas');
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'storage' and tablename = 'objects' and policyname = 'logos empresas subir autenticado'
  ) then
    create policy "logos empresas subir autenticado" on storage.objects
      for insert to authenticated
      with check (
        bucket_id = 'logos-empresas'
        and (storage.foldername(name))[1] = auth.uid()::text
      );
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'storage' and tablename = 'objects' and policyname = 'logos empresas actualizar propio'
  ) then
    create policy "logos empresas actualizar propio" on storage.objects
      for update to authenticated
      using (
        bucket_id = 'logos-empresas'
        and (storage.foldername(name))[1] = auth.uid()::text
      )
      with check (
        bucket_id = 'logos-empresas'
        and (storage.foldername(name))[1] = auth.uid()::text
      );
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'storage' and tablename = 'objects' and policyname = 'logos empresas borrar propio'
  ) then
    create policy "logos empresas borrar propio" on storage.objects
      for delete to authenticated
      using (
        bucket_id = 'logos-empresas'
        and (storage.foldername(name))[1] = auth.uid()::text
      );
  end if;
end $$;

-- ---------------------------------------------------------------------
-- 3. Reportes automáticos programados por marca
-- ---------------------------------------------------------------------
create table if not exists public.reportes_programados (
  id             uuid primary key default gen_random_uuid(),
  marca_id       uuid not null references public.marcas(id) on delete cascade,
  titulo         text not null,
  plantilla      text not null check (plantilla in ('ejecutivo', 'publicidad', 'productos', 'agencia')),
  frecuencia     text not null,
  canal          text not null,
  destinatarios  text not null,
  incluir_logo   boolean not null default true,
  activo         boolean not null default true,
  creado_en      timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);
create index if not exists idx_reportes_programados_marca on public.reportes_programados (marca_id);

alter table public.reportes_programados enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'reportes_programados' and policyname = 'gestionar reportes programados'
  ) then
    create policy "gestionar reportes programados" on public.reportes_programados
      for all to authenticated
      using (public.puede_ver_marca(marca_id))
      with check (public.puede_ver_marca(marca_id));
  end if;
end $$;

-- ---------------------------------------------------------------------
-- 4. Solicitudes de acceso anticipado desde la Web de inicio
-- ---------------------------------------------------------------------
create table if not exists public.solicitudes_acceso (
  id        uuid primary key default gen_random_uuid(),
  empresa   text not null,
  email     text not null,
  pais      text not null default 'Argentina',
  creado_en timestamptz not null default now()
);

alter table public.solicitudes_acceso enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'solicitudes_acceso' and policyname = 'enviar solicitud de acceso'
  ) then
    create policy "enviar solicitud de acceso" on public.solicitudes_acceso
      for insert to anon, authenticated
      with check (length(trim(email)) >= 5 and position('@' in email) > 1);
  end if;
end $$;
