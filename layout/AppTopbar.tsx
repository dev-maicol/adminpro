/* eslint-disable @next/next/no-img-element */

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { PrimeReactContext } from 'primereact/api';
import { classNames } from 'primereact/utils';
import React, { forwardRef, useContext, useImperativeHandle, useRef } from 'react';
import { AppTopbarRef, LayoutConfig } from '@/types';
import { LayoutContext } from './context/layoutcontext';
import { useUser } from './context/usercontext';
import { createClient } from '@/lib/supabase/client';
import { confirmAction } from '@/app/(main)/_components/confirm';

const AppTopbar = forwardRef<AppTopbarRef>((props, ref) => {
    const { layoutConfig, setLayoutConfig, layoutState, onMenuToggle, showProfileSidebar } = useContext(LayoutContext);
    const { changeTheme } = useContext(PrimeReactContext);
    const { profile } = useUser();
    const router = useRouter();
    const menubuttonRef = useRef(null);
    const topbarmenuRef = useRef(null);
    const topbarmenubuttonRef = useRef(null);

    useImperativeHandle(ref, () => ({
        menubutton: menubuttonRef.current,
        topbarmenu: topbarmenuRef.current,
        topbarmenubutton: topbarmenubuttonRef.current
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

    return (
        <div className="layout-topbar">
            <Link href="/" className="layout-topbar-logo">
                <i className="pi pi-wallet text-3xl" style={{ color: 'var(--primary-color)' }} />
                <span>Admin Pro</span>
            </Link>

            <button ref={menubuttonRef} type="button" className="p-link layout-menu-button layout-topbar-button" onClick={onMenuToggle}>
                <i className="pi pi-bars" />
            </button>

            <button ref={topbarmenubuttonRef} type="button" className="p-link layout-topbar-menu-button layout-topbar-button" onClick={showProfileSidebar}>
                <i className="pi pi-ellipsis-v" />
            </button>

            <div ref={topbarmenuRef} className={classNames('layout-topbar-menu', { 'layout-topbar-menu-mobile-active': layoutState.profileSidebarVisible })}>
                <button type="button" className="p-link layout-topbar-button" onClick={toggleTheme} title={isDark ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}>
                    <i className={isDark ? 'pi pi-sun' : 'pi pi-moon'}></i>
                    <span>{isDark ? 'Tema claro' : 'Tema oscuro'}</span>
                </button>
                <Link href="/perfil">
                    <button type="button" className="p-link layout-topbar-button">
                        <i className="pi pi-user"></i>
                        <span>{profile?.full_name || profile?.email || 'Perfil'}</span>
                    </button>
                </Link>
                <button type="button" className="p-link layout-topbar-button" onClick={onLogout}>
                    <i className="pi pi-sign-out"></i>
                    <span>Salir</span>
                </button>
            </div>
        </div>
    );
});

AppTopbar.displayName = 'AppTopbar';

export default AppTopbar;
