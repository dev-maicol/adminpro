'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { InputText } from 'primereact/inputtext';
import { formatNumber } from '@/lib/format';

// Campo de monto en Bs, pensado para celular.
//
// Reemplaza a <InputNumber mode="currency" locale="es-BO"> de PrimeReact, que en
// móviles fallaba con los decimales: en es-BO el separador decimal es "," y el
// de miles ".", pero el teclado numérico del celular suele mostrar ".".
//  - iOS: el "." se descartaba (no se podían escribir centavos).
//  - Android: el texto entra sin pasar por el filtro y al salir del campo el "."
//    se interpretaba como separador de miles: "12.50" se guardaba como 1250.
//
// Aquí se acepta "." o "," indistintamente como decimal (máx. 2 decimales).
// Mientras se edita se muestra "1234,5"; al salir, "1.234,50".

type Props = {
    value: number | null;
    onValueChange: (value: number | null) => void;
    className?: string;
    id?: string;
    placeholder?: string;
    autoFocus?: boolean;
};

const displayFormat = { format: (n: number) => formatNumber(n) };

// Limpia lo escrito/pegado y devuelve el texto a mostrar y su valor numérico.
export function normalizeMoney(raw: string): { text: string; value: number | null } {
    const s = raw.replace(/[^\d.,]/g, '');
    let intPart: string;
    let decPart: string | null = null;

    const hasDot = s.includes('.');
    const hasComma = s.includes(',');
    if (hasDot && hasComma) {
        // Ej. pegado "1.234,50" o "1,234.50": el último separador es el decimal.
        const sep = Math.max(s.lastIndexOf('.'), s.lastIndexOf(','));
        intPart = s.slice(0, sep).replace(/[.,]/g, '');
        decPart = s.slice(sep + 1).replace(/[.,]/g, '');
    } else if (hasDot || hasComma) {
        // Un solo tipo de separador: el primero es el decimal, los demás se ignoran.
        const sep = s.search(/[.,]/);
        intPart = s.slice(0, sep);
        decPart = s.slice(sep + 1).replace(/[.,]/g, '');
    } else {
        intPart = s;
    }

    intPart = intPart.replace(/^0+(?=\d)/, '');
    if (decPart !== null) decPart = decPart.slice(0, 2);

    if (intPart === '' && decPart === null) return { text: '', value: null };

    const text = decPart !== null ? `${intPart || '0'},${decPart}` : intPart;
    const value = Number(`${intPart || '0'}.${decPart || '0'}`);
    return { text, value: Number.isFinite(value) ? value : null };
}

function toEditText(value: number | null): string {
    if (value == null) return '';
    const fixed = value.toFixed(2).replace(/\.?0+$/, '');
    return fixed.replace('.', ',');
}

export default function MoneyInput({ value, onValueChange, className, id, placeholder = '0,00', autoFocus }: Props) {
    const [focused, setFocused] = useState(false);
    const [text, setText] = useState(() => (value == null ? '' : displayFormat.format(value)));
    const lastEmitted = useRef<number | null>(value);
    const inputRef = useRef<HTMLInputElement>(null);
    const pendingCaret = useRef<number | null>(null);

    // Si al limpiar el texto cambió (ej. "." -> "," o un carácter descartado), el
    // navegador mandaría el cursor al final o al inicio: lo devolvemos a su lugar.
    useLayoutEffect(() => {
        const el = inputRef.current;
        if (pendingCaret.current == null || !el || document.activeElement !== el) return;
        const pos = Math.min(pendingCaret.current, el.value.length);
        pendingCaret.current = null;
        el.setSelectionRange(pos, pos);
    });

    // Sincroniza cuando el valor cambia desde fuera (abrir "editar", limpiar el form).
    useEffect(() => {
        if (focused && value === lastEmitted.current) return;
        lastEmitted.current = value;
        setText(value == null ? '' : focused ? toEditText(value) : displayFormat.format(value));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [value]);

    return (
        <div className="p-inputgroup w-full">
            <span className="p-inputgroup-addon">Bs</span>
            <InputText
                ref={inputRef}
                id={id}
                value={text}
                inputMode="decimal"
                autoComplete="off"
                placeholder={placeholder}
                autoFocus={autoFocus}
                className={className}
                onFocus={(e) => {
                    setFocused(true);
                    setText(toEditText(value));
                    const el = e.currentTarget;
                    requestAnimationFrame(() => el.setSelectionRange(el.value.length, el.value.length));
                }}
                onChange={(e) => {
                    const raw = e.target.value;
                    const { text: t, value: v } = normalizeMoney(raw);
                    pendingCaret.current = null;
                    if (t !== raw) {
                        // Posición equivalente del cursor dentro del texto ya limpio.
                        const caret = e.target.selectionStart ?? raw.length;
                        const pos = normalizeMoney(raw.slice(0, caret)).text.length;
                        if (t === text) {
                            // Sin cambio de estado no hay re-render (no corre el layout
                            // effect), pero React restaura el valor y el cursor salta al
                            // final: se corrige en el siguiente frame. No se deja en
                            // pendingCaret para que no se aplique tarde en otra tecla.
                            const el = e.target;
                            requestAnimationFrame(() => {
                                if (document.activeElement === el) el.setSelectionRange(pos, pos);
                            });
                        } else {
                            pendingCaret.current = pos;
                        }
                    }
                    setText(t);
                    if (v !== lastEmitted.current) {
                        lastEmitted.current = v;
                        onValueChange(v);
                    }
                }}
                onBlur={() => {
                    setFocused(false);
                    setText(value == null ? '' : displayFormat.format(value));
                }}
            />
        </div>
    );
}
