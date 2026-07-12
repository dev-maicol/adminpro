'use server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { createAdminClient } from '@/lib/supabase/admin';
import { requireAdmin } from '@/lib/auth';
import { DEFAULT_PASSWORD } from '@/lib/constants';
import type { ActionResult } from './cajas';
import type { Profile, Role } from '@/types/database';

// Lista todos los usuarios (solo admin). Usa service_role para saltar RLS.
export async function listUsuarios(): Promise<Profile[]> {
    await requireAdmin();
    const admin = createAdminClient();
    const { data } = await admin.from('profiles').select('*').order('created_at', { ascending: false });
    return (data ?? []) as Profile[];
}

const createSchema = z.object({
    email: z.string().trim().email('Correo inválido'),
    full_name: z.string().trim().max(120).optional().default(''),
    role: z.enum(['user', 'admin']).default('user')
});

export async function createUsuario(input: unknown): Promise<ActionResult> {
    await requireAdmin();
    const parsed = createSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: parsed.error.errors[0].message };
    const { email, full_name, role } = parsed.data;

    const admin = createAdminClient();
    const { data, error } = await admin.auth.admin.createUser({
        email,
        password: DEFAULT_PASSWORD,
        email_confirm: true,
        user_metadata: { full_name }
    });
    if (error) return { ok: false, error: error.message };

    // El trigger creó el profile; fijamos rol y la bandera de cambio de contraseña.
    if (data.user) {
        const { error: e2 } = await admin.from('profiles').update({ role, must_change_password: true }).eq('id', data.user.id);
        if (e2) return { ok: false, error: e2.message };
    }

    revalidatePath('/usuarios');
    return { ok: true };
}

export async function setUsuarioRole(id: string, role: Role): Promise<ActionResult> {
    const { userId } = await requireAdmin();
    if (id === userId) return { ok: false, error: 'No puedes cambiar tu propio rol.' };

    const admin = createAdminClient();
    const { error } = await admin.from('profiles').update({ role }).eq('id', id);
    if (error) return { ok: false, error: error.message };

    revalidatePath('/usuarios');
    return { ok: true };
}

export async function setUsuarioActivo(id: string, is_active: boolean): Promise<ActionResult> {
    const { userId } = await requireAdmin();
    if (id === userId) return { ok: false, error: 'No puedes desactivar tu propia cuenta.' };

    const admin = createAdminClient();
    const { error } = await admin.from('profiles').update({ is_active }).eq('id', id);
    if (error) return { ok: false, error: error.message };

    revalidatePath('/usuarios');
    return { ok: true };
}

export async function deleteUsuario(id: string): Promise<ActionResult> {
    const { userId } = await requireAdmin();
    if (id === userId) return { ok: false, error: 'No puedes eliminar tu propia cuenta.' };

    const admin = createAdminClient();
    const { error } = await admin.auth.admin.deleteUser(id);
    if (error) return { ok: false, error: error.message };

    revalidatePath('/usuarios');
    return { ok: true };
}
