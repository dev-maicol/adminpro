import { requireAdmin } from '@/lib/auth';
import { listUsuarios } from '@/lib/actions/usuarios';
import UsuariosClient from './UsuariosClient';

export default async function UsuariosPage() {
    const { userId } = await requireAdmin();
    const usuarios = await listUsuarios();
    return <UsuariosClient usuarios={usuarios} currentUserId={userId} />;
}
