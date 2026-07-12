'use client';
import React, { useMemo, useState } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Dropdown } from 'primereact/dropdown';
import { Calendar } from 'primereact/calendar';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { formatMoney, formatDate, toISODate } from '@/lib/format';

export interface Option {
    label: string;
    value: number;
}
export interface ReporteRow {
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

export default function ReportesClient({ rows, cajaOptions, tipoOptions, usuario }: { rows: ReporteRow[]; cajaOptions: Option[]; tipoOptions: Option[]; usuario: string }) {
    const [fCaja, setFCaja] = useState<number | null>(null);
    const [fTipo, setFTipo] = useState<number | null>(null);
    const [fRango, setFRango] = useState<(Date | null)[] | null>(null);

    const filtered = useMemo(() => {
        const [desde, hasta] = fRango ?? [null, null];
        return rows.filter((r) => {
            if (fCaja && r.caja_id !== fCaja) return false;
            if (fTipo && r.tipo_gasto_id !== fTipo) return false;
            if (desde && r.fecha < toISODate(desde)) return false;
            if (hasta && r.fecha > toISODate(hasta)) return false;
            return true;
        });
    }, [rows, fCaja, fTipo, fRango]);

    const total = useMemo(() => filtered.reduce((s, r) => s + r.monto, 0), [filtered]);

    const clearFilters = () => {
        setFCaja(null);
        setFTipo(null);
        setFRango(null);
    };

    const filtrosTexto = () => {
        const partes: string[] = [];
        partes.push(`Caja: ${fCaja ? cajaOptions.find((c) => c.value === fCaja)?.label : 'Todas'}`);
        partes.push(`Tipo: ${fTipo ? tipoOptions.find((t) => t.value === fTipo)?.label : 'Todos'}`);
        const [desde, hasta] = fRango ?? [null, null];
        if (desde || hasta) {
            partes.push(`Fechas: ${desde ? formatDate(toISODate(desde)) : '…'} a ${hasta ? formatDate(toISODate(hasta)) : '…'}`);
        } else {
            partes.push('Fechas: Todas');
        }
        return partes;
    };

    const descargarPDF = () => {
        const doc = new jsPDF();
        const marginX = 14;

        doc.setFontSize(16);
        doc.text('Reporte de gastos', marginX, 18);

        doc.setFontSize(10);
        doc.setTextColor(90);
        const generado = new Date().toLocaleString('es-BO');
        doc.text(`Usuario: ${usuario}`, marginX, 26);
        doc.text(`Generado: ${generado}`, marginX, 31);
        filtrosTexto().forEach((t, i) => doc.text(t, marginX, 38 + i * 5));

        autoTable(doc, {
            startY: 38 + filtrosTexto().length * 5 + 4,
            head: [['Fecha', 'Caja', 'Tipo', 'Descripción', 'Monto']],
            body: filtered.map((r) => [formatDate(r.fecha), r.caja, r.tipo, r.descripcion ?? '', formatMoney(r.monto)]),
            foot: [['', '', '', 'Total', formatMoney(total)]],
            styles: { fontSize: 9, cellPadding: 2 },
            headStyles: { fillColor: [99, 102, 241] },
            footStyles: { fillColor: [238, 242, 255], textColor: 20, fontStyle: 'bold' },
            columnStyles: { 4: { halign: 'right' } },
            margin: { left: marginX, right: marginX }
        });

        doc.save(`reporte-gastos-${toISODate(new Date())}.pdf`);
    };

    const header = (
        <div className="flex flex-column gap-3">
            <div className="flex flex-wrap gap-2 align-items-center justify-content-between">
                <h4 className="m-0">Reporte de gastos</h4>
                <Button label="Descargar PDF" icon="pi pi-file-pdf" onClick={descargarPDF} disabled={filtered.length === 0} severity="danger" />
            </div>
            <div className="flex flex-wrap gap-2 align-items-center">
                <Dropdown value={fCaja} options={cajaOptions} onChange={(e) => setFCaja(e.value)} placeholder="Todas las cajas" showClear className="w-12rem" />
                <Dropdown value={fTipo} options={tipoOptions} onChange={(e) => setFTipo(e.value)} placeholder="Todos los tipos" showClear className="w-12rem" />
                <Calendar value={fRango as any} onChange={(e) => setFRango(e.value as any)} selectionMode="range" readOnlyInput dateFormat="dd/mm/yy" placeholder="Rango de fechas" showIcon className="w-16rem" />
                <Button label="Limpiar" icon="pi pi-filter-slash" text onClick={clearFilters} />
            </div>
        </div>
    );

    const footer = (
        <div className="flex justify-content-between align-items-center">
            <span className="text-600">{filtered.length} gasto(s)</span>
            <span className="font-bold">
                Total:&nbsp;<span className="text-red-500">{formatMoney(total)}</span>
            </span>
        </div>
    );

    return (
        <div className="card">
            <p className="text-600 mt-0">Filtra los gastos y descarga el reporte en PDF.</p>
            <DataTable value={filtered} header={header} footer={footer} dataKey="id" paginator rows={10} rowsPerPageOptions={[10, 25, 50]} emptyMessage="No hay gastos que coincidan con los filtros." responsiveLayout="scroll">
                <Column header="Fecha" body={(r: ReporteRow) => formatDate(r.fecha)} sortable sortField="fecha" />
                <Column field="caja" header="Caja" sortable />
                <Column field="tipo" header="Tipo" sortable />
                <Column field="descripcion" header="Descripción" body={(r: ReporteRow) => r.descripcion || '—'} />
                <Column header="Monto" body={(r: ReporteRow) => <span className="text-red-500 font-medium">{formatMoney(r.monto)}</span>} sortable sortField="monto" />
            </DataTable>
        </div>
    );
}
