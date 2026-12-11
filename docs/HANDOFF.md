# Handoff / Continuidad — Admin Pro

Documento para retomar el proyecto desde cero en otra sesión. Última actualización: 2026-12-11.

## 1. Qué es

Sistema web de **control de gastos personales**, multiusuario con aislamiento por RLS y rol admin.

- **Cajas**: cuentas de ingreso (ej. "Sueldo"). Reciben varios **ingresos** en el tiempo.
- **Gastos**: salidas desde una caja, clasificadas por **tipo de gasto** (catálogo global).
- **Saldo de caja** = Σ ingresos − Σ gastos (solo filas no borradas).
- UI en **español**, moneda **Bs** (BOB / locale es-BO).

## 2. Stack y despliegue

- **Next.js 13.4.8** (App Router) + plantilla **Sakai React** (PrimeReact v10, PrimeFlex, TS).
- **Supabase** (Postgres, Auth email/password, RLS). Proyecto: `sxykuxwctjhqypvvijtb`. Plan gratuito: se **pausa tras ~7 días sin actividad** (pasó en dic-2026; se restauró desde el dashboard con "Restore project", sin pérdida de datos). Para evitarlo hay un **keep-alive**: `app/api/keepalive/route.ts` (consulta liviana con la clave anon) llamado a diario por el **cron de Vercel** (`vercel.json`, 12:00 UTC). Ruta pública en `PUBLIC_PATHS`; si existe `CRON_SECRET` exige `Authorization: Bearer <CRON_SECRET>` (Vercel lo envía solo). Verificar en Vercel → Settings → Cron Jobs.
- **Vercel** (deploy conectado a GitHub: **push a `main` → redeploy** automático).
- Repo GitHub: **dev-maicol/adminpro** (rama `main`).
- PDF: **jspdf** + **jspdf-autotable** (generación en el cliente).

## 3. Variables de entorno (`.env.local` y en Vercel)

```
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...        # SECRETA, solo servidor (panel de usuarios)
NEXT_PUBLIC_SITE_URL=https://tu-dominio   # opcional pero recomendado (imagen OG estable)
CRON_SECRET=...                      # opcional, solo en Vercel: protege /api/keepalive
```
Las claves se obtienen en Supabase → Project Settings → API Keys → pestaña **"Legacy API keys"** (anon / service_role). No usar aún las nuevas `sb_publishable_`/`sb_secret_` (las versiones de `@supabase/*` instaladas son anteriores). **Ojo**: van en `.env.local`; un `.env` a secas **no** está en `.gitignore`.
`.env.local` está en `.gitignore` (no se versiona). En Vercel las env vars requieren **Redeploy** para aplicar.

## 4. Base de datos

Tablas: `profiles`, `tipos_gasto` (global, sin user_id), `cajas`, `ingresos`, `gastos`. Vista `caja_saldos` (security_invoker, filtra borrados). Funciones: `is_admin()`, `handle_new_user()` (trigger crea profile), `prevent_profile_privilege_change()` (trigger anti-escalada de rol).

Columnas relevantes:
- `profiles`: `role` (user|admin), `is_active`, `must_change_password`.
- Todas las financieras: `deleted_at timestamptz` (soft-delete).

### Migraciones — correr en el SQL Editor de Supabase, en orden
1. `supabase/migrations/0001_init.sql`
2. `supabase/migrations/0002_must_change_password.sql`
3. `supabase/migrations/0003_soft_delete.sql`

**Estado: las 3 ya fueron aplicadas.** No hay CLI de Supabase conectado → al crear una migración nueva, **pedir al usuario que la corra** manualmente.

## 5. Reglas y convenciones (IMPORTANTE)

- **Soft-delete**: nunca `DELETE`. Se hace `update({ deleted_at: now })`. Borrar una caja hace **cascada** a sus ingresos/gastos. **TODAS las consultas de listado filtran `.is('deleted_at', null)`**; la vista `caja_saldos` ya lo hace. (Usuarios sí es hard-delete de la cuenta auth; su "soft" es desactivar con `is_active`.)
- **Confirmaciones**: toda mutación (crear/editar/eliminar), cambios de rol/estado y **logout** usan `confirmAction()` de `app/(main)/_components/confirm.ts`, apoyado en un **`<ConfirmDialog/>` global** en `layout/layout.tsx`. **No** montar `ConfirmDialog` por página (duplica el diálogo).
- **Moneda/fechas**: `lib/format.ts` → `formatMoney` ("Bs 1.234,50"), `formatNumber`, `formatDate` ("dd/mm/aaaa"). Se arman **a mano, sin `Intl`/`toLocaleString`**: los datos de idioma difieren entre Node y navegadores (un celular sin es-BO mostraba "BOB 0,00") y eso rompía la hidratación ("Text content does not match server-rendered HTML"). No reintroducir `Intl` en lo que se renderiza.
- **Campos de monto**: usar `app/(main)/_components/MoneyInput.tsx`, **no** `InputNumber` de PrimeReact. En móvil, `InputNumber` con es-BO hacía saltar el cursor al escribir decimales y en Android tomaba el "." como separador de miles (12.50 → 1250). `MoneyInput` acepta "." o "," como decimal (máx. 2), conserva el cursor y muestra "1.234,50" al salir.
- **Auth/guards** (`lib/auth.ts`): `requireUser` (fuerza cambio de contraseña si `must_change_password`), `requireAdmin`, `requireUserAllowPasswordChange` (no fuerza el cambio; para la propia pantalla de cambio).
- **Usuarios**: **sin registro público**. El admin crea usuarios con `DEFAULT_PASSWORD` (`lib/constants.ts` = `'123456'`) y `must_change_password=true`. Gestión vía `service_role` en `lib/actions/usuarios.ts` (siempre tras `requireAdmin`).
- **Server Actions** (`lib/actions/*.ts`, `'use server'`): solo se permiten exports **async** → constantes en `lib/constants.ts`. Validación con **zod**. Devuelven `ActionResult` (`{ok:true} | {ok:false, error}`).
- **Gotchas de Next 13.4.8**:
  - `experimental.serverActions: true` en `next.config.js` (obligatorio).
  - `ImageResponse` se importa de `'next/server'` (no `next/og`).
  - `viewport` y `themeColor` van **dentro** de `metadata` (no como export separado; el export `viewport`/tipo `Viewport` no existen en 13.4.8).
  - **No** usar `metadata.icons` manual → causa `Cannot find module './undefined'`. Usar convención de archivo (`app/icon.svg`, `app/favicon.ico`).

## 6. Estructura de archivos

```
app/
  layout.tsx                      raíz (Server): metadata global + <Providers>
  providers.tsx                   client: PrimeReact + LayoutProvider
  icon.svg                        favicon (billetera índigo)
  opengraph-image.tsx             imagen social 1200x630 (edge, ImageResponse)
  api/keepalive/route.ts          keep-alive de Supabase (cron diario de Vercel)
  twitter-image.tsx               re-export de la anterior
  (full-page)/
    layout.tsx                    sin sidebar
    auth/login | access | error | cambiar-password
  (main)/
    layout.tsx                    requireUser + UserProvider + <Layout> (Sakai)
    loading.tsx / */loading.tsx   skeletons por ruta (_components/Skeletons.tsx)
    _components/Skeletons.tsx, confirm.ts
    page.tsx                      dashboard (KPIs + charts)
    cajas/ (+[id])                CRUD cajas + detalle con ingresos
    gastos/                       CRUD con filtros/totales
    reportes/                     filtros + descarga PDF
    tipos-gasto/                  catálogo global (solo admin)
    usuarios/                     admin de usuarios (service_role)
    perfil/
layout/                           Sakai: AppTopbar, AppSidebar, AppMenu, ThemeToggle, layout.tsx, context/
lib/
  supabase/ (client, server, admin, middleware)
  actions/ (cajas, gastos, tipos, usuarios, profile, password)
  auth.ts, format.ts, constants.ts
middleware.ts                     sesión + protección de rutas
vercel.json                       cron diario -> /api/keepalive
supabase/migrations/              0001, 0002, 0003
types/database.ts, types/ (Sakai)
```

### UI (decisiones ya tomadas)
- **Topbar**: solo hamburguesa (izquierda) + **menú desplegable de usuario** (nombre truncado con ellipsis; opciones: tema, perfil, salir). La **marca "Admin Pro" está en el sidebar**, no en el topbar.
- **Sidebar**: marca arriba, botón ✕ para cerrar en móvil, sin item "Mi perfil" (está en el dropdown). Menú: Dashboard · Cajas · Gastos · Reportes · (admin) Tipos de gasto · Usuarios.
- **Tema**: por defecto `lara-light-indigo`; toggle claro/oscuro (`lara-dark-indigo`) en topbar, login y cambiar-password (`layout/ThemeToggle.tsx`). Se quitó el panel `AppConfig` (engranaje).
- Rutas públicas (`lib/supabase/middleware.ts` PUBLIC_PATHS): login, error, access, opengraph-image, twitter-image.

## 7. Reportes PDF (`app/(main)/reportes/ReportesClient.tsx`)

Generación en cliente con jsPDF + autotable. Encabezado: logo vectorial "Admin Pro" (izq) + **título centrado** + **tabla de metadatos** (2 filas, 3 pares etiqueta/valor, **bordes punteados** vía `setLineDashPattern`). Tabla principal de gastos (cabecera índigo, total). **Subtotales por tipo de gasto**: columnas Tipo/Cant./Monto/%/barra, con **barra proporcional** dibujada en `didDrawCell`. **Numeración "Página X de Y"** al pie.

> PDF de ejemplo: se genera con un script Node temporal en la raíz (ver historial de la sesión); el archivo `reporte-gastos-ejemplo.pdf` está en `.gitignore`.

## 8. Comandos

```
npm install
npm run dev       # desarrollo
npm run build     # producción (valida tipos)
npm run start     # sirve el build
npx tsc --noEmit  # typecheck
```
Smoke test típico: `build` + `start` + `curl` a `/auth/login` (200) y `/` (307 → login).

## 9. Pendientes / próximos pasos

1. **Imagen OG en redes** (en curso): la imagen ya existe y funciona local. Falta que el usuario:
   - Fije `NEXT_PUBLIC_SITE_URL` en Vercel (Production) con su dominio y **Redeploy**.
   - Verifique que `https://<dominio>/opengraph-image` carga en incógnito.
   - En el Facebook Sharing Debugger use **"Scrape Again"** (FB cachea). 
2. (Opcional) `app/apple-icon.png` (180×180) para iOS.
3. Ideas sugeridas y **no** implementadas: subtotales por **caja** en el PDF; export a Excel; presupuestos por categoría; papelera/restaurar para el soft-delete.

## 10. Git / flujo

- Commits en español, terminan con `Co-Authored-By: Claude ...`.
- **Push a `main` redeploya en Vercel.** Confirmar con el usuario antes de push (acción externa).
- `.gitignore` incluye `.env*.local` y `reporte-gastos-ejemplo.pdf`.
- Entorno Windows: git avisa `LF will be replaced by CRLF` (inofensivo).
