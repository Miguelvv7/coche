-- JCL Automoción — esquema Supabase (PostgreSQL + Storage)
-- Ejecutar una vez en Supabase → SQL Editor.

create table if not exists public.vehicles (
  id               uuid primary key,
  slug             text not null unique,
  make             text not null check (char_length(make) between 1 and 60),
  model            text not null check (char_length(model) between 1 and 80),
  version          text,
  reference        text,
  category         text not null check (category in ('seminuevo','ocasion','km0')),
  status           text not null check (status in ('disponible','reservado','vendido','proximamente')),
  visibility       text not null check (visibility in ('borrador','publicado','archivado')),
  featured         boolean not null default false,
  price            integer check (price is null or price >= 0),
  previous_price   integer check (previous_price is null or previous_price >= 0),
  year             integer not null check (year between 1950 and 2100),
  km               integer not null check (km >= 0),
  fuel             text not null check (fuel in ('gasolina','diesel','hibrido','hibrido_enchufable','electrico','glp','gnc')),
  transmission     text not null check (transmission in ('manual','automatico')),
  power_cv         integer,
  displacement_cc  integer,
  env_label        text check (env_label is null or env_label in ('0','ECO','C','B','sin_etiqueta')),
  doors            integer,
  seats            integer,
  color            text,
  drivetrain       text check (drivetrain is null or drivetrain in ('delantera','trasera','total')),
  consumption      text,
  equipment        jsonb not null default '[]'::jsonb,
  history          text,
  description      text,
  images           jsonb not null default '[]'::jsonb,
  video            jsonb,
  published_at     timestamptz,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create index if not exists vehicles_visibility_status_idx on public.vehicles (visibility, status);
create index if not exists vehicles_published_at_idx on public.vehicles (published_at desc);

-- Seguridad: RLS activado SIN políticas públicas.
-- La web accede solo desde el servidor con la service-role key (que ignora RLS).
-- Así, la anon key (si alguna vez se expone) no puede leer ni escribir nada.
alter table public.vehicles enable row level security;

-- Bucket público de lectura para fotos/vídeos (solo escritura desde servidor o URL firmada).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'vehicles', 'vehicles', true,
  524288000, -- 500 MB (vídeos); las fotos se limitan a 25 MB en la app
  array['image/webp','image/jpeg','image/png','image/avif','video/mp4','video/quicktime','video/webm']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Migración para proyectos creados antes de añadir el precio anterior:
alter table public.vehicles add column if not exists previous_price integer;
