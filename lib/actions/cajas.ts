'use server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { requireUser } from '@/lib/auth';

export type ActionResult = { ok: true } | { ok: false; error: string };

const cajaSchema = z.object({
    nombre: z.string().trim().min(1, 'El nombre es obligatorio').max(120),
    descripcion: z.string().trim().max(500).optional().nullable()
});

const ingresoSchema = z.object({
    caja_id: z.coerce.number().int().positive(),
    fecha: z.string().min(1, 'La fecha es obligatoria'),
    monto: z.coerce.number().nonnegative('El monto no puede ser negativo'),
    descripcion: z.string().trim().max(500).optional().nullable()
});

export async function createCaja(input: unknown): Promise<ActionResult> {
    const { userId } = await requireUser();
    const parsed = cajaSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: parsed.error.errors[0].message };

    const supabase = createClient();
    const { error } = await supabase.from('cajas').insert({ ...parsed.data, user_id: userId });
    if (error) return { ok: false, error: error.message };

    revalidatePath('/cajas');
    revalidatePath('/');
    return { ok: true };
}

export async function updateCaja(id: number, input: unknown): Promise<ActionResult> {
    await requireUser();
    const parsed = cajaSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: parsed.error.errors[0].message };

    const supabase = createClient();
    const { error } = await supabase.from('cajas').update(parsed.data).eq('id', id);
    if (error) return { ok: false, error: error.message };

    revalidatePath('/cajas');
    revalidatePath(`/cajas/${id}`);
    return { ok: true };
}

export async function deleteCaja(id: number): Promise<ActionResult> {
    await requireUser();
    const supabase = createClient();
    const now = new Date().toISOString();

    // Soft-delete: marca la caja y, en cascada, sus ingresos y gastos.
    const { error } = await supabase.from('cajas').update({ deleted_at: now }).eq('id', id);
    if (error) return { ok: false, error: error.message };
    await supabase.from('ingresos').update({ deleted_at: now }).eq('caja_id', id).is('deleted_at', null);
    await supabase.from('gastos').update({ deleted_at: now }).eq('caja_id', id).is('deleted_at', null);

    revalidatePath('/cajas');
    revalidatePath('/gastos');
    revalidatePath('/');
    return { ok: true };
}

export async function createIngreso(input: unknown): Promise<ActionResult> {
    const { userId } = await requireUser();
    const parsed = ingresoSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: parsed.error.errors[0].message };

    const supabase = createClient();
    const { error } = await supabase.from('ingresos').insert({ ...parsed.data, user_id: userId });
    if (error) return { ok: false, error: error.message };

    revalidatePath(`/cajas/${parsed.data.caja_id}`);
    revalidatePath('/cajas');
    revalidatePath('/');
    return { ok: true };
}

export async function deleteIngreso(id: number, cajaId: number): Promise<ActionResult> {
    await requireUser();
    const supabase = createClient();
    const { error } = await supabase.from('ingresos').update({ deleted_at: new Date().toISOString() }).eq('id', id);
    if (error) return { ok: false, error: error.message };

    revalidatePath(`/cajas/${cajaId}`);
    revalidatePath('/cajas');
    revalidatePath('/');
    return { ok: true };
}
