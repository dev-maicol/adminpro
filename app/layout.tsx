import type { Metadata } from 'next';
import { Providers } from './providers';
import 'primereact/resources/primereact.css';
import 'primeflex/primeflex.css';
import 'primeicons/primeicons.css';
import '../styles/layout/layout.scss';
import '../styles/demo/Demos.scss';

// URL base para resolver las imágenes sociales de forma absoluta.
// Prioridad: NEXT_PUBLIC_SITE_URL (tu dominio) > dominio de producción de Vercel >
// URL del deployment > localhost.
const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : undefined) ??
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:3000');

export const metadata: Metadata = {
    metadataBase: new URL(siteUrl),
    title: {
        default: 'Admin Pro · Control de Gastos',
        template: '%s · Admin Pro'
    },
    description: 'Controla tus ingresos y gastos: cajas, tipos de gasto, movimientos y reportes.',
    applicationName: 'Admin Pro',
    themeColor: '#6366F1',
    viewport: { width: 'device-width', initialScale: 1 },
    // App privada: evita que buscadores indexen las páginas.
    robots: { index: false, follow: false },
    openGraph: {
        type: 'website',
        title: 'Admin Pro · Control de Gastos',
        description: 'Controla tus ingresos y gastos: cajas, tipos de gasto, movimientos y reportes.',
        siteName: 'Admin Pro'
    },
    twitter: {
        card: 'summary_large_image',
        title: 'Admin Pro · Control de Gastos',
        description: 'Controla tus ingresos y gastos: cajas, tipos de gasto, movimientos y reportes.'
    }
    // Los íconos y las imágenes sociales se detectan por convención de archivo:
    // app/icon.svg, app/favicon.ico, app/opengraph-image.tsx, app/twitter-image.tsx
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="es" suppressHydrationWarning style={{ fontSize: '14px' }}>
            <head>
                <link id="theme-css" href={`/themes/lara-light-indigo/theme.css`} rel="stylesheet"></link>
            </head>
            <body>
                <Providers>{children}</Providers>
            </body>
        </html>
    );
}
