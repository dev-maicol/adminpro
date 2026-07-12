'use client';
import { LayoutProvider } from '../layout/context/layoutcontext';
import { PrimeReactProvider } from 'primereact/api';

// Providers de cliente (PrimeReact + layout de Sakai). Se separan del layout raíz
// para que éste pueda ser un Server Component y exportar `metadata`.
export function Providers({ children }: { children: React.ReactNode }) {
    return (
        <PrimeReactProvider>
            <LayoutProvider>{children}</LayoutProvider>
        </PrimeReactProvider>
    );
}
