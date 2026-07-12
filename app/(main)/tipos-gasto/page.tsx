import { createClient } from '@/lib/supabase/server';
import { requireAdmin } from '@/lib/auth';
import TiposClient from './TiposClient';
import type { TipoGasto } from '@/types/database';

export default async function TiposGastoPage() {
    await requireAdmin();
    const supabase = createClient();
    const { data } = await supabase.from('tipos_gasto').select('*').is('deleted_at', null).order('nombre');
    return <TiposClient rows={(data ?? []) as TipoGasto[]} />;
}
