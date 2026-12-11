import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

// Rutas públicas (no requieren sesión). Incluye las imágenes sociales para que
// los scrapers de redes puedan leerlas sin login.
const PUBLIC_PATHS = ['/auth/login', '/auth/error', '/auth/access', '/opengraph-image', '/twitter-image', '/api/keepalive'];

function isPublic(pathname: string) {
    return PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(p + '/'));
}

export async function updateSession(request: NextRequest) {
    let supabaseResponse = NextResponse.next({ request });

    const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
        cookies: {
            getAll() {
                return request.cookies.getAll();
            },
            setAll(cookiesToSet: { name: string; value: string; options?: any }[]) {
                cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
                supabaseResponse = NextResponse.next({ request });
                cookiesToSet.forEach(({ name, value, options }) => supabaseResponse.cookies.set(name, value, options));
            }
        }
    });

    // IMPORTANTE: no ejecutar código entre createServerClient y getUser().
    const {
        data: { user }
    } = await supabase.auth.getUser();

    const { pathname } = request.nextUrl;

    // Sin sesión y ruta protegida -> a login.
    if (!user && !isPublic(pathname)) {
        const url = request.nextUrl.clone();
        url.pathname = '/auth/login';
        return NextResponse.redirect(url);
    }

    // Con sesión intentando entrar a login -> al dashboard.
    if (user && pathname === '/auth/login') {
        const url = request.nextUrl.clone();
        url.pathname = '/';
        return NextResponse.redirect(url);
    }

    return supabaseResponse;
}
