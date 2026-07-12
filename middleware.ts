import { type NextRequest } from 'next/server';
import { updateSession } from './lib/supabase/middleware';

export async function middleware(request: NextRequest) {
    return await updateSession(request);
}

export const config = {
    matcher: [
        // Todas las rutas excepto estáticos, imágenes y favicon.
        '/((?!_next/static|_next/image|favicon.ico|layout|demo|themes|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css)$).*)'
    ]
};
