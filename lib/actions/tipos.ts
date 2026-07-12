'use server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { requireAdmin } from '@/lib/auth';
import type { ActionResult } from './cajas';

const tipoSchema = z.object({
    nombre: z.string().trim().min(1, 'El nombre es obligatorio').max(120),
    descripcion: z.string().trim().max(500).optional().nullable(),
    is_active: z.boolean().optional()
});

export async function createTipoGasto(input: unknown): Promise<ActionResult> {
    await requireAdmin();
    const parsed = tipoSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: parsed.error.errors[0].message };

    const supabase = createClient();
    const { error } = await supabase.from('tipos_gasto').insert(parsed.data);
    if (error) return { ok: false, error: error.message };

    revalidatePath('/tipos-gasto');
    return { ok: true };
}

export async function updateTipoGasto(id: number, input: unknown): Promise<ActionResult> {
    await requireAdmin();
    const parsed = tipoSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: parsed.error.errors[0].message };

    const supabase = createClient();
    const { error } = await supabase.from('tipos_gasto').update(parsed.data).eq('id', id);
    if (error) return { ok: false, error: error.message };

    revalidatePath('/tipos-gasto');
    return { ok: true };
}

export async function deleteTipoGasto(id: number): Promise<ActionResult> {
    await requireAdmin();
    const supabase = createClient();

    // Soft-delete: se oculta del catálogo. Los gastos históricos conservan su tipo.
    const { error } = await supabase.from('tipos_gasto').update({ deleted_at: new Date().toISOString() }).eq('id', id);
    if (error) return { ok: false, error: error.message };

    revalidatePath('/tipos-gasto');
    revalidatePath('/gastos');
    return { ok: true };
}
