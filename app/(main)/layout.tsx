import Layout from '../../layout/layout';
import { UserProvider } from '../../layout/context/usercontext';
import { requireUser } from '@/lib/auth';

interface AppLayoutProps {
    children: React.ReactNode;
}

export default async function AppLayout({ children }: AppLayoutProps) {
    const { profile } = await requireUser();

    return (
        <UserProvider profile={profile}>
            <Layout>{children}</Layout>
        </UserProvider>
    );
}
