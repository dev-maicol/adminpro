// Utilidades de formato (moneda y fecha).

// Moneda: bolivianos (Bs). Cambiar aquí si se necesita otra moneda.
export const CURRENCY = 'BOB';
export const CURRENCY_LOCALE = 'es-BO';
const LOCALE = 'es';

export function formatMoney(value: number | null | undefined): string {
    const n = typeof value === 'number' ? value : 0;
    return new Intl.NumberFormat(CURRENCY_LOCALE, { style: 'currency', currency: CURRENCY }).format(n);
}

export function formatDate(value: string | Date | null | undefined): string {
    if (!value) return '';
    const d = typeof value === 'string' ? new Date(value + (value.length === 10 ? 'T00:00:00' : '')) : value;
    return new Intl.DateTimeFormat(LOCALE, { day: '2-digit', month: '2-digit', year: 'numeric' }).format(d);
}

// Convierte un Date a 'YYYY-MM-DD' (para columnas date de Postgres).
export function toISODate(d: Date): string {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
}
