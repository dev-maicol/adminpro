import { createClient } from '@/lib/supabase/server';
import { requireUser } from '@/lib/auth';
import ReportesClient, { ReporteRow, Option } from './ReportesClient';

export default async function ReportesPage() {
    const { profile } = await requireUser();
    const supabase = createClient();

    const [{ data: gastos }, { data: cajas }, { data: tipos }] = await Promise.all([
        supabase.from('gastos').select('id, caja_id, tipo_gasto_id, fecha, monto, descripcion, comentario, cajas(nombre), tipos_gasto(nombre)').is('deleted_at', null).order('fecha', { ascending: false }),
        supabase.from('cajas').select('id, nombre').is('deleted_at', null).order('nombre'),
        supabase.from('tipos_gasto').select('id, nombre').is('deleted_at', null).order('nombre')
    ]);

    const rows: ReporteRow[] = (gastos ?? []).map((g: any) => ({
        id: g.id,
        caja_id: g.caja_id,
        tipo_gasto_id: g.tipo_gasto_id,
        fecha: g.fecha,
        monto: Number(g.monto),
        descripcion: g.descripcion,
        comentario: g.comentario,
        caja: g.cajas?.nombre ?? '—',
        tipo: g.tipos_gasto?.nombre ?? '—'
    }));

    const cajaOptions: Option[] = (cajas ?? []).map((c) => ({ label: c.nombre, value: c.id }));
    const tipoOptions: Option[] = (tipos ?? []).map((t) => ({ label: t.nombre, value: t.id }));

    return <ReportesClient rows={rows} cajaOptions={cajaOptions} tipoOptions={tipoOptions} usuario={profile.full_name || profile.email || ''} />;
}
