'use client';
import React, { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { InputTextarea } from 'primereact/inputtextarea';
import { InputSwitch } from 'primereact/inputswitch';
import { Tag } from 'primereact/tag';
import { Toast } from 'primereact/toast';
import { confirmAction } from '../_components/confirm';
import { createTipoGasto, updateTipoGasto, deleteTipoGasto } from '@/lib/actions/tipos';
import type { TipoGasto } from '@/types/database';

const emptyForm = { nombre: '', descripcion: '', is_active: true };

export default function TiposClient({ rows }: { rows: TipoGasto[] }) {
    const router = useRouter();
    const toast = useRef<Toast>(null);
    const [dialogVisible, setDialogVisible] = useState(false);
    const [editing, setEditing] = useState<TipoGasto | null>(null);
    const [form, setForm] = useState(emptyForm);
    const [saving, setSaving] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    const openNew = () => {
        setEditing(null);
        setForm(emptyForm);
        setSubmitted(false);
        setDialogVisible(true);
    };

    const openEdit = (row: TipoGasto) => {
        setEditing(row);
        setForm({ nombre: row.nombre, descripcion: row.descripcion ?? '', is_active: row.is_active });
        setSubmitted(false);
        setDialogVisible(true);
    };

    const doSave = async () => {
        setSaving(true);
        const payload = { nombre: form.nombre, descripcion: form.descripcion || null, is_active: form.is_active };
        const res = editing ? await updateTipoGasto(editing.id, payload) : await createTipoGasto(payload);
        setSaving(false);
        if (!res.ok) {
            toast.current?.show({ severity: 'error', summary: 'Error', detail: res.error, life: 4000 });
            return;
        }
        toast.current?.show({ severity: 'success', summary: 'Guardado', life: 3000 });
        setDialogVisible(false);
        router.refresh();
    };

    const save = () => {
        setSubmitted(true);
        if (!form.nombre.trim()) return;
        confirmAction({
            message: editing ? '¿Guardar los cambios de este tipo de gasto?' : '¿Crear este tipo de gasto?',
            acceptLabel: 'Sí, guardar',
            accept: doSave
        });
    };

    const confirmDelete = (row: TipoGasto) => {
        confirmAction({
            message: `¿Eliminar el tipo de gasto "${row.nombre}"?`,
            acceptLabel: 'Sí, eliminar',
            danger: true,
            accept: async () => {
                const res = await deleteTipoGasto(row.id);
                if (!res.ok) {
                    toast.current?.show({ severity: 'error', summary: 'No se pudo eliminar', detail: res.error, life: 5000 });
                    return;
                }
                toast.current?.show({ severity: 'success', summary: 'Eliminado', life: 3000 });
                router.refresh();
            }
        });
    };

    const header = (
        <div className="flex flex-wrap gap-2 align-items-center justify-content-between">
            <h4 className="m-0">Tipos de gasto</h4>
            <Button label="Nuevo tipo" icon="pi pi-plus" onClick={openNew} />
        </div>
    );

    return (
        <div className="card">
            <Toast ref={toast} />
            <p className="text-600 mt-0">Catálogo global compartido por todos los usuarios.</p>

            <DataTable value={rows} header={header} dataKey="id" paginator rows={10} emptyMessage="No hay tipos de gasto." responsiveLayout="scroll">
                <Column field="nombre" header="Nombre" sortable />
                <Column field="descripcion" header="Descripción" body={(r: TipoGasto) => r.descripcion || '—'} />
                <Column header="Estado" body={(r: TipoGasto) => <Tag value={r.is_active ? 'Activo' : 'Inactivo'} severity={r.is_active ? 'success' : 'danger'} />} />
                <Column
                    header="Acciones"
                    style={{ width: '9rem' }}
                    body={(r: TipoGasto) => (
                        <div className="flex gap-2">
                            <Button icon="pi pi-pencil" rounded text tooltip="Editar" onClick={() => openEdit(r)} />
                            <Button icon="pi pi-trash" rounded text severity="danger" tooltip="Eliminar" onClick={() => confirmDelete(r)} />
                        </div>
                    )}
                />
            </DataTable>

            <Dialog visible={dialogVisible} style={{ width: '32rem' }} header={editing ? 'Editar tipo de gasto' : 'Nuevo tipo de gasto'} modal onHide={() => setDialogVisible(false)}>
                <div className="field">
                    <label htmlFor="nombre" className="font-medium">
                        Nombre
                    </label>
                    <InputText id="nombre" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} className={submitted && !form.nombre.trim() ? 'p-invalid w-full' : 'w-full'} autoFocus />
                    {submitted && !form.nombre.trim() && <small className="p-error">El nombre es obligatorio.</small>}
                </div>
                <div className="field mt-3">
                    <label htmlFor="descripcion" className="font-medium">
                        Descripción
                    </label>
                    <InputTextarea id="descripcion" value={form.descripcion} onChange={(e) => setForm({ ...form, descripcion: e.target.value })} rows={3} className="w-full" />
                </div>
                <div className="field mt-3 flex align-items-center gap-2">
                    <InputSwitch checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.value })} />
                    <label className="font-medium">Activo</label>
                </div>
                <div className="flex justify-content-end gap-2 mt-3">
                    <Button label="Cancelar" text onClick={() => setDialogVisible(false)} />
                    <Button label="Guardar" icon="pi pi-check" onClick={save} loading={saving} />
                </div>
            </Dialog>
        </div>
    );
}
