'use client';
import { useContext } from 'react';
import { PrimeReactContext } from 'primereact/api';
import { Button } from 'primereact/button';
import { LayoutContext } from './context/layoutcontext';
import { LayoutConfig } from '@/types';

// Botón para alternar entre tema claro y oscuro (lara-light/dark-indigo).
export default function ThemeToggle({ className }: { className?: string }) {
    const { layoutConfig, setLayoutConfig } = useContext(LayoutContext);
    const { changeTheme } = useContext(PrimeReactContext);
    const isDark = layoutConfig.colorScheme === 'dark';

    const toggle = () => {
        const newTheme = isDark ? 'lara-light-indigo' : 'lara-dark-indigo';
        const newScheme = isDark ? 'light' : 'dark';
        changeTheme?.(layoutConfig.theme, newTheme, 'theme-css', () => {
            setLayoutConfig((prev: LayoutConfig) => ({ ...prev, theme: newTheme, colorScheme: newScheme }));
        });
    };

    return <Button type="button" icon={isDark ? 'pi pi-sun' : 'pi pi-moon'} rounded text aria-label="Cambiar tema" onClick={toggle} className={className} tooltip={isDark ? 'Tema claro' : 'Tema oscuro'} tooltipOptions={{ position: 'left' }} />;
}
