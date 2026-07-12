'use server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { requireUser } from '@/lib/auth';
import type { ActionResult } from './cajas';

const schema = z.object({ full_name: z.string().trim().max(120) });

export async function updateProfile(input: unknown): Promise<ActionResult> {
    const { userId } = await requireUser();
    const parsed = schema.safeParse(input);
    if (!parsed.success) return { ok: false, error: parsed.error.errors[0].message };

    const supabase = createClient();
    const { error } = await supabase.from('profiles').update({ full_name: parsed.data.full_name }).eq('id', userId);
    if (error) return { ok: false, error: error.message };

    revalidatePath('/perfil');
    return { ok: true };
}
