import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { UserPlus, User, AlertCircle, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function Signup() {
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('Employee');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSignup = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        try {
            // 1. Sign up user in Auth
            const { data: authData, error: authError } = await supabase.auth.signUp({
                email,
                password,
            });

            if (authError) throw authError;

            if (!authData.user) {
                throw new Error('Failed to create account. Please try again.');
            }

            // 2. Generate a random employee ID
            const empId = `EMP-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

            // 3. Create employee record
            // Note: This requires the "Users can insert their own employee record" RLS policy to be active
            const { error: dbError } = await supabase
                .from('employees')
                .insert([{
                    id: authData.user.id,
                    emp_id: empId,
                    first_name: firstName,
                    last_name: lastName,
                    email: email,
                    role: role,
                    department: role === 'HR Admin' ? 'Human Resources' : 'General',
                    status: 'Active'
                }]);

            if (dbError) throw dbError;

            // Successfully registered and logged in
            navigate('/dashboard');
        } catch (err) {
            console.error('Signup error:', err);
            setError(err.message || 'Failed to create account. Make sure you have run the database fixes SQL.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="glass-panel animate-fade-in login-container" style={{ width: '100%', maxWidth: '480px', padding: '3rem', position: 'relative', overflow: 'hidden' }}>
            {/* Decorative Glow inside panel */}
            <div style={{ position: 'absolute', top: '-50px', right: '-50px', width: '150px', height: '150px', background: 'var(--brand-primary)', borderRadius: '50%', filter: 'blur(80px)', opacity: '0.4', zIndex: -1 }}></div>
            <div style={{ position: 'absolute', bottom: '-50px', left: '-50px', width: '150px', height: '150px', background: 'var(--brand-secondary)', borderRadius: '50%', filter: 'blur(80px)', opacity: '0.3', zIndex: -1 }}></div>

            <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
                <div className="flex-center" style={{ width: '64px', height: '64px', borderRadius: 'var(--radius-xl)', background: 'rgba(59, 130, 246, 0.1)', border: '1px solid var(--border-active)', margin: '0 auto 1.5rem auto' }}>
                    <UserPlus size={32} color="var(--brand-primary)" />
                </div>
                <h1 style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>Create Account</h1>
                <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Join the NexHR Workspace</p>
            </div>

            {error && (
                <div className="flex-center animate-fade-in" style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', color: 'var(--danger)', padding: '0.75rem', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem', gap: '0.5rem', fontSize: '0.875rem', fontWeight: 500, textAlign: 'left', alignItems: 'flex-start' }}>
                    <AlertCircle size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
                    <span>{error}</span>
                </div>
            )}

            <form onSubmit={handleSignup} className="flex-col" style={{ gap: '1.25rem' }}>
                <div className="grid-cols-2" style={{ gap: '1rem' }}>
                    <div>
                        <label className="input-label">First Name</label>
                        <input type="text" placeholder="Alex" className="input-field" value={firstName} onChange={(e) => setFirstName(e.target.value)} required />
                    </div>
                    <div>
                        <label className="input-label">Last Name</label>
                        <input type="text" placeholder="Doe" className="input-field" value={lastName} onChange={(e) => setLastName(e.target.value)} required />
                    </div>
                </div>

                <div>
                    <label className="input-label">Email Address</label>
                    <input type="email" placeholder="alex@nexhr.com" className="input-field" value={email} onChange={(e) => setEmail(e.target.value)} required />
                </div>

                <div>
                    <label className="input-label">Password</label>
                    <input type="password" placeholder="••••••••" className="input-field" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
                </div>

                <div>
                    <label className="input-label">Role (For Testing)</label>
                    <select className="input-field" value={role} onChange={(e) => setRole(e.target.value)} required>
                        <option value="Employee">Employee</option>
                        <option value="Manager">Manager</option>
                        <option value="HR Admin">HR Admin</option>
                    </select>
                </div>

                <button type="submit" className="btn-primary" style={{ marginTop: '0.5rem', width: '100%' }} disabled={isLoading}>
                    {isLoading ? (
                        <span className="flex-center" style={{ gap: '0.5rem' }}><Loader2 size={18} className="animate-spin" /> Creating Account...</span>
                    ) : (
                        <>
                            Sign Up
                            <UserPlus size={18} />
                        </>
                    )}
                </button>
                
                <div style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                    Already have an account? <Link to="/login" className="text-gradient" style={{ fontWeight: 600 }}>Sign In</Link>
                </div>
            </form>
        </div>
    );
}
