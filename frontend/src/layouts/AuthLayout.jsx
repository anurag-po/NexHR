import { Outlet } from 'react-router-dom';

export default function AuthLayout() {
    return (
        <div className="auth-layout flex-center" style={{ minHeight: '100vh', padding: '2rem', position: 'relative' }}>
            {/* Background ambient lighting */}
            <div style={{ position: 'absolute', top: '10%', left: '20%', width: '400px', height: '400px', background: 'var(--brand-primary)', filter: 'blur(150px)', opacity: '0.15', borderRadius: '50%', zIndex: 0, pointerEvents: 'none' }} />
            <div style={{ position: 'absolute', bottom: '10%', right: '20%', width: '400px', height: '400px', background: 'var(--brand-secondary)', filter: 'blur(150px)', opacity: '0.15', borderRadius: '50%', zIndex: 0, pointerEvents: 'none' }} />

            <div style={{ zIndex: 1, position: 'relative', width: '100%', display: 'flex', justifyContent: 'center' }}>
                <Outlet />
            </div>
        </div>
    );
}
