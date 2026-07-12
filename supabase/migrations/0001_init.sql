-- ============================================================================
-- admin-pro · Esquema inicial
-- Sistema de control de gastos: cajas, ingresos, tipos de gasto, gastos.
-- Multiusuario con aislamiento por RLS + rol admin.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- profiles: 1 fila por usuario de auth.users (rol y estado).
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
    id         uuid primary key references auth.users (id) on delete cascade,
    email      text,
    full_name  text,
    role       text not null default 'user' check (role in ('user', 'admin')),
    is_active  boolean not null default true,
    created_at timestamptz not null default now()
);

-- Trigger: crear el profile automáticamente al registrarse un usuario.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
    insert into public.profiles (id, email, full_name)
    values (new.id, new.email, coalesce(new.raw_user_meta_data ->> 'full_name', ''));
    return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
    after insert on auth.users
    for each row execute function public.handle_new_user();

-- Helper: ¿el usuario actual es admin?
-- SECURITY DEFINER (owner postgres) => la lectura interna de profiles ignora RLS,
-- evitando recursión en las políticas.
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
    select exists (
        select 1 from public.profiles
        where id = auth.uid() and role = 'admin'
    );
$$;

-- ---------------------------------------------------------------------------
-- tipos_gasto: catálogo GLOBAL compartido (gestionado por admin).
-- ---------------------------------------------------------------------------
create table if not exists public.tipos_gasto (
    id          bigint generated always as identity primary key,
    nombre      text not null,
    descripcion text,
    is_active   boolean not null default true,
    created_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- cajas: cuentas de ingreso por usuario (ej. "Sueldo", "Comisiones").
-- ---------------------------------------------------------------------------
create table if not exists public.cajas (
    id          bigint generated always as identity primary key,
    user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
    nombre      text not null,
    descripcion text,
    created_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- ingresos: aportes de dinero a una caja.
-- ---------------------------------------------------------------------------
create table if not exists public.ingresos (
    id          bigint generated always as identity primary key,
    user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
    caja_id     bigint not null references public.cajas (id) on delete cascade,
    fecha       date not null default current_date,
    monto       numeric(14, 2) not null check (monto >= 0),
    descripcion text,
    created_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- gastos: salidas de dinero desde una caja, clasificadas por tipo.
-- ---------------------------------------------------------------------------
create table if not exists public.gastos (
    id            bigint generated always as identity primary key,
    user_id       uuid not null default auth.uid() references auth.users (id) on delete cascade,
    caja_id       bigint not null references public.cajas (id) on delete cascade,
    tipo_gasto_id bigint not null references public.tipos_gasto (id),
    fecha         date not null default current_date,
    monto         numeric(14, 2) not null check (monto >= 0),
    descripcion   text,
    comentario    text,
    created_at    timestamptz not null default now()
);

-- Índices
create index if not exists idx_cajas_user      on public.cajas (user_id);
create index if not exists idx_ingresos_user   on public.ingresos (user_id, fecha);
create index if not exists idx_ingresos_caja   on public.ingresos (caja_id);
create index if not exists idx_gastos_user     on public.gastos (user_id, fecha);
create index if not exists idx_gastos_caja     on public.gastos (caja_id);
create index if not exists idx_gastos_tipo     on public.gastos (tipo_gasto_id);

-- ---------------------------------------------------------------------------
-- Vista de saldos por caja (respeta RLS del usuario que consulta).
-- ---------------------------------------------------------------------------
create or replace view public.caja_saldos
with (security_invoker = true) as
select
    c.id      as caja_id,
    c.user_id,
    c.nombre,
    coalesce((select sum(i.monto) from public.ingresos i where i.caja_id = c.id), 0) as total_ingresos,
    coalesce((select sum(g.monto) from public.gastos   g where g.caja_id = c.id), 0) as total_gastos,
    coalesce((select sum(i.monto) from public.ingresos i where i.caja_id = c.id), 0)
      - coalesce((select sum(g.monto) from public.gastos g where g.caja_id = c.id), 0) as saldo
from public.cajas c;

-- ============================================================================
-- Row Level Security
-- ============================================================================
alter table public.profiles    enable row level security;
alter table public.tipos_gasto enable row level security;
alter table public.cajas       enable row level security;
alter table public.ingresos    enable row level security;
alter table public.gastos      enable row level security;

-- profiles: cada quien ve/actualiza el suyo. (La gestión admin usa service_role.)
-- Un trigger impide que un usuario normal cambie su propio rol/estado.
create policy "profiles_select_own" on public.profiles
    for select using (id = auth.uid());
create policy "profiles_update_own" on public.profiles
    for update using (id = auth.uid())
    with check (id = auth.uid());

create or replace function public.prevent_profile_privilege_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
    if (new.role is distinct from old.role or new.is_active is distinct from old.is_active)
       and not (public.is_admin() or auth.role() = 'service_role') then
        raise exception 'No autorizado a cambiar el rol o el estado del usuario';
    end if;
    return new;
end;
$$;

drop trigger if exists profiles_no_priv_escalation on public.profiles;
create trigger profiles_no_priv_escalation
    before update on public.profiles
    for each row execute function public.prevent_profile_privilege_change();

-- tipos_gasto: lectura para autenticados; escritura solo admin.
create policy "tipos_select_authenticated" on public.tipos_gasto
    for select using (auth.role() = 'authenticated');
create policy "tipos_insert_admin" on public.tipos_gasto
    for insert with check (public.is_admin());
create policy "tipos_update_admin" on public.tipos_gasto
    for update using (public.is_admin());
create policy "tipos_delete_admin" on public.tipos_gasto
    for delete using (public.is_admin());

-- cajas / ingresos / gastos: solo el dueño.
create policy "cajas_all_own" on public.cajas
    for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "ingresos_all_own" on public.ingresos
    for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "gastos_all_own" on public.gastos
    for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ============================================================================
-- Semilla: tipos de gasto por defecto
-- ============================================================================
insert into public.tipos_gasto (nombre, descripcion)
values
    ('Comida',    'Alimentación, supermercado, restaurantes'),
    ('Automóvil', 'Combustible, mantenimiento, seguro'),
    ('Viaje',     'Transporte, hospedaje, turismo'),
    ('Alquiler',  'Alquiler de vivienda'),
    ('Luz',       'Servicio de electricidad'),
    ('Agua',      'Servicio de agua'),
    ('Gas',       'Servicio de gas')
on conflict do nothing;
