'use client';
import React, { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { InputTextarea } from 'primereact/inputtextarea';
import { Toast } from 'primereact/toast';
import { formatMoney } from '@/lib/format';
import { confirmAction } from '../_components/confirm';
import { createCaja, updateCaja, deleteCaja } from '@/lib/actions/cajas';

export interface CajaRow {
    id: number;
    nombre: string;
    descripcion: string | null;
    total_ingresos: number;
    total_gastos: number;
    saldo: number;
}

const emptyForm = { nombre: '', descripcion: '' };

export default function CajasClient({ rows }: { rows: CajaRow[] }) {
    const router = useRouter();
    const toast = useRef<Toast>(null);
    const [dialogVisible, setDialogVisible] = useState(false);
    const [editing, setEditing] = useState<CajaRow | null>(null);
    const [form, setForm] = useState(emptyForm);
    const [saving, setSaving] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    const openNew = () => {
        setEditing(null);
        setForm(emptyForm);
        setSubmitted(false);
        setDialogVisible(true);
    };

    const openEdit = (row: CajaRow) => {
        setEditing(row);
        setForm({ nombre: row.nombre, descripcion: row.descripcion ?? '' });
        setSubmitted(false);
        setDialogVisible(true);
    };

    const doSave = async () => {
        setSaving(true);
        const payload = { nombre: form.nombre, descripcion: form.descripcion || null };
        const res = editing ? await updateCaja(editing.id, payload) : await createCaja(payload);
        setSaving(false);
        if (!res.ok) {
            toast.current?.show({ severity: 'error', summary: 'Error', detail: res.error, life: 4000 });
            return;
        }
        toast.current?.show({ severity: 'success', summary: 'Guardado', detail: editing ? 'Caja actualizada' : 'Caja creada', life: 3000 });
        setDialogVisible(false);
        router.refresh();
    };

    const save = () => {
        setSubmitted(true);
        if (!form.nombre.trim()) return;
        confirmAction({
            message: editing ? '¿Guardar los cambios de esta caja?' : '¿Crear esta caja?',
            acceptLabel: 'Sí, guardar',
            accept: doSave
        });
    };

    const confirmDelete = (row: CajaRow) => {
        confirmAction({
            message: `¿Eliminar la caja "${row.nombre}"?`,
            acceptLabel: 'Sí, eliminar',
            danger: true,
            accept: async () => {
                const res = await deleteCaja(row.id);
                if (!res.ok) {
                    toast.current?.show({ severity: 'error', summary: 'No se pudo eliminar', detail: res.error, life: 5000 });
                    return;
                }
                toast.current?.show({ severity: 'success', summary: 'Eliminada', detail: 'Caja eliminada', life: 3000 });
                router.refresh();
            }
        });
    };

    const money = (v: number) => formatMoney(v);

    const header = (
        <div className="flex flex-wrap gap-2 align-items-center justify-content-between">
            <h4 className="m-0">Cajas</h4>
            <Button label="Nueva caja" icon="pi pi-plus" onClick={openNew} />
        </div>
    );

    return (
        <div className="card">
            <Toast ref={toast} />

            <DataTable value={rows} header={header} dataKey="id" paginator rows={10} emptyMessage="Aún no tienes cajas. Crea la primera." responsiveLayout="scroll">
                <Column field="nombre" header="Nombre" sortable />
                <Column field="descripcion" header="Descripción" body={(r: CajaRow) => r.descripcion || '—'} />
                <Column header="Ingresos" body={(r: CajaRow) => <span className="text-green-600 font-medium">{money(r.total_ingresos)}</span>} sortable sortField="total_ingresos" />
                <Column header="Gastos" body={(r: CajaRow) => <span className="text-red-500 font-medium">{money(r.total_gastos)}</span>} sortable sortField="total_gastos" />
                <Column header="Saldo" body={(r: CajaRow) => <span className={r.saldo < 0 ? 'text-red-500 font-bold' : 'font-bold'}>{money(r.saldo)}</span>} sortable sortField="saldo" />
                <Column
                    header="Acciones"
                    style={{ width: '12rem' }}
                    body={(r: CajaRow) => (
                        <div className="flex gap-2">
                            <Button icon="pi pi-eye" rounded text tooltip="Ver detalle" onClick={() => router.push(`/cajas/${r.id}`)} />
                            <Button icon="pi pi-pencil" rounded text tooltip="Editar" onClick={() => openEdit(r)} />
                            <Button icon="pi pi-trash" rounded text severity="danger" tooltip="Eliminar" onClick={() => confirmDelete(r)} />
                        </div>
                    )}
                />
            </DataTable>

            <Dialog visible={dialogVisible} style={{ width: '32rem' }} header={editing ? 'Editar caja' : 'Nueva caja'} modal onHide={() => setDialogVisible(false)}>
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
                <div className="flex justify-content-end gap-2 mt-3">
                    <Button label="Cancelar" text onClick={() => setDialogVisible(false)} />
                    <Button label="Guardar" icon="pi pi-check" onClick={save} loading={saving} />
                </div>
            </Dialog>
        </div>
    );
}
