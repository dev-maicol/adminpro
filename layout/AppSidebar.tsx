'use client';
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
            {/* Cabecera con botón de cerrar, solo visible en móvil */}
            <div className="flex justify-content-between align-items-center mb-3 lg:hidden">
                <span className="font-semibold text-600">Menú</span>
                <Button icon="pi pi-times" rounded text aria-label="Cerrar menú" onClick={closeMobile} />
            </div>
            <AppMenu />
        </>
    );
};

export default AppSidebar;
