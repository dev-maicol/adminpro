import React from 'react';
import AppMenuitem from './AppMenuitem';
import { MenuProvider } from './context/menucontext';
import { useUser } from './context/usercontext';
import { AppMenuItem } from '@/types';

const AppMenu = () => {
    const { profile } = useUser();
    const isAdmin = profile?.role === 'admin';

    const model: AppMenuItem[] = [
        {
            label: 'Principal',
            items: [{ label: 'Dashboard', icon: 'pi pi-fw pi-home', to: '/' }]
        },
        {
            label: 'Finanzas',
            items: [
                { label: 'Cajas', icon: 'pi pi-fw pi-wallet', to: '/cajas' },
                { label: 'Gastos', icon: 'pi pi-fw pi-shopping-cart', to: '/gastos' },
                { label: 'Reportes', icon: 'pi pi-fw pi-file-pdf', to: '/reportes' }
            ]
        },
        ...(isAdmin
            ? [
                  {
                      label: 'Administración',
                      items: [
                          { label: 'Tipos de gasto', icon: 'pi pi-fw pi-tags', to: '/tipos-gasto' },
                          { label: 'Usuarios', icon: 'pi pi-fw pi-users', to: '/usuarios' }
                      ]
                  }
              ]
            : [])
    ];

    return (
        <MenuProvider>
            <ul className="layout-menu">
                {model.map((item, i) => {
                    return !item?.seperator ? <AppMenuitem item={item} root={true} index={i} key={item.label} /> : <li className="menu-separator"></li>;
                })}
            </ul>
        </MenuProvider>
    );
};

export default AppMenu;
