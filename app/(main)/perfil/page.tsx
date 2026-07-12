import { requireUser } from '@/lib/auth';
import PerfilClient from './PerfilClient';

export default async function PerfilPage() {
    const { profile } = await requireUser();
    return <PerfilClient profile={profile} />;
}
