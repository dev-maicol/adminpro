'use client';
import React, { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { Dropdown } from 'primereact/dropdown';
import { Tag } from 'primereact/tag';
import { InputSwitch } from 'primereact/inputswitch';
import { Message } from 'primereact/message';
import { Toast } from 'primereact/toast';
import { formatDate } from '@/lib/format';
import { confirmAction } from '../_components/confirm';
import { createUsuario, setUsuarioRole, setUsuarioActivo, deleteUsuario } from '@/lib/actions/usuarios';
import { DEFAULT_PASSWORD } from '@/lib/constants';
import type { Profile, Role } from '@/types/database';

const roleOptions = [
    { label: 'Usuario', value: 'user' },
    { label: 'Administrador', value: 'admin' }
];

const emptyForm = { email: '', full_name: '', role: 'user' as Role };

export default function UsuariosClient({ usuarios, currentUserId }: { usuarios: Profile[]; currentUserId: string }) {
    const router = useRouter();
    const toast = useRef<Toast>(null);
    const [dialogVisible, setDialogVisible] = useState(false);
    const [form, setForm] = useState(emptyForm);
    const [saving, setSaving] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    const notify = (res: { ok: boolean; error?: string }, okMsg: string) => {
        if (!res.ok) {
            toast.current?.show({ severity: 'error', summary: 'Error', detail: res.error, life: 4000 });
            return false;
        }
        toast.current?.show({ severity: 'success', summary: okMsg, life: 3000 });
        router.refresh();
        return true;
    };

    const openNew = () => {
        setForm(emptyForm);
        setSubmitted(false);
        setDialogVisible(true);
    };

    const doSave = async () => {
        setSaving(true);
        const res = await createUsuario(form);
        setSaving(false);
        if (notify(res, 'Usuario creado')) setDialogVisible(false);
    };

    const save = () => {
        setSubmitted(true);
        if (!form.email.trim()) return;
        confirmAction({
            message: `Se creará el usuario con la contraseña por defecto "${DEFAULT_PASSWORD}". El usuario deberá cambiarla al ingresar. ¿Continuar?`,
            acceptLabel: 'Sí, crear',
            accept: doSave
        });
    };

    const onChangeRole = (u: Profile, role: Role) => {
        if (role === u.role) return;
        confirmAction({
            message: `¿Cambiar el rol de ${u.email} a "${role === 'admin' ? 'Administrador' : 'Usuario'}"?`,
            acceptLabel: 'Sí, cambiar',
            accept: async () => notify(await setUsuarioRole(u.id, role), 'Rol actualizado'),
            reject: () => router.refresh()
        });
    };

    const onToggleActive = (u: Profile, is_active: boolean) => {
        confirmAction({
            message: is_active ? `¿Activar la cuenta de ${u.email}?` : `¿Desactivar la cuenta de ${u.email}? No podrá ingresar.`,
            acceptLabel: is_active ? 'Sí, activar' : 'Sí, desactivar',
            danger: !is_active,
            accept: async () => notify(await setUsuarioActivo(u.id, is_active), is_active ? 'Usuario activado' : 'Usuario desactivado'),
            reject: () => router.refresh()
        });
    };

    const confirmDelete = (u: Profile) => {
        confirmAction({
            message: `¿Eliminar al usuario ${u.email}? Se borrarán también sus cajas y gastos.`,
            acceptLabel: 'Sí, eliminar',
            danger: true,
            accept: async () => notify(await deleteUsuario(u.id), 'Usuario eliminado')
        });
    };

    const header = (
        <div className="flex flex-wrap gap-2 align-items-center justify-content-between">
            <h4 className="m-0">Usuarios</h4>
            <Button label="Nuevo usuario" icon="pi pi-plus" onClick={openNew} />
        </div>
    );

    return (
        <div className="card">
            <Toast ref={toast} />

            <DataTable value={usuarios} header={header} dataKey="id" paginator rows={10} emptyMessage="No hay usuarios." responsiveLayout="scroll">
                <Column field="email" header="Correo" sortable />
                <Column field="full_name" header="Nombre" body={(u: Profile) => u.full_name || '—'} />
                <Column
                    header="Rol"
                    body={(u: Profile) =>
                        u.id === currentUserId ? (
                            <Tag value="Administrador (tú)" severity="warning" />
                        ) : (
                            <Dropdown value={u.role} options={roleOptions} onChange={(e) => onChangeRole(u, e.value)} className="w-10rem" />
                        )
                    }
                />
                <Column header="Contraseña" body={(u: Profile) => (u.must_change_password ? <Tag value="Cambio pendiente" severity="warning" /> : <Tag value="OK" severity="success" />)} />
                <Column header="Activo" body={(u: Profile) => (u.id === currentUserId ? <Tag value="Activo" severity="success" /> : <InputSwitch checked={u.is_active} onChange={(e) => onToggleActive(u, e.value)} />)} />
                <Column header="Registro" body={(u: Profile) => formatDate(u.created_at)} sortable sortField="created_at" />
                <Column
                    header="Acciones"
                    style={{ width: '7rem' }}
                    body={(u: Profile) => (u.id === currentUserId ? <span className="text-500">—</span> : <Button icon="pi pi-trash" rounded text severity="danger" tooltip="Eliminar" onClick={() => confirmDelete(u)} />)}
                />
            </DataTable>

            <Dialog visible={dialogVisible} style={{ width: '32rem' }} header="Nuevo usuario" modal onHide={() => setDialogVisible(false)}>
                <Message severity="info" className="w-full mb-3" text={`Se asignará la contraseña por defecto "${DEFAULT_PASSWORD}". El usuario deberá cambiarla en su primer ingreso.`} />
                <div className="field">
                    <label className="font-medium">Correo</label>
                    <InputText value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={submitted && !form.email.trim() ? 'p-invalid w-full' : 'w-full'} autoFocus />
                    {submitted && !form.email.trim() && <small className="p-error">El correo es obligatorio.</small>}
                </div>
                <div className="field mt-3">
                    <label className="font-medium">Nombre completo</label>
                    <InputText value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className="w-full" />
                </div>
                <div className="field mt-3">
                    <label className="font-medium">Rol</label>
                    <Dropdown value={form.role} options={roleOptions} onChange={(e) => setForm({ ...form, role: e.value })} className="w-full" />
                </div>
                <div className="flex justify-content-end gap-2 mt-3">
                    <Button label="Cancelar" text onClick={() => setDialogVisible(false)} />
                    <Button label="Crear" icon="pi pi-check" onClick={save} loading={saving} />
                </div>
            </Dialog>
        </div>
    );
}
