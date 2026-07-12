'use client';
import { useRouter } from 'next/navigation';
import React, { useContext, useEffect, useState } from 'react';
import { Button } from 'primereact/button';
import { Password } from 'primereact/password';
import { Message } from 'primereact/message';
import { classNames } from 'primereact/utils';
import { LayoutContext } from '../../../../layout/context/layoutcontext';
import ThemeToggle from '../../../../layout/ThemeToggle';
import { createClient } from '@/lib/supabase/client';
import { changeOwnPassword } from '@/lib/actions/password';

const CambiarPasswordPage = () => {
    const [password, setPassword] = useState('');
    const [confirm, setConfirm] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const { layoutConfig } = useContext(LayoutContext);
    const router = useRouter();

    // Si no hay sesión, fuera.
    useEffect(() => {
        const check = async () => {
            const supabase = createClient();
            const {
                data: { user }
            } = await supabase.auth.getUser();
            if (!user) router.replace('/auth/login');
        };
        check();
    }, [router]);

    const containerClassName = classNames('surface-ground flex align-items-center justify-content-center min-h-screen min-w-screen overflow-hidden', { 'p-input-filled': layoutConfig.inputStyle === 'filled' });

    const onSubmit = async () => {
        setError(null);
        if (password.length < 6) {
            setError('La contraseña debe tener al menos 6 caracteres.');
            return;
        }
        if (password !== confirm) {
            setError('Las contraseñas no coinciden.');
            return;
        }
        setLoading(true);
        const res = await changeOwnPassword({ password });
        setLoading(false);
        if (!res.ok) {
            setError(res.error);
            return;
        }
        router.replace('/');
        router.refresh();
    };

    return (
        <div className={containerClassName}>
            <div className="fixed" style={{ top: '1.5rem', right: '1.5rem' }}>
                <ThemeToggle />
            </div>
            <div className="flex flex-column align-items-center justify-content-center">
                <div style={{ borderRadius: '56px', padding: '0.3rem', background: 'linear-gradient(180deg, var(--primary-color) 10%, rgba(33, 150, 243, 0) 30%)' }}>
                    <div className="w-full surface-card py-8 px-5 sm:px-8" style={{ borderRadius: '53px' }}>
                        <div className="text-center mb-5">
                            <div className="text-900 text-3xl font-medium mb-3">Actualiza tu contraseña</div>
                            <span className="text-600 font-medium">Por seguridad, define una contraseña nueva para continuar.</span>
                        </div>

                        {error && <Message severity="error" text={error} className="w-full mb-4" />}

                        <label htmlFor="pass" className="block text-900 font-medium text-xl mb-2">
                            Nueva contraseña
                        </label>
                        <Password inputId="pass" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Mínimo 6 caracteres" toggleMask className="w-full md:w-30rem mb-4" inputClassName="w-full p-3" />

                        <label htmlFor="pass2" className="block text-900 font-medium text-xl mb-2">
                            Repite la contraseña
                        </label>
                        <Password inputId="pass2" value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Repite la contraseña" toggleMask feedback={false} className="w-full md:w-30rem mb-5" inputClassName="w-full p-3" onKeyDown={(e) => e.key === 'Enter' && onSubmit()} />

                        <Button label="Guardar y continuar" className="w-full p-3 text-xl" onClick={onSubmit} loading={loading} />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CambiarPasswordPage;
