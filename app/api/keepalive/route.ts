import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';

// Mantiene activo el proyecto gratuito de Supabase (se pausa tras ~7 días sin
// actividad). Lo llama a diario el cron de Vercel definido en vercel.json.
// Usa la clave anon: hace una consulta real a Postgres (RLS devuelve 0 filas a
// anónimos, pero la consulta igual registra actividad) sin exponer datos.

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(request: Request) {
    // Si CRON_SECRET está definido en Vercel, el cron lo envía como Bearer y
    // rechazamos cualquier otra llamada.
    const secret = process.env.CRON_SECRET;
    if (secret && request.headers.get('authorization') !== `Bearer ${secret}`) {
        return NextResponse.json({ ok: false, error: 'unauthorized' }, { status: 401 });
    }

    const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
        auth: { autoRefreshToken: false, persistSession: false }
    });

    const { error } = await supabase.from('tipos_gasto').select('id', { count: 'exact', head: true });

    if (error) {
        return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
    }
    return NextResponse.json({ ok: true, at: new Date().toISOString() });
}
