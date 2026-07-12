/* eslint-disable @next/next/no-img-element */

import { useRouter } from 'next/navigation';
import { PrimeReactContext } from 'primereact/api';
import { Menu } from 'primereact/menu';
import { MenuItem } from 'primereact/menuitem';
import React, { forwardRef, useContext, useImperativeHandle, useRef } from 'react';
import { AppTopbarRef, LayoutConfig } from '@/types';
import { LayoutContext } from './context/layoutcontext';
import { useUser } from './context/usercontext';
import { createClient } from '@/lib/supabase/client';
import { confirmAction } from '@/app/(main)/_components/confirm';

const AppTopbar = forwardRef<AppTopbarRef>((props, ref) => {
    const { layoutConfig, setLayoutConfig, onMenuToggle } = useContext(LayoutContext);
    const { changeTheme } = useContext(PrimeReactContext);
    const { profile } = useUser();
    const router = useRouter();
    const menubuttonRef = useRef(null);
    const userMenuRef = useRef<Menu>(null);

    useImperativeHandle(ref, () => ({
        menubutton: menubuttonRef.current,
        topbarmenu: null,
        topbarmenubutton: null
    }));

    const isDark = layoutConfig.colorScheme === 'dark';

    const toggleTheme = () => {
        const newTheme = isDark ? 'lara-light-indigo' : 'lara-dark-indigo';
        const newScheme = isDark ? 'light' : 'dark';
        changeTheme?.(layoutConfig.theme, newTheme, 'theme-css', () => {
            setLayoutConfig((prev: LayoutConfig) => ({ ...prev, theme: newTheme, colorScheme: newScheme }));
        });
    };

    const onLogout = () => {
        confirmAction({
            message: '¿Seguro que quieres cerrar sesión?',
            header: 'Cerrar sesión',
            acceptLabel: 'Sí, salir',
            accept: async () => {
                const supabase = createClient();
                await supabase.auth.signOut();
                router.push('/auth/login');
                router.refresh();
            }
        });
    };

    const displayName = profile?.full_name || profile?.email || 'Usuario';

    const userMenuItems: MenuItem[] = [
        { template: () => <div className="px-3 py-2 text-600 text-sm white-space-nowrap overflow-hidden text-overflow-ellipsis">{displayName}</div> },
        { separator: true },
        { label: isDark ? 'Tema claro' : 'Tema oscuro', icon: isDark ? 'pi pi-sun' : 'pi pi-moon', command: toggleTheme },
        { label: 'Mi perfil', icon: 'pi pi-user', command: () => router.push('/perfil') },
        { separator: true },
        { label: 'Cerrar sesión', icon: 'pi pi-sign-out', command: onLogout }
    ];

    return (
        <div className="layout-topbar">
            <button ref={menubuttonRef} type="button" className="p-link layout-menu-button layout-topbar-button" onClick={onMenuToggle}>
                <i className="pi pi-bars" />
            </button>

            <div className="ml-auto flex align-items-center" style={{ order: 2 }}>
                <Menu model={userMenuItems} popup ref={userMenuRef} id="user-menu" />
                <button
                    type="button"
                    className="p-link flex align-items-center gap-2 px-2 sm:px-3 py-2 border-round hover:surface-100"
                    aria-controls="user-menu"
                    aria-haspopup
                    onClick={(e) => userMenuRef.current?.toggle(e)}
                >
                    <span className="flex align-items-center justify-content-center bg-primary border-circle" style={{ width: '2.25rem', height: '2.25rem', flexShrink: 0 }}>
                        <i className="pi pi-user" />
                    </span>
                    <span className="text-900 font-medium white-space-nowrap overflow-hidden text-overflow-ellipsis" style={{ maxWidth: 'clamp(2.5rem, 24vw, 16rem)' }}>
                        {displayName}
                    </span>
                    <i className="pi pi-angle-down text-600" />
                </button>
            </div>
        </div>
    );
});

AppTopbar.displayName = 'AppTopbar';

export default AppTopbar;
