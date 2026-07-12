import { Metadata } from 'next';
import Layout from '../../layout/layout';
import { UserProvider } from '../../layout/context/usercontext';
import { requireUser } from '@/lib/auth';

interface AppLayoutProps {
    children: React.ReactNode;
}

export const metadata: Metadata = {
    title: 'Admin Pro · Control de Gastos',
    description: 'Sistema para controlar ingresos y gastos personales.',
    robots: { index: false, follow: false },
    viewport: { initialScale: 1, width: 'device-width' },
    icons: {
        icon: '/favicon.ico'
    }
};

export default async function AppLayout({ children }: AppLayoutProps) {
    const { profile } = await requireUser();

    return (
        <UserProvider profile={profile}>
            <Layout>{children}</Layout>
        </UserProvider>
    );
}
