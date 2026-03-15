import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { LogIn, User, AlertCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();
    const { signIn } = useAuth();

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);
        
        try {
            const { error } = await signIn(email, password);
            if (error) throw error;
            navigate('/dashboard');
        } catch (err) {
            setError(err.message || 'Failed to sign in');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="glass-panel animate-fade-in login-container" style={{ width: '100%', maxWidth: '440px', padding: '3rem', position: 'relative', overflow: 'hidden' }}>
            {/* Decorative Glow inside panel */}
            <div style={{ position: 'absolute', top: '-50px', right: '-50px', width: '150px', height: '150px', background: 'var(--brand-primary)', borderRadius: '50%', filter: 'blur(80px)', opacity: '0.4', zIndex: -1 }}></div>
            <div style={{ position: 'absolute', bottom: '-50px', left: '-50px', width: '150px', height: '150px', background: 'var(--brand-secondary)', borderRadius: '50%', filter: 'blur(80px)', opacity: '0.3', zIndex: -1 }}></div>

            <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
                <div className="flex-center" style={{ width: '64px', height: '64px', borderRadius: 'var(--radius-xl)', background: 'rgba(59, 130, 246, 0.1)', border: '1px solid var(--border-active)', margin: '0 auto 1.5rem auto' }}>
                    <User size={32} color="var(--brand-primary)" />
                </div>
                <h1 style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>Welcome Back</h1>
                <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Sign in to access your HRMS portal</p>
            </div>

            {error && (
                <div className="flex-center animate-fade-in" style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', color: 'var(--danger)', padding: '0.75rem', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem', gap: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
                    <AlertCircle size={16} />
                    {error}
                </div>
            )}

            <form onSubmit={handleLogin} className="flex-col" style={{ gap: '1.25rem' }}>
                <div>
                    <label className="input-label">Employee ID / Email</label>
                    <input
                        type="email"
                        placeholder="EMP-2026-0001"
                        className="input-field"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                </div>

                <div>
                    <div className="flex-between" style={{ marginBottom: '0.5rem' }}>
                        <label className="input-label" style={{ margin: 0 }}>Password</label>
                        <a href="#" className="text-xs text-gradient">Forgot password?</a>
                    </div>
                    <input
                        type="password"
                        placeholder="••••••••"
                        className="input-field"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                </div>

                <button type="submit" className="btn-primary" style={{ marginTop: '1rem', width: '100%' }} disabled={isLoading}>
                    {isLoading ? (
                        <span style={{ opacity: 0.8 }}>Signing in...</span>
                    ) : (
                        <>
                            Sign In
                            <LogIn size={18} />
                        </>
                    )}
                </button>
                
                <div style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                    Don't have an account? <Link to="/signup" className="text-gradient" style={{ fontWeight: 600 }}>Create one</Link>
                </div>
            </form>
        </div>
    );
}
