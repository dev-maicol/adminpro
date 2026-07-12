'use client';
import React, { useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { Dropdown } from 'primereact/dropdown';
import { InputText } from 'primereact/inputtext';
import { InputNumber } from 'primereact/inputnumber';
import { InputTextarea } from 'primereact/inputtextarea';
import { Calendar } from 'primereact/calendar';
import { Toast } from 'primereact/toast';
import { formatMoney, formatDate, toISODate } from '@/lib/format';
import { confirmAction } from '../_components/confirm';
import { createGasto, updateGasto, deleteGasto } from '@/lib/actions/gastos';

export interface Option {
    label: string;
    value: number;
}
export interface GastoRow {
    id: number;
    caja_id: number;
    tipo_gasto_id: number;
    fecha: string;
    monto: number;
    descripcion: string | null;
    comentario: string | null;
    caja: string;
    tipo: string;
}

interface Form {
    caja_id: number | null;
    tipo_gasto_id: number | null;
    fecha: Date;
    monto: number | null;
    descripcion: string;
    comentario: string;
}

const emptyForm = (): Form => ({ caja_id: null, tipo_gasto_id: null, fecha: new Date(), monto: null, descripcion: '', comentario: '' });

export default function GastosClient({ rows, cajaOptions, tipoOptions }: { rows: GastoRow[]; cajaOptions: Option[]; tipoOptions: Option[] }) {
    const router = useRouter();
    const toast = useRef<Toast>(null);

    // Filtros
    const [search, setSearch] = useState('');
    const [fCaja, setFCaja] = useState<number | null>(null);
    const [fTipo, setFTipo] = useState<number | null>(null);
    const [fRango, setFRango] = useState<(Date | null)[] | null>(null);

    // Diálogo
    const [dialogVisible, setDialogVisible] = useState(false);
    const [editing, setEditing] = useState<GastoRow | null>(null);
    const [form, setForm] = useState<Form>(emptyForm());
    const [saving, setSaving] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    const filtered = useMemo(() => {
        const [desde, hasta] = fRango ?? [null, null];
        const s = search.trim().toLowerCase();
        return rows.filter((r) => {
            if (fCaja && r.caja_id !== fCaja) return false;
            if (fTipo && r.tipo_gasto_id !== fTipo) return false;
            if (desde && r.fecha < toISODate(desde)) return false;
            if (hasta && r.fecha > toISODate(hasta)) return false;
            if (s && !(`${r.caja} ${r.tipo} ${r.descripcion ?? ''} ${r.comentario ?? ''}`.toLowerCase().includes(s))) return false;
            return true;
        });
    }, [rows, search, fCaja, fTipo, fRango]);

    const total = useMemo(() => filtered.reduce((sum, r) => sum + r.monto, 0), [filtered]);

    const clearFilters = () => {
        setSearch('');
        setFCaja(null);
        setFTipo(null);
        setFRango(null);
    };

    const openNew = () => {
        setEditing(null);
        setForm(emptyForm());
        setSubmitted(false);
        setDialogVisible(true);
    };

    const openEdit = (row: GastoRow) => {
        setEditing(row);
        setForm({
            caja_id: row.caja_id,
            tipo_gasto_id: row.tipo_gasto_id,
            fecha: new Date(row.fecha + 'T00:00:00'),
            monto: row.monto,
            descripcion: row.descripcion ?? '',
            comentario: row.comentario ?? ''
        });
        setSubmitted(false);
        setDialogVisible(true);
    };

    const doSave = async () => {
        setSaving(true);
        const payload = {
            caja_id: form.caja_id,
            tipo_gasto_id: form.tipo_gasto_id,
            fecha: toISODate(form.fecha),
            monto: form.monto,
            descripcion: form.descripcion || null,
            comentario: form.comentario || null
        };
        const res = editing ? await updateGasto(editing.id, payload) : await createGasto(payload);
        setSaving(false);
        if (!res.ok) {
            toast.current?.show({ severity: 'error', summary: 'Error', detail: res.error, life: 4000 });
            return;
        }
        toast.current?.show({ severity: 'success', summary: 'Guardado', detail: editing ? 'Gasto actualizado' : 'Gasto registrado', life: 3000 });
        setDialogVisible(false);
        router.refresh();
    };

    const save = () => {
        setSubmitted(true);
        if (!form.caja_id || !form.tipo_gasto_id || form.monto == null || form.monto < 0) return;
        confirmAction({
            message: editing ? '¿Guardar los cambios de este gasto?' : '¿Registrar este gasto?',
            acceptLabel: 'Sí, guardar',
            accept: doSave
        });
    };

    const confirmDelete = (row: GastoRow) => {
        confirmAction({
            message: `¿Eliminar el gasto de ${formatMoney(row.monto)} (${row.tipo})?`,
            acceptLabel: 'Sí, eliminar',
            danger: true,
            accept: async () => {
                const res = await deleteGasto(row.id);
                if (!res.ok) {
                    toast.current?.show({ severity: 'error', summary: 'Error', detail: res.error, life: 4000 });
                    return;
                }
                toast.current?.show({ severity: 'success', summary: 'Eliminado', life: 3000 });
                router.refresh();
            }
        });
    };

    const noCajas = cajaOptions.length === 0;

    const header = (
        <div className="flex flex-column gap-3">
            <div className="flex flex-wrap gap-2 align-items-center justify-content-between">
                <h4 className="m-0">Gastos</h4>
                <Button label="Nuevo gasto" icon="pi pi-plus" onClick={openNew} disabled={noCajas} tooltip={noCajas ? 'Primero crea una caja' : undefined} />
            </div>
            <div className="flex flex-wrap gap-2 align-items-center">
                <span className="p-input-icon-left">
                    <i className="pi pi-search" />
                    <InputText value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar..." />
                </span>
                <Dropdown value={fCaja} options={cajaOptions} onChange={(e) => setFCaja(e.value)} placeholder="Todas las cajas" showClear className="w-12rem" />
                <Dropdown value={fTipo} options={tipoOptions} onChange={(e) => setFTipo(e.value)} placeholder="Todos los tipos" showClear className="w-12rem" />
                <Calendar value={fRango as any} onChange={(e) => setFRango(e.value as any)} selectionMode="range" readOnlyInput dateFormat="dd/mm/yy" placeholder="Rango de fechas" showIcon className="w-16rem" />
                <Button label="Limpiar" icon="pi pi-filter-slash" text onClick={clearFilters} />
            </div>
        </div>
    );

    const footer = (
        <div className="flex justify-content-end font-bold">
            Total filtrado:&nbsp;<span className="text-red-500">{formatMoney(total)}</span>
        </div>
    );

    return (
        <div className="card">
            <Toast ref={toast} />

            <DataTable value={filtered} header={header} footer={footer} dataKey="id" paginator rows={10} rowsPerPageOptions={[10, 25, 50]} emptyMessage="No hay gastos que coincidan." responsiveLayout="scroll">
                <Column header="Fecha" body={(r: GastoRow) => formatDate(r.fecha)} sortable sortField="fecha" />
                <Column field="caja" header="Caja" sortable />
                <Column field="tipo" header="Tipo" sortable />
                <Column header="Monto" body={(r: GastoRow) => <span className="text-red-500 font-medium">{formatMoney(r.monto)}</span>} sortable sortField="monto" />
                <Column field="descripcion" header="Descripción" body={(r: GastoRow) => r.descripcion || '—'} />
                <Column
                    header="Acciones"
                    style={{ width: '9rem' }}
                    body={(r: GastoRow) => (
                        <div className="flex gap-2">
                            <Button icon="pi pi-pencil" rounded text tooltip="Editar" onClick={() => openEdit(r)} />
                            <Button icon="pi pi-trash" rounded text severity="danger" tooltip="Eliminar" onClick={() => confirmDelete(r)} />
                        </div>
                    )}
                />
            </DataTable>

            <Dialog visible={dialogVisible} style={{ width: '34rem' }} header={editing ? 'Editar gasto' : 'Nuevo gasto'} modal onHide={() => setDialogVisible(false)}>
                <div className="formgrid grid">
                    <div className="field col-12 md:col-6">
                        <label className="font-medium">Caja</label>
                        <Dropdown value={form.caja_id} options={cajaOptions} onChange={(e) => setForm({ ...form, caja_id: e.value })} placeholder="Selecciona" className={submitted && !form.caja_id ? 'p-invalid w-full' : 'w-full'} />
                        {submitted && !form.caja_id && <small className="p-error">Obligatorio.</small>}
                    </div>
                    <div className="field col-12 md:col-6">
                        <label className="font-medium">Tipo de gasto</label>
                        <Dropdown value={form.tipo_gasto_id} options={tipoOptions} onChange={(e) => setForm({ ...form, tipo_gasto_id: e.value })} placeholder="Selecciona" className={submitted && !form.tipo_gasto_id ? 'p-invalid w-full' : 'w-full'} />
                        {submitted && !form.tipo_gasto_id && <small className="p-error">Obligatorio.</small>}
                    </div>
                    <div className="field col-12 md:col-6">
                        <label className="font-medium">Fecha</label>
                        <Calendar value={form.fecha} onChange={(e) => setForm({ ...form, fecha: (e.value as Date) ?? new Date() })} dateFormat="dd/mm/yy" showIcon className="w-full" />
                    </div>
                    <div className="field col-12 md:col-6">
                        <label className="font-medium">Monto</label>
                        <InputNumber value={form.monto} onValueChange={(e) => setForm({ ...form, monto: e.value ?? null })} mode="currency" currency="BOB" locale="es-BO" className={submitted && (form.monto == null || form.monto < 0) ? 'p-invalid w-full' : 'w-full'} />
                        {submitted && (form.monto == null || form.monto < 0) && <small className="p-error">Monto válido requerido.</small>}
                    </div>
                    <div className="field col-12">
                        <label className="font-medium">Descripción</label>
                        <InputText value={form.descripcion} onChange={(e) => setForm({ ...form, descripcion: e.target.value })} className="w-full" />
                    </div>
                    <div className="field col-12">
                        <label className="font-medium">Comentario</label>
                        <InputTextarea value={form.comentario} onChange={(e) => setForm({ ...form, comentario: e.target.value })} rows={2} className="w-full" />
                    </div>
                </div>
                <div className="flex justify-content-end gap-2 mt-2">
                    <Button label="Cancelar" text onClick={() => setDialogVisible(false)} />
                    <Button label="Guardar" icon="pi pi-check" onClick={save} loading={saving} />
                </div>
            </Dialog>
        </div>
    );
}
