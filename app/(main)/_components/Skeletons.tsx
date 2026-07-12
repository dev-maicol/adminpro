'use client';
import React from 'react';
import { Skeleton } from 'primereact/skeleton';

// Skeletons con la forma de cada página, mostrados por los loading.tsx mientras
// el server component correspondiente obtiene sus datos.

function TableRows({ rows, cols }: { rows: number; cols: number }) {
    return (
        <>
            <div className="flex gap-3 py-3 border-bottom-1 surface-border">
                {Array.from({ length: cols }).map((_, i) => (
                    <Skeleton key={i} height="1.25rem" className="flex-1" />
                ))}
            </div>
            {Array.from({ length: rows }).map((_, r) => (
                <div key={r} className="flex gap-3 py-3 border-bottom-1 surface-border align-items-center">
                    {Array.from({ length: cols }).map((_, c) => (
                        <Skeleton key={c} height="1.5rem" className="flex-1" />
                    ))}
                </div>
            ))}
        </>
    );
}

export function TableSkeleton({ rows = 6, cols = 5, filters = false }: { rows?: number; cols?: number; filters?: boolean }) {
    return (
        <div className="card">
            <div className="flex justify-content-between align-items-center mb-4">
                <Skeleton width="12rem" height="2rem" />
                <Skeleton width="9rem" height="2.75rem" borderRadius="6px" />
            </div>
            {filters && (
                <div className="flex flex-wrap gap-2 mb-4">
                    <Skeleton width="12rem" height="2.75rem" borderRadius="6px" />
                    <Skeleton width="12rem" height="2.75rem" borderRadius="6px" />
                    <Skeleton width="12rem" height="2.75rem" borderRadius="6px" />
                    <Skeleton width="16rem" height="2.75rem" borderRadius="6px" />
                </div>
            )}
            <TableRows rows={rows} cols={cols} />
        </div>
    );
}

function KpiCards({ n }: { n: number }) {
    return (
        <>
            {Array.from({ length: n }).map((_, i) => (
                <div key={i} className="col-12 md:col-6 lg:col-3">
                    <div className="card mb-0">
                        <div className="flex justify-content-between align-items-start">
                            <div className="flex-1">
                                <Skeleton width="6rem" height="1rem" className="mb-3" />
                                <Skeleton width="8rem" height="1.5rem" />
                            </div>
                            <Skeleton shape="circle" size="2.5rem" />
                        </div>
                    </div>
                </div>
            ))}
        </>
    );
}

export function DashboardSkeleton() {
    return (
        <div className="grid">
            <div className="col-12">
                <Skeleton width="16rem" height="2rem" className="mb-2" />
                <Skeleton width="10rem" height="1rem" />
            </div>
            <KpiCards n={4} />
            <div className="col-12 lg:col-6">
                <div className="card">
                    <Skeleton width="10rem" height="1.5rem" className="mb-4" />
                    <Skeleton height="18rem" borderRadius="12px" />
                </div>
            </div>
            <div className="col-12 lg:col-6">
                <div className="card">
                    <Skeleton width="10rem" height="1.5rem" className="mb-4" />
                    <Skeleton height="18rem" borderRadius="12px" />
                </div>
            </div>
            <div className="col-12">
                <div className="card">
                    <Skeleton width="14rem" height="1.5rem" className="mb-4" />
                    <Skeleton height="18rem" borderRadius="12px" />
                </div>
            </div>
        </div>
    );
}

export function DetailSkeleton() {
    return (
        <div>
            <div className="flex align-items-center gap-2 mb-3">
                <Skeleton shape="circle" size="2.5rem" />
                <Skeleton width="14rem" height="2rem" />
            </div>
            <div className="grid">
                <KpiCards n={3} />
            </div>
            <div className="card mt-3">
                <Skeleton width="10rem" height="1.5rem" className="mb-4" />
                <TableRows rows={4} cols={4} />
            </div>
        </div>
    );
}

export function FormSkeleton() {
    return (
        <div className="card" style={{ maxWidth: '40rem' }}>
            <Skeleton width="10rem" height="2rem" className="mb-4" />
            {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="mb-4">
                    <Skeleton width="8rem" height="1rem" className="mb-2" />
                    <Skeleton height="2.75rem" borderRadius="6px" />
                </div>
            ))}
            <Skeleton width="8rem" height="2.75rem" borderRadius="6px" />
        </div>
    );
}
