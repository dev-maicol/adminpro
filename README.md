# Admin Pro · Control de Gastos

Sistema web para controlar ingresos y gastos personales. Multiusuario con aislamiento
de datos por usuario (RLS) y panel de administración.

**Stack:** Next.js (App Router) + [Sakai React](https://github.com/primefaces/sakai-react)
(PrimeReact v10, TypeScript) + [Supabase](https://supabase.com) (Postgres, Auth, RLS).
Pensado para desplegarse gratis en [Vercel](https://vercel.com).

## Conceptos

- **Cajas**: cuentas de ingreso (ej. "Sueldo", "Comisiones"). Una caja recibe varios
  **ingresos** en el tiempo. Su **saldo** = `Σ ingresos − Σ gastos`.
- **Tipos de gasto**: catálogo global compartido (comida, luz, agua, ...), gestionado
  por el administrador.
- **Gastos**: salidas de dinero desde una caja, clasificadas por tipo.

## Configuración

### 1. Crear el proyecto de Supabase

1. Crea un proyecto en [supabase.com](https://supabase.com).
2. En **SQL Editor**, ejecuta el contenido de [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql).
   Esto crea las tablas, RLS, el trigger de `profiles`, la vista `caja_saldos` y siembra
   los tipos de gasto por defecto.
3. En **Authentication > Providers > Email**: para pruebas locales, desactiva
   *"Confirm email"* para poder iniciar sesión de inmediato tras registrarte.

### 2. Variables de entorno

Copia `.env.example` a `.env.local` y rellena con los valores de
**Project Settings > API**:

```
NEXT_PUBLIC_SUPABASE_URL=https://TU-PROYECTO.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...anon...
SUPABASE_SERVICE_ROLE_KEY=eyJ...service_role...   # SECRETO, solo servidor
```

### 3. Ejecutar en local

```bash
npm install
npm run dev
```

Abre http://localhost:3000.

### 4. Crear el primer administrador

1. Regístrate desde `/auth/register`.
2. En Supabase, **Table Editor > profiles**, cambia tu fila a `role = 'admin'`
   (o con SQL: `update profiles set role = 'admin' where email = 'tu@correo.com';`).
3. Vuelve a entrar: verás los menús **Tipos de gasto** y **Usuarios**. Desde ahí ya
   puedes crear más usuarios sin tocar la base de datos.

## Estructura

```
app/
  (full-page)/auth/   login · register · access · error
  (main)/             layout protegido (Sakai) + páginas del app
    page.tsx          dashboard (KPIs + gráficos)
    cajas/            listado + detalle con ingresos
    gastos/           listado con filtros y totales
    tipos-gasto/      catálogo global (solo admin)
    usuarios/         administración de usuarios (solo admin)
    perfil/           datos de la cuenta
lib/
  supabase/           clients (client / server / admin / middleware)
  actions/            Server Actions (cajas, gastos, tipos, usuarios, profile)
  auth.ts             guards (requireUser / requireAdmin)
  format.ts           moneda y fechas
middleware.ts         sesión + protección de rutas
supabase/migrations/  SQL (schema, RLS, seed)
```

## Despliegue en Vercel

1. Sube el repositorio a GitHub e impórtalo en Vercel.
2. En **Settings > Environment Variables**, añade las 3 variables de `.env.local`.
3. Deploy. En Supabase, agrega la URL de Vercel a
   **Authentication > URL Configuration** (Site URL / Redirect URLs).

## Seguridad

- El aislamiento de datos se garantiza con **Row Level Security** en Supabase: cada
  usuario solo accede a sus cajas/ingresos/gastos.
- La `service_role` key solo se usa en el servidor (panel de usuarios) detrás de un
  guard de admin. Nunca se expone al navegador.
- Un trigger impide que un usuario normal escale su propio rol.
