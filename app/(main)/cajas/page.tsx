import { createClient } from '@/lib/supabase/server';
import { requireUser } from '@/lib/auth';
import CajasClient, { CajaRow } from './CajasClient';

export default async function CajasPage() {
    await requireUser();
    const supabase = createClient();

    const [{ data: cajas }, { data: saldos }] = await Promise.all([
        supabase.from('cajas').select('id, nombre, descripcion').is('deleted_at', null).order('nombre'),
        supabase.from('caja_saldos').select('caja_id, total_ingresos, total_gastos, saldo')
    ]);

    const saldoMap = new Map((saldos ?? []).map((s) => [s.caja_id, s]));
    const rows: CajaRow[] = (cajas ?? []).map((c) => {
        const s = saldoMap.get(c.id);
        return {
            id: c.id,
            nombre: c.nombre,
            descripcion: c.descripcion,
            total_ingresos: Number(s?.total_ingresos ?? 0),
            total_gastos: Number(s?.total_gastos ?? 0),
            saldo: Number(s?.saldo ?? 0)
        };
    });

    return <CajasClient rows={rows} />;
}
