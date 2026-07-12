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

    // Regla de negocio: no borrar una caja con movimientos.
    const [{ count: nIngresos }, { count: nGastos }] = await Promise.all([
        supabase.from('ingresos').select('id', { count: 'exact', head: true }).eq('caja_id', id),
        supabase.from('gastos').select('id', { count: 'exact', head: true }).eq('caja_id', id)
    ]);
    if ((nIngresos ?? 0) > 0 || (nGastos ?? 0) > 0) {
        return { ok: false, error: 'No se puede eliminar una caja con ingresos o gastos. Elimina primero sus movimientos.' };
    }

    const { error } = await supabase.from('cajas').delete().eq('id', id);
    if (error) return { ok: false, error: error.message };

    revalidatePath('/cajas');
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
    const { error } = await supabase.from('ingresos').delete().eq('id', id);
    if (error) return { ok: false, error: error.message };

    revalidatePath(`/cajas/${cajaId}`);
    revalidatePath('/cajas');
    revalidatePath('/');
    return { ok: true };
}
