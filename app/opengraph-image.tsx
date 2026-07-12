import { ImageResponse } from 'next/server';

// Imagen para compartir en redes sociales (Open Graph). 1200x630.
export const runtime = 'edge';
export const alt = 'Admin Pro · Control de Gastos';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function Image() {
    return new ImageResponse(
        (
            <div
                style={{
                    width: '100%',
                    height: '100%',
                    position: 'relative',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: 'linear-gradient(135deg, #6366F1 0%, #4F46E5 100%)',
                    fontFamily: 'sans-serif'
                }}
            >
                {/* Ícono billetera (badge blanco) */}
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: 160,
                        height: 160,
                        borderRadius: 44,
                        background: '#ffffff',
                        marginBottom: 44
                    }}
                >
                    <div style={{ position: 'relative', display: 'flex', width: 96, height: 60, borderRadius: 16, background: '#4F46E5' }}>
                        <div style={{ position: 'absolute', right: 14, top: 22, width: 16, height: 16, borderRadius: 8, background: '#ffffff' }} />
                    </div>
                </div>

                <div style={{ display: 'flex', fontSize: 100, fontWeight: 700, color: '#ffffff', letterSpacing: -2 }}>Admin Pro</div>
                <div style={{ display: 'flex', fontSize: 42, color: 'rgba(255,255,255,0.88)', marginTop: 10 }}>Control de Gastos</div>

                <div style={{ position: 'absolute', bottom: 46, display: 'flex', fontSize: 30, color: 'rgba(255,255,255,0.82)' }}>© Maicol Condori</div>
            </div>
        ),
        { ...size }
    );
}
