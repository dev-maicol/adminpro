import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { requireUser } from '@/lib/auth';
import CajaDetalleClient from './CajaDetalleClient';

export default async function CajaDetallePage({ params }: { params: { id: string } }) {
    await requireUser();
    const id = Number(params.id);
    if (!Number.isFinite(id)) notFound();

    const supabase = createClient();
    const { data: caja } = await supabase.from('cajas').select('id, nombre, descripcion').eq('id', id).is('deleted_at', null).single();
    if (!caja) notFound();

    const [{ data: saldo }, { data: ingresos }, { data: gastos }] = await Promise.all([
        supabase.from('caja_saldos').select('total_ingresos, total_gastos, saldo').eq('caja_id', id).single(),
        supabase.from('ingresos').select('id, fecha, monto, descripcion').eq('caja_id', id).is('deleted_at', null).order('fecha', { ascending: false }),
        supabase.from('gastos').select('id, fecha, monto, descripcion, tipos_gasto(nombre)').eq('caja_id', id).is('deleted_at', null).order('fecha', { ascending: false })
    ]);

    return (
        <CajaDetalleClient
            caja={caja}
            saldo={{
                total_ingresos: Number(saldo?.total_ingresos ?? 0),
                total_gastos: Number(saldo?.total_gastos ?? 0),
                saldo: Number(saldo?.saldo ?? 0)
            }}
            ingresos={(ingresos ?? []).map((i) => ({ ...i, monto: Number(i.monto) }))}
            gastos={(gastos ?? []).map((g: any) => ({
                id: g.id,
                fecha: g.fecha,
                monto: Number(g.monto),
                descripcion: g.descripcion,
                tipo: g.tipos_gasto?.nombre ?? '—'
            }))}
        />
    );
}
