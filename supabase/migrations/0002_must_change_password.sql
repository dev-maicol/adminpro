-- ============================================================================
-- admin-pro · Cambio de contraseña forzado en el primer ingreso
-- ============================================================================

-- Bandera: el usuario debe cambiar su contraseña la próxima vez que entre.
-- Se activa cuando un admin crea el usuario con la contraseña por defecto.
alter table public.profiles
    add column if not exists must_change_password boolean not null default false;

-- El trigger que impide escalar privilegios NO debe bloquear el cambio de esta
-- bandera por parte del propio usuario (al cambiar su contraseña la pone en false).
-- Ya está cubierto: el trigger sólo vigila 'role' e 'is_active'.
