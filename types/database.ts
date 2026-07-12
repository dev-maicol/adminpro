// Tipos del dominio (filas de la base de datos de Supabase).

export type Role = 'user' | 'admin';

export interface Profile {
    id: string;
    email: string | null;
    full_name: string | null;
    role: Role;
    is_active: boolean;
    must_change_password: boolean;
    created_at: string;
}

export interface TipoGasto {
    id: number;
    nombre: string;
    descripcion: string | null;
    is_active: boolean;
    created_at: string;
}

export interface Caja {
    id: number;
    user_id: string;
    nombre: string;
    descripcion: string | null;
    created_at: string;
}

export interface Ingreso {
    id: number;
    user_id: string;
    caja_id: number;
    fecha: string;
    monto: number;
    descripcion: string | null;
    created_at: string;
}

export interface Gasto {
    id: number;
    user_id: string;
    caja_id: number;
    tipo_gasto_id: number;
    fecha: string;
    monto: number;
    descripcion: string | null;
    comentario: string | null;
    created_at: string;
}

// Vista caja_saldos
export interface CajaSaldo {
    caja_id: number;
    user_id: string;
    nombre: string;
    total_ingresos: number;
    total_gastos: number;
    saldo: number;
}

// Gasto con datos relacionados (join en listados).
export interface GastoConRelaciones extends Gasto {
    cajas: { nombre: string } | null;
    tipos_gasto: { nombre: string } | null;
}

// Ingreso con datos relacionados.
export interface IngresoConRelaciones extends Ingreso {
    cajas: { nombre: string } | null;
}
