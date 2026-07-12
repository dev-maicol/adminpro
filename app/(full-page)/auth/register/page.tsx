'use client';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import React, { useContext, useState } from 'react';
import { Button } from 'primereact/button';
import { Password } from 'primereact/password';
import { InputText } from 'primereact/inputtext';
import { Message } from 'primereact/message';
import { classNames } from 'primereact/utils';
import { LayoutContext } from '../../../../layout/context/layoutcontext';
import { createClient } from '@/lib/supabase/client';

const RegisterPage = () => {
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [info, setInfo] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const { layoutConfig } = useContext(LayoutContext);
    const router = useRouter();

    const containerClassName = classNames('surface-ground flex align-items-center justify-content-center min-h-screen min-w-screen overflow-hidden', { 'p-input-filled': layoutConfig.inputStyle === 'filled' });

    const onRegister = async () => {
        setError(null);
        setInfo(null);
        if (password.length < 6) {
            setError('La contraseña debe tener al menos 6 caracteres.');
            return;
        }
        setLoading(true);
        const supabase = createClient();
        const { data, error } = await supabase.auth.signUp({
            email: email.trim(),
            password,
            options: { data: { full_name: fullName.trim() } }
        });
        setLoading(false);
        if (error) {
            setError(error.message);
            return;
        }
        // Si hay sesión inmediata (confirmación de email desactivada) -> al dashboard.
        if (data.session) {
            router.push('/');
            router.refresh();
        } else {
            setInfo('Cuenta creada. Revisa tu correo para confirmar el registro y luego inicia sesión.');
        }
    };

    return (
        <div className={containerClassName}>
            <div className="flex flex-column align-items-center justify-content-center">
                <div
                    style={{
                        borderRadius: '56px',
                        padding: '0.3rem',
                        background: 'linear-gradient(180deg, var(--primary-color) 10%, rgba(33, 150, 243, 0) 30%)'
                    }}
                >
                    <div className="w-full surface-card py-8 px-5 sm:px-8" style={{ borderRadius: '53px' }}>
                        <div className="text-center mb-5">
                            <div className="text-900 text-3xl font-medium mb-3">Crear cuenta</div>
                            <span className="text-600 font-medium">Regístrate para controlar tus gastos</span>
                        </div>

                        <div>
                            {error && <Message severity="error" text={error} className="w-full mb-4" />}
                            {info && <Message severity="success" text={info} className="w-full mb-4" />}

                            <label htmlFor="fullName" className="block text-900 text-xl font-medium mb-2">
                                Nombre completo
                            </label>
                            <InputText id="fullName" type="text" placeholder="Tu nombre" className="w-full md:w-30rem mb-4" style={{ padding: '1rem' }} value={fullName} onChange={(e) => setFullName(e.target.value)} />

                            <label htmlFor="email" className="block text-900 text-xl font-medium mb-2">
                                Correo
                            </label>
                            <InputText id="email" type="email" placeholder="correo@ejemplo.com" className="w-full md:w-30rem mb-4" style={{ padding: '1rem' }} value={email} onChange={(e) => setEmail(e.target.value)} />

                            <label htmlFor="password" className="block text-900 font-medium text-xl mb-2">
                                Contraseña
                            </label>
                            <Password inputId="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Mínimo 6 caracteres" toggleMask className="w-full mb-5" inputClassName="w-full p-3 md:w-30rem" />

                            <Button label="Registrarme" className="w-full p-3 text-xl" onClick={onRegister} loading={loading} />

                            <div className="text-center mt-5">
                                <span className="text-600">¿Ya tienes cuenta? </span>
                                <Link href="/auth/login" className="font-medium no-underline" style={{ color: 'var(--primary-color)' }}>
                                    Inicia sesión
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RegisterPage;
