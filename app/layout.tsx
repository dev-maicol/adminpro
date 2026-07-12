import type { Metadata } from 'next';
import { Providers } from './providers';
import 'primereact/resources/primereact.css';
import 'primeflex/primeflex.css';
import 'primeicons/primeicons.css';
import '../styles/layout/layout.scss';
import '../styles/demo/Demos.scss';

export const metadata: Metadata = {
    // Descomenta y pon tu dominio de Vercel para que las URLs de Open Graph sean absolutas.
    // metadataBase: new URL('https://adminpro.vercel.app'),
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
    }
    // Los íconos se detectan automáticamente por convención de archivo:
    // app/icon.svg (pestaña) y app/favicon.ico (legacy). Para iOS añade app/apple-icon.png (180x180).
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
