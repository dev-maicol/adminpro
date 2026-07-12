'use client';
import React, { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { InputNumber } from 'primereact/inputnumber';
import { InputTextarea } from 'primereact/inputtextarea';
import { Calendar } from 'primereact/calendar';
import { Toast } from 'primereact/toast';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import { formatMoney, formatDate, toISODate } from '@/lib/format';
import { createIngreso, deleteIngreso } from '@/lib/actions/cajas';

interface CajaInfo {
    id: number;
    nombre: string;
    descripcion: string | null;
}
interface IngresoRow {
    id: number;
    fecha: string;
    monto: number;
    descripcion: string | null;
}
interface GastoRow {
    id: number;
    fecha: string;
    monto: number;
    descripcion: string | null;
    tipo: string;
}

export default function CajaDetalleClient({
    caja,
    saldo,
    ingresos,
    gastos
}: {
    caja: CajaInfo;
    saldo: { total_ingresos: number; total_gastos: number; saldo: number };
    ingresos: IngresoRow[];
    gastos: GastoRow[];
}) {
    const router = useRouter();
    const toast = useRef<Toast>(null);
    const [dialogVisible, setDialogVisible] = useState(false);
    const [saving, setSaving] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [fecha, setFecha] = useState<Date>(new Date());
    const [monto, setMonto] = useState<number | null>(null);
    const [descripcion, setDescripcion] = useState('');

    const openNew = () => {
        setFecha(new Date());
        setMonto(null);
        setDescripcion('');
        setSubmitted(false);
        setDialogVisible(true);
    };

    const save = async () => {
        setSubmitted(true);
        if (monto == null || monto < 0) return;
        setSaving(true);
        const res = await createIngreso({ caja_id: caja.id, fecha: toISODate(fecha), monto, descripcion: descripcion || null });
        setSaving(false);
        if (!res.ok) {
            toast.current?.show({ severity: 'error', summary: 'Error', detail: res.error, life: 4000 });
            return;
        }
        toast.current?.show({ severity: 'success', summary: 'Ingreso registrado', life: 3000 });
        setDialogVisible(false);
        router.refresh();
    };

    const confirmDelete = (row: IngresoRow) => {
        confirmDialog({
            message: `¿Eliminar el ingreso de ${formatMoney(row.monto)}?`,
            header: 'Confirmar',
            icon: 'pi pi-exclamation-triangle',
            acceptLabel: 'Sí, eliminar',
            rejectLabel: 'Cancelar',
            acceptClassName: 'p-button-danger',
            accept: async () => {
                const res = await deleteIngreso(row.id, caja.id);
                if (!res.ok) {
                    toast.current?.show({ severity: 'error', summary: 'Error', detail: res.error, life: 4000 });
                    return;
                }
                toast.current?.show({ severity: 'success', summary: 'Ingreso eliminado', life: 3000 });
                router.refresh();
            }
        });
    };

    return (
        <div>
            <Toast ref={toast} />
            <ConfirmDialog />

            <div className="flex align-items-center gap-2 mb-3">
                <Button icon="pi pi-arrow-left" text rounded onClick={() => router.push('/cajas')} tooltip="Volver a cajas" />
                <h3 className="m-0">{caja.nombre}</h3>
            </div>
            {caja.descripcion && <p className="text-600 mt-0">{caja.descripcion}</p>}

            <div className="grid">
                <div className="col-12 md:col-4">
                    <div className="card mb-0">
                        <span className="block text-500 font-medium mb-2">Ingresos</span>
                        <div className="text-green-600 font-bold text-2xl">{formatMoney(saldo.total_ingresos)}</div>
                    </div>
                </div>
                <div className="col-12 md:col-4">
                    <div className="card mb-0">
                        <span className="block text-500 font-medium mb-2">Gastos</span>
                        <div className="text-red-500 font-bold text-2xl">{formatMoney(saldo.total_gastos)}</div>
                    </div>
                </div>
                <div className="col-12 md:col-4">
                    <div className="card mb-0">
                        <span className="block text-500 font-medium mb-2">Saldo</span>
                        <div className={`font-bold text-2xl ${saldo.saldo < 0 ? 'text-red-500' : 'text-900'}`}>{formatMoney(saldo.saldo)}</div>
                    </div>
                </div>
            </div>

            <div className="card mt-3">
                <DataTable
                    value={ingresos}
                    dataKey="id"
                    paginator
                    rows={5}
                    emptyMessage="Sin ingresos todavía."
                    header={
                        <div className="flex align-items-center justify-content-between">
                            <h5 className="m-0">Ingresos</h5>
                            <Button label="Agregar ingreso" icon="pi pi-plus" onClick={openNew} />
                        </div>
                    }
                >
                    <Column header="Fecha" body={(r: IngresoRow) => formatDate(r.fecha)} sortable sortField="fecha" />
                    <Column header="Monto" body={(r: IngresoRow) => <span className="text-green-600 font-medium">{formatMoney(r.monto)}</span>} sortable sortField="monto" />
                    <Column field="descripcion" header="Descripción" body={(r: IngresoRow) => r.descripcion || '—'} />
                    <Column header="" style={{ width: '5rem' }} body={(r: IngresoRow) => <Button icon="pi pi-trash" rounded text severity="danger" onClick={() => confirmDelete(r)} />} />
                </DataTable>
            </div>

            <div className="card mt-3">
                <h5>Gastos de esta caja</h5>
                <DataTable value={gastos} dataKey="id" paginator rows={5} emptyMessage="Sin gastos en esta caja.">
                    <Column header="Fecha" body={(r: GastoRow) => formatDate(r.fecha)} sortable sortField="fecha" />
                    <Column field="tipo" header="Tipo" sortable />
                    <Column header="Monto" body={(r: GastoRow) => <span className="text-red-500 font-medium">{formatMoney(r.monto)}</span>} sortable sortField="monto" />
                    <Column field="descripcion" header="Descripción" body={(r: GastoRow) => r.descripcion || '—'} />
                </DataTable>
            </div>

            <Dialog visible={dialogVisible} style={{ width: '32rem' }} header="Agregar ingreso" modal onHide={() => setDialogVisible(false)}>
                <div className="field">
                    <label className="font-medium">Fecha</label>
                    <Calendar value={fecha} onChange={(e) => setFecha((e.value as Date) ?? new Date())} dateFormat="dd/mm/yy" showIcon className="w-full" />
                </div>
                <div className="field mt-3">
                    <label className="font-medium">Monto</label>
                    <InputNumber value={monto} onValueChange={(e) => setMonto(e.value ?? null)} mode="currency" currency="USD" locale="es" className={submitted && (monto == null || monto < 0) ? 'p-invalid w-full' : 'w-full'} />
                    {submitted && (monto == null || monto < 0) && <small className="p-error">Ingresa un monto válido.</small>}
                </div>
                <div className="field mt-3">
                    <label className="font-medium">Descripción</label>
                    <InputTextarea value={descripcion} onChange={(e) => setDescripcion(e.target.value)} rows={2} className="w-full" />
                </div>
                <div className="flex justify-content-end gap-2 mt-3">
                    <Button label="Cancelar" text onClick={() => setDialogVisible(false)} />
                    <Button label="Guardar" icon="pi pi-check" onClick={save} loading={saving} />
                </div>
            </Dialog>
        </div>
    );
}
