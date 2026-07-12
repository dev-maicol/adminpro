import { createClient } from '@/lib/supabase/server';
import { requireUser } from '@/lib/auth';
import DashboardClient, { DashboardData } from './DashboardClient';

const MESES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

export default async function Dashboard() {
    const { profile } = await requireUser();
    const supabase = createClient();

    const [{ data: saldos }, { data: gastos }] = await Promise.all([
        supabase.from('caja_saldos').select('nombre, total_ingresos, total_gastos, saldo'),
        supabase.from('gastos').select('fecha, monto, tipos_gasto(nombre)').is('deleted_at', null)
    ]);

    const cajas = saldos ?? [];
    const totalIngresos = cajas.reduce((s, c) => s + Number(c.total_ingresos), 0);
    const totalGastos = cajas.reduce((s, c) => s + Number(c.total_gastos), 0);
    const saldoGlobal = totalIngresos - totalGastos;

    // Gasto por tipo
    const porTipoMap = new Map<string, number>();
    // Gasto por mes (últimos 12 meses)
    const porMesMap = new Map<string, number>();
    const now = new Date();
    const mesesKeys: string[] = [];
    const mesesLabels: string[] = [];
    for (let i = 11; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        mesesKeys.push(key);
        mesesLabels.push(`${MESES[d.getMonth()]} ${String(d.getFullYear()).slice(2)}`);
        porMesMap.set(key, 0);
    }

    for (const g of (gastos ?? []) as any[]) {
        const monto = Number(g.monto);
        const tipo = g.tipos_gasto?.nombre ?? 'Sin tipo';
        porTipoMap.set(tipo, (porTipoMap.get(tipo) ?? 0) + monto);
        const key = String(g.fecha).slice(0, 7);
        if (porMesMap.has(key)) porMesMap.set(key, (porMesMap.get(key) ?? 0) + monto);
    }

    const tiposOrdenados = Array.from(porTipoMap.entries()).sort((a, b) => b[1] - a[1]);

    const data: DashboardData = {
        userName: profile.full_name || profile.email || '',
        kpis: { totalIngresos, totalGastos, saldoGlobal, numCajas: cajas.length },
        saldoPorCaja: cajas.map((c) => ({ nombre: c.nombre, saldo: Number(c.saldo) })).sort((a, b) => b.saldo - a.saldo),
        gastoPorTipo: { labels: tiposOrdenados.map((t) => t[0]), values: tiposOrdenados.map((t) => t[1]) },
        gastoPorMes: { labels: mesesLabels, values: mesesKeys.map((k) => porMesMap.get(k) ?? 0) }
    };

    return <DashboardClient data={data} />;
}
