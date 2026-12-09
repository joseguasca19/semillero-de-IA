-- Ejecutar en Supabase → SQL Editor → New query → Run.
-- Se puede volver a ejecutar sin problema (también si ya habías ejecutado la versión anterior).

------------------------------------------------------------
-- 1) Contenido de la página
------------------------------------------------------------
create table if not exists public.contenido (
  pagina          text        not null,   -- p. ej. 'index', 'integrantes', 'proyectos'
  clave           text        not null,   -- región editable dentro de la página
  valor           text        not null,   -- HTML ya limpiado
  actualizado_por text,
  actualizado_en  timestamptz not null default now(),
  primary key (pagina, clave)
);

alter table public.contenido enable row level security;

grant usage on schema public to anon, authenticated;
grant select on public.contenido to anon, authenticated;
grant insert, update, delete on public.contenido to authenticated;

------------------------------------------------------------
-- 2) Roles
--    admin  → puede editar toda la página
--    editor → solo Integrantes, Proyectos y Productos
--    (un usuario sin fila en esta tabla no puede editar nada)
------------------------------------------------------------
create table if not exists public.roles (
  email text primary key check (email = lower(email)),   -- siempre en minúsculas
  rol   text not null check (rol in ('admin', 'editor'))
);

alter table public.roles enable row level security;
grant select on public.roles to authenticated;

drop policy if exists "ver mi rol" on public.roles;
create policy "ver mi rol"
  on public.roles for select to authenticated
  using (email = lower(auth.jwt() ->> 'email'));

-- ¿El usuario actual puede editar esta página?
create or replace function public.puede_editar(p_pagina text)
returns boolean
language sql stable
set search_path = public
as $$
  select exists (
    select 1
    from public.roles r
    where r.email = lower(auth.jwt() ->> 'email')
      and (
        r.rol = 'admin'
        or (r.rol = 'editor' and p_pagina in ('integrantes', 'proyectos', 'productos'))
      )
  );
$$;

revoke all on function public.puede_editar(text) from public;
grant execute on function public.puede_editar(text) to authenticated;

------------------------------------------------------------
-- 3) Reglas de acceso al contenido
------------------------------------------------------------
drop policy if exists "lectura publica"      on public.contenido;
drop policy if exists "editores insertan"    on public.contenido;
drop policy if exists "editores actualizan"  on public.contenido;
drop policy if exists "editores borran"      on public.contenido;
drop policy if exists "insertar segun rol"   on public.contenido;
drop policy if exists "actualizar segun rol" on public.contenido;
drop policy if exists "borrar segun rol"     on public.contenido;

-- Cualquier visitante puede LEER
create policy "lectura publica"
  on public.contenido for select
  using (true);

-- Escribir: depende del rol y de la página
create policy "insertar segun rol"
  on public.contenido for insert to authenticated
  with check (public.puede_editar(pagina));

create policy "actualizar segun rol"
  on public.contenido for update to authenticated
  using (public.puede_editar(pagina))
  with check (public.puede_editar(pagina));

create policy "borrar segun rol"
  on public.contenido for delete to authenticated
  using (public.puede_editar(pagina));

------------------------------------------------------------
-- 4) Administradores y editores
--    Correos SIEMPRE en minúsculas y iguales a los de Authentication → Users.
------------------------------------------------------------
insert into public.roles (email, rol) values
  ('joseguasca@unicauca.edu.co', 'admin')
on conflict (email) do update set rol = excluded.rol;

-- Agrega al profesor como administrador (quita los -- y pon su correo):
-- insert into public.roles (email, rol) values
--   ('correo.del.profe@unicauca.edu.co', 'admin')
-- on conflict (email) do update set rol = excluded.rol;

-- Ejemplo de compañero con permisos limitados:
-- insert into public.roles (email, rol) values
--   ('companero@unicauca.edu.co', 'editor')
-- on conflict (email) do update set rol = excluded.rol;
