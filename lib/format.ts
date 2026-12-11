// Utilidades de formato (moneda y fecha).

// IMPORTANTE: no usar Intl/toLocaleString para lo que se renderiza en pantalla.
// Los datos de idioma varían entre Node y cada navegador (ej. un celular sin
// datos de es-BO muestra "BOB 0,00" en vez de "Bs 0,00") y eso rompe la
// hidratación de React ("Text content does not match server-rendered HTML").
// Por eso el formato se arma a mano y es idéntico en servidor y cliente.

// Moneda: bolivianos (Bs). Cambiar aquí si se necesita otra moneda.
export const CURRENCY = 'BOB';
export const CURRENCY_SYMBOL = 'Bs';
const GROUP_SEP = '.';
const DECIMAL_SEP = ',';

// 1234567.891 -> "1.234.567,89" (formato boliviano).
export function formatNumber(value: number | null | undefined, decimals = 2): string {
    const n = Number(value);
    if (!Number.isFinite(n)) return formatNumber(0, decimals);
    const [int, dec] = Math.abs(n).toFixed(decimals).split('.');
    const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, GROUP_SEP);
    const sign = n < 0 && Number(Math.abs(n).toFixed(decimals)) !== 0 ? '-' : '';
    return sign + grouped + (dec ? DECIMAL_SEP + dec : '');
}

// 1234.5 -> "Bs 1.234,50"; -5 -> "-Bs 5,00" (igual que Intl es-BO).
export function formatMoney(value: number | null | undefined): string {
    const s = formatNumber(value ?? 0);
    return s.startsWith('-') ? `-${CURRENCY_SYMBOL} ${s.slice(1)}` : `${CURRENCY_SYMBOL} ${s}`;
}

// 'YYYY-MM-DD' o Date -> "dd/mm/aaaa".
export function formatDate(value: string | Date | null | undefined): string {
    if (!value) return '';
    const d = typeof value === 'string' ? new Date(value + (value.length === 10 ? 'T00:00:00' : '')) : value;
    if (isNaN(d.getTime())) return '';
    const day = String(d.getDate()).padStart(2, '0');
    const m = String(d.getMonth() + 1).padStart(2, '0');
    return `${day}/${m}/${d.getFullYear()}`;
}

// Convierte un Date a 'YYYY-MM-DD' (para columnas date de Postgres).
export function toISODate(d: Date): string {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
}
