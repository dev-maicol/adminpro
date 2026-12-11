'use client';
import React, { useMemo, useState } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Dropdown } from 'primereact/dropdown';
import { Calendar } from 'primereact/calendar';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { formatMoney, formatDate, formatNumber, toISODate } from '@/lib/format';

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

    const filtrosValores = () => {
        const caja = fCaja ? cajaOptions.find((c) => c.value === fCaja)?.label ?? 'Todas' : 'Todas';
        const tipo = fTipo ? tipoOptions.find((t) => t.value === fTipo)?.label ?? 'Todos' : 'Todos';
        const [desde, hasta] = fRango ?? [null, null];
        const fechas = desde || hasta ? `${desde ? formatDate(toISODate(desde)) : '…'} a ${hasta ? formatDate(toISODate(hasta)) : '…'}` : 'Todas';
        return { caja, tipo, fechas };
    };

    const descargarPDF = () => {
        const doc = new jsPDF();
        const marginX = 14;
        const pageWidth = doc.internal.pageSize.getWidth();

        // Logo "Admin Pro" (billetera vectorial, igual que el ícono de la app) arriba a la izquierda
        doc.setFillColor(99, 102, 241);
        doc.roundedRect(marginX, 9, 8, 8, 2, 2, 'F');
        doc.setFillColor(255, 255, 255);
        doc.roundedRect(marginX + 1.5, 11.6, 5, 2.9, 0.6, 0.6, 'F');
        doc.setFillColor(99, 102, 241);
        doc.circle(marginX + 5.5, 13, 0.6, 'F');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(12);
        doc.setTextColor(33, 37, 41);
        doc.text('Admin Pro', marginX + 10.5, 14.8);

        // Título centrado
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(15);
        doc.text('Reporte de gastos', pageWidth / 2, 14.8, { align: 'center' });

        // Metadatos en una tabla compacta de 2 filas con bordes punteados (3 pares por fila)
        const ahora = new Date();
        const generado = `${formatDate(ahora)} ${String(ahora.getHours()).padStart(2, '0')}:${String(ahora.getMinutes()).padStart(2, '0')}`;
        const f = filtrosValores();
        const labelStyle = { fontStyle: 'bold' as const, fillColor: [245, 246, 250] as [number, number, number], textColor: 60, cellWidth: 20 as const };
        doc.setLineDashPattern([0.7, 0.5], 0); // bordes punteados para la tabla de metadatos
        autoTable(doc, {
            startY: 22,
            theme: 'grid',
            styles: { fontSize: 8.5, cellPadding: 1.6, lineColor: [180, 184, 195], lineWidth: 0.15, textColor: 70 },
            columnStyles: {
                0: labelStyle,
                1: { cellWidth: 'auto' },
                2: labelStyle,
                3: { cellWidth: 'auto' },
                4: labelStyle,
                5: { cellWidth: 'auto' }
            },
            body: [
                ['Usuario', usuario, 'Caja', f.caja, 'Tipo', f.tipo],
                ['Generado', generado, 'Fechas', f.fechas, '', '']
            ],
            margin: { left: marginX, right: marginX }
        });
        doc.setLineDashPattern([], 0); // restaurar líneas sólidas

        const metaFinalY = (doc as any).lastAutoTable.finalY;

        // Tabla principal de gastos
        autoTable(doc, {
            startY: metaFinalY + 4,
            head: [['Fecha', 'Caja', 'Tipo', 'Descripción', 'Monto']],
            body: filtered.map((r) => [formatDate(r.fecha), r.caja, r.tipo, r.descripcion ?? '', formatMoney(r.monto)]),
            foot: [['', '', '', 'Total', formatMoney(total)]],
            styles: { fontSize: 9, cellPadding: 2 },
            headStyles: { fillColor: [99, 102, 241] },
            footStyles: { fillColor: [238, 242, 255], textColor: 20, fontStyle: 'bold' },
            columnStyles: { 4: { halign: 'right' } },
            margin: { left: marginX, right: marginX, bottom: 16 }
        });

        // Subtotales por tipo de gasto (con cantidad, % y barra proporcional)
        const agg = new Map<string, { monto: number; count: number }>();
        filtered.forEach((r) => {
            const cur = agg.get(r.tipo) ?? { monto: 0, count: 0 };
            cur.monto += r.monto;
            cur.count += 1;
            agg.set(r.tipo, cur);
        });
        const subtotales = Array.from(agg.entries())
            .map(([tipo, v]) => ({ tipo, monto: v.monto, count: v.count }))
            .sort((a, b) => b.monto - a.monto);
        const maxMonto = subtotales.length ? subtotales[0].monto : 0;
        const pct = (m: number) => (total > 0 ? `${formatNumber((m / total) * 100, 1)}%` : '—');

        autoTable(doc, {
            startY: (doc as any).lastAutoTable.finalY + 8,
            head: [[{ content: 'Subtotales por tipo de gasto', colSpan: 5, styles: { halign: 'left' as const } }], ['Tipo', 'Cant.', 'Monto', '%', '']],
            body: subtotales.map((s) => [s.tipo, String(s.count), formatMoney(s.monto), pct(s.monto), '']),
            foot: [['Total', String(filtered.length), formatMoney(total), '100%', '']],
            styles: { fontSize: 9, cellPadding: 2 },
            headStyles: { fillColor: [99, 102, 241], textColor: 255 },
            footStyles: { fillColor: [238, 242, 255], textColor: 20, fontStyle: 'bold' },
            columnStyles: {
                0: { cellWidth: 'auto' },
                1: { cellWidth: 18, halign: 'center' },
                2: { cellWidth: 34, halign: 'right' },
                3: { cellWidth: 18, halign: 'right' },
                4: { cellWidth: 55 }
            },
            margin: { left: marginX, right: marginX, bottom: 16 },
            // Dibuja la barra proporcional en la última columna de cada fila de datos.
            didDrawCell: (data: any) => {
                if (data.section !== 'body' || data.column.index !== 4) return;
                const item = subtotales[data.row.index];
                if (!item || maxMonto <= 0) return;
                const padding = 2;
                const barMaxW = data.cell.width - padding * 2;
                const barW = Math.max(0.6, barMaxW * (item.monto / maxMonto));
                const barH = 2.6;
                const x = data.cell.x + padding;
                const y = data.cell.y + (data.cell.height - barH) / 2;
                doc.setFillColor(99, 102, 241);
                doc.roundedRect(x, y, barW, barH, 0.6, 0.6, 'F');
            }
        });

        // Numeración de páginas
        const pageCount = doc.getNumberOfPages();
        const pageHeight = doc.internal.pageSize.getHeight();
        for (let i = 1; i <= pageCount; i++) {
            doc.setPage(i);
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(8);
            doc.setTextColor(150);
            doc.text(`Página ${i} de ${pageCount}`, pageWidth - marginX, pageHeight - 8, { align: 'right' });
        }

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
