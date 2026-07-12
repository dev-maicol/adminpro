'use client';
import { confirmDialog } from 'primereact/confirmdialog';

// Helper para mostrar un diálogo de confirmación antes de una acción.
// Usa el <ConfirmDialog /> global montado en el layout.
export function confirmAction(opts: { message: string; header?: string; accept: () => void; reject?: () => void; acceptLabel?: string; danger?: boolean }) {
    confirmDialog({
        message: opts.message,
        header: opts.header ?? 'Confirmar',
        icon: 'pi pi-exclamation-triangle',
        acceptLabel: opts.acceptLabel ?? 'Sí, continuar',
        rejectLabel: 'Cancelar',
        acceptClassName: opts.danger ? 'p-button-danger' : '',
        accept: opts.accept,
        onHide: (reason) => {
            // Si se cierra sin aceptar (cancelar, Escape, clic fuera), ejecuta reject.
            if (reason !== 'accept') opts.reject?.();
        }
    });
}
