import { redirect } from 'next/navigation';
import { createClient } from './supabase/server';
import type { Profile } from '@/types/database';

// Devuelve el usuario y su perfil, o null si no hay sesión.
export async function getSessionProfile(): Promise<{ userId: string; profile: Profile } | null> {
    const supabase = createClient();
    const {
        data: { user }
    } = await supabase.auth.getUser();
    if (!user) return null;

    const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single();
    if (!profile) return null;

    return { userId: user.id, profile: profile as Profile };
}

// Exige sesión activa (login si no hay, acceso denegado si está desactivado),
// PERO no fuerza el cambio de contraseña. Úsalo en la propia pantalla de cambio.
export async function requireUserAllowPasswordChange(): Promise<{ userId: string; profile: Profile }> {
    const session = await getSessionProfile();
    if (!session) redirect('/auth/login');
    if (!session.profile.is_active) redirect('/auth/access');
    return session;
}

// Exige sesión; además fuerza el cambio de contraseña en el primer ingreso.
export async function requireUser(): Promise<{ userId: string; profile: Profile }> {
    const session = await requireUserAllowPasswordChange();
    if (session.profile.must_change_password) redirect('/auth/cambiar-password');
    return session;
}

// Exige rol admin; redirige a "acceso denegado" si no lo es.
export async function requireAdmin(): Promise<{ userId: string; profile: Profile }> {
    const session = await requireUser();
    if (session.profile.role !== 'admin') redirect('/auth/access');
    return session;
}

export async function isAdmin(): Promise<boolean> {
    const session = await getSessionProfile();
    return session?.profile.role === 'admin';
}
