-- Ejecutar una sola vez en Supabase → SQL Editor → New query → Run

create table if not exists public.contenido (
  pagina          text        not null,   -- p. ej. 'index', 'integrantes', 'proyectos'
  clave           text        not null,   -- región editable dentro de la página
  valor           text        not null,   -- HTML ya limpiado
  actualizado_por text,
  actualizado_en  timestamptz not null default now(),
  primary key (pagina, clave)
);

alter table public.contenido enable row level security;

-- Cualquier visitante puede LEER el contenido
create policy "lectura publica"
  on public.contenido for select
  using (true);

-- Solo usuarios con sesión iniciada (los editores) pueden escribir
create policy "editores insertan"
  on public.contenido for insert to authenticated
  with check (true);

create policy "editores actualizan"
  on public.contenido for update to authenticated
  using (true) with check (true);

create policy "editores borran"
  on public.contenido for delete to authenticated
  using (true);
