'use client';
import React, { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import { Tag } from 'primereact/tag';
import { Toast } from 'primereact/toast';
import { confirmAction } from '../_components/confirm';
import { updateProfile } from '@/lib/actions/profile';
import type { Profile } from '@/types/database';

export default function PerfilClient({ profile }: { profile: Profile }) {
    const router = useRouter();
    const toast = useRef<Toast>(null);
    const [fullName, setFullName] = useState(profile.full_name ?? '');
    const [saving, setSaving] = useState(false);

    const doSave = async () => {
        setSaving(true);
        const res = await updateProfile({ full_name: fullName });
        setSaving(false);
        if (!res.ok) {
            toast.current?.show({ severity: 'error', summary: 'Error', detail: res.error, life: 4000 });
            return;
        }
        toast.current?.show({ severity: 'success', summary: 'Perfil actualizado', life: 3000 });
        router.refresh();
    };

    const save = () => confirmAction({ message: '¿Guardar los cambios de tu perfil?', acceptLabel: 'Sí, guardar', accept: doSave });

    return (
        <div className="card" style={{ maxWidth: '40rem' }}>
            <Toast ref={toast} />
            <h4>Mi perfil</h4>
            <div className="field">
                <label className="font-medium">Correo</label>
                <InputText value={profile.email ?? ''} disabled className="w-full" />
            </div>
            <div className="field mt-3">
                <label className="font-medium">Rol</label>
                <div>
                    <Tag value={profile.role === 'admin' ? 'Administrador' : 'Usuario'} severity={profile.role === 'admin' ? 'warning' : 'info'} />
                </div>
            </div>
            <div className="field mt-3">
                <label htmlFor="fullName" className="font-medium">
                    Nombre completo
                </label>
                <InputText id="fullName" value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full" />
            </div>
            <Button label="Guardar" icon="pi pi-check" onClick={save} loading={saving} className="mt-2" />
        </div>
    );
}
