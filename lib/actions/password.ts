'use server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { requireUserAllowPasswordChange } from '@/lib/auth';
import type { ActionResult } from './cajas';

const schema = z.object({
    password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres')
});

// Cambia la contraseña del usuario actual y baja la bandera must_change_password.
export async function changeOwnPassword(input: unknown): Promise<ActionResult> {
    const { userId } = await requireUserAllowPasswordChange();
    const parsed = schema.safeParse(input);
    if (!parsed.success) return { ok: false, error: parsed.error.errors[0].message };

    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
    if (error) return { ok: false, error: error.message };

    const { error: e2 } = await supabase.from('profiles').update({ must_change_password: false }).eq('id', userId);
    if (e2) return { ok: false, error: e2.message };

    return { ok: true };
}
