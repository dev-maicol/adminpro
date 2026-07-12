-- ============================================================================
-- admin-pro · Soft-delete en entidades financieras
-- En vez de borrar físicamente, se marca deleted_at. Las consultas ocultan
-- las filas con deleted_at not null. Conserva el histórico y permite restaurar.
-- ============================================================================

alter table public.cajas       add column if not exists deleted_at timestamptz;
alter table public.ingresos    add column if not exists deleted_at timestamptz;
alter table public.gastos      add column if not exists deleted_at timestamptz;
alter table public.tipos_gasto add column if not exists deleted_at timestamptz;

-- Índices parciales para acelerar el filtro de "no borrados".
create index if not exists idx_cajas_activas    on public.cajas (user_id)       where deleted_at is null;
create index if not exists idx_ingresos_activos on public.ingresos (caja_id)     where deleted_at is null;
create index if not exists idx_gastos_activos    on public.gastos (user_id)      where deleted_at is null;

-- La vista de saldos debe ignorar cajas y movimientos borrados.
create or replace view public.caja_saldos
with (security_invoker = true) as
select
    c.id      as caja_id,
    c.user_id,
    c.nombre,
    coalesce((select sum(i.monto) from public.ingresos i where i.caja_id = c.id and i.deleted_at is null), 0) as total_ingresos,
    coalesce((select sum(g.monto) from public.gastos   g where g.caja_id = c.id and g.deleted_at is null), 0) as total_gastos,
    coalesce((select sum(i.monto) from public.ingresos i where i.caja_id = c.id and i.deleted_at is null), 0)
      - coalesce((select sum(g.monto) from public.gastos g where g.caja_id = c.id and g.deleted_at is null), 0) as saldo
from public.cajas c
where c.deleted_at is null;
