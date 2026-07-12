'use client';
import React, { useEffect, useState } from 'react';
import { Chart } from 'primereact/chart';
import { formatMoney } from '@/lib/format';

export interface DashboardData {
    userName: string;
    kpis: { totalIngresos: number; totalGastos: number; saldoGlobal: number; numCajas: number };
    saldoPorCaja: { nombre: string; saldo: number }[];
    gastoPorTipo: { labels: string[]; values: number[] };
    gastoPorMes: { labels: string[]; values: number[] };
}

const PALETTE = ['#6366F1', '#22C55E', '#F59E0B', '#EF4444', '#06B6D4', '#8B5CF6', '#EC4899', '#10B981', '#F97316', '#3B82F6'];

function KpiCard({ title, value, icon, color }: { title: string; value: string; icon: string; color: string }) {
    return (
        <div className="col-12 md:col-6 lg:col-3">
            <div className="card mb-0">
                <div className="flex justify-content-between align-items-start">
                    <div>
                        <span className="block text-500 font-medium mb-3">{title}</span>
                        <div className="text-900 font-bold text-xl">{value}</div>
                    </div>
                    <div className="flex align-items-center justify-content-center border-round" style={{ width: '2.5rem', height: '2.5rem', backgroundColor: `${color}22` }}>
                        <i className={`pi ${icon} text-xl`} style={{ color }} />
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function DashboardClient({ data }: { data: DashboardData }) {
    const [textColor, setTextColor] = useState('#495057');
    const [gridColor, setGridColor] = useState('#ebedef');

    useEffect(() => {
        const style = getComputedStyle(document.documentElement);
        setTextColor(style.getPropertyValue('--text-color') || '#495057');
        setGridColor(style.getPropertyValue('--surface-border') || '#ebedef');
    }, []);

    const doughnutData = {
        labels: data.gastoPorTipo.labels,
        datasets: [{ data: data.gastoPorTipo.values, backgroundColor: PALETTE, hoverBackgroundColor: PALETTE }]
    };
    const doughnutOptions = {
        plugins: { legend: { position: 'bottom', labels: { color: textColor } } },
        cutout: '60%'
    };

    const barData = {
        labels: data.saldoPorCaja.map((c) => c.nombre),
        datasets: [{ label: 'Saldo', data: data.saldoPorCaja.map((c) => c.saldo), backgroundColor: '#6366F1', borderRadius: 6 }]
    };
    const barOptions = {
        plugins: { legend: { display: false } },
        scales: {
            x: { ticks: { color: textColor }, grid: { color: gridColor } },
            y: { ticks: { color: textColor }, grid: { color: gridColor } }
        }
    };

    const lineData = {
        labels: data.gastoPorMes.labels,
        datasets: [
            {
                label: 'Gasto mensual',
                data: data.gastoPorMes.values,
                fill: true,
                borderColor: '#EF4444',
                backgroundColor: 'rgba(239,68,68,0.1)',
                tension: 0.4
            }
        ]
    };
    const lineOptions = {
        plugins: { legend: { labels: { color: textColor } } },
        scales: {
            x: { ticks: { color: textColor }, grid: { color: gridColor } },
            y: { ticks: { color: textColor }, grid: { color: gridColor } }
        }
    };

    const hayDatos = data.kpis.numCajas > 0 || data.gastoPorTipo.values.length > 0;

    return (
        <div className="grid">
            <div className="col-12">
                <h3 className="mb-1">Hola{data.userName ? `, ${data.userName}` : ''} 👋</h3>
                <p className="text-600 mt-0">Resumen de tus finanzas.</p>
            </div>

            <KpiCard title="Ingresos totales" value={formatMoney(data.kpis.totalIngresos)} icon="pi-arrow-up" color="#22C55E" />
            <KpiCard title="Gastos totales" value={formatMoney(data.kpis.totalGastos)} icon="pi-arrow-down" color="#EF4444" />
            <KpiCard title="Saldo global" value={formatMoney(data.kpis.saldoGlobal)} icon="pi-wallet" color="#6366F1" />
            <KpiCard title="Cajas" value={String(data.kpis.numCajas)} icon="pi-database" color="#F59E0B" />

            {!hayDatos && (
                <div className="col-12">
                    <div className="card text-center text-600">Todavía no hay datos. Crea una caja, registra ingresos y añade gastos para ver tus reportes aquí.</div>
                </div>
            )}

            {hayDatos && (
                <>
                    <div className="col-12 lg:col-6">
                        <div className="card">
                            <h5>Gasto por categoría</h5>
                            {data.gastoPorTipo.values.length ? <Chart type="doughnut" data={doughnutData} options={doughnutOptions} style={{ maxHeight: '20rem' }} /> : <p className="text-600">Sin gastos registrados.</p>}
                        </div>
                    </div>
                    <div className="col-12 lg:col-6">
                        <div className="card">
                            <h5>Saldo por caja</h5>
                            {data.saldoPorCaja.length ? <Chart type="bar" data={barData} options={barOptions} style={{ maxHeight: '20rem' }} /> : <p className="text-600">Sin cajas.</p>}
                        </div>
                    </div>
                    <div className="col-12">
                        <div className="card">
                            <h5>Gasto por mes (últimos 12 meses)</h5>
                            <Chart type="line" data={lineData} options={lineOptions} style={{ maxHeight: '22rem' }} />
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
