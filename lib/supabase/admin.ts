import { createClient } from '@supabase/supabase-js';

// Cliente con la clave service_role. SOLO servidor: nunca importar en componentes
// de cliente. Ignora RLS, por eso los llamados deben ir siempre detrás de un
// guard de admin (ver lib/auth.ts requireAdmin).
export function createAdminClient() {
    return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
        auth: { autoRefreshToken: false, persistSession: false }
    });
}
