'use client';
import Link from 'next/link';
import { useContext } from 'react';
import { Button } from 'primereact/button';
import AppMenu from './AppMenu';
import { LayoutContext } from './context/layoutcontext';
import { LayoutState } from '@/types';

const AppSidebar = () => {
    const { setLayoutState } = useContext(LayoutContext);

    // Cierra el menú móvil (overlay) y restaura el scroll del body.
    const closeMobile = () => {
        setLayoutState((prev: LayoutState) => ({ ...prev, staticMenuMobileActive: false, overlayMenuActive: false }));
        if (typeof document !== 'undefined') document.body.classList.remove('blocked-scroll');
    };

    return (
        <>
            {/* Marca del sistema + botón de cerrar (cerrar solo visible en móvil) */}
            <div className="flex align-items-center justify-content-between mb-4">
                <Link href="/" className="flex align-items-center gap-2 no-underline">
                    <i className="pi pi-wallet text-2xl" style={{ color: 'var(--primary-color)' }} />
                    <span className="text-900 font-bold text-xl">Admin Pro</span>
                </Link>
                <Button icon="pi pi-times" rounded text aria-label="Cerrar menú" onClick={closeMobile} className="lg:hidden" />
            </div>
            <AppMenu />
        </>
    );
};

export default AppSidebar;
