'use server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { requireUser } from '@/lib/auth';
import type { ActionResult } from './cajas';

const gastoSchema = z.object({
    caja_id: z.coerce.number().int().positive('Selecciona una caja'),
    tipo_gasto_id: z.coerce.number().int().positive('Selecciona un tipo de gasto'),
    fecha: z.string().min(1, 'La fecha es obligatoria'),
    monto: z.coerce.number().nonnegative('El monto no puede ser negativo'),
    descripcion: z.string().trim().max(500).optional().nullable(),
    comentario: z.string().trim().max(1000).optional().nullable()
});

export async function createGasto(input: unknown): Promise<ActionResult> {
    const { userId } = await requireUser();
    const parsed = gastoSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: parsed.error.errors[0].message };

    const supabase = createClient();
    const { error } = await supabase.from('gastos').insert({ ...parsed.data, user_id: userId });
    if (error) return { ok: false, error: error.message };

    revalidatePath('/gastos');
    revalidatePath('/cajas');
    revalidatePath('/');
    return { ok: true };
}

export async function updateGasto(id: number, input: unknown): Promise<ActionResult> {
    await requireUser();
    const parsed = gastoSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: parsed.error.errors[0].message };

    const supabase = createClient();
    const { error } = await supabase.from('gastos').update(parsed.data).eq('id', id);
    if (error) return { ok: false, error: error.message };

    revalidatePath('/gastos');
    revalidatePath('/cajas');
    revalidatePath('/');
    return { ok: true };
}

export async function deleteGasto(id: number): Promise<ActionResult> {
    await requireUser();
    const supabase = createClient();
    const { error } = await supabase.from('gastos').update({ deleted_at: new Date().toISOString() }).eq('id', id);
    if (error) return { ok: false, error: error.message };

    revalidatePath('/gastos');
    revalidatePath('/cajas');
    revalidatePath('/');
    return { ok: true };
}
