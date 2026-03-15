import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
    LayoutDashboard,
    Users,
    Clock,
    CalendarDays,
    CheckSquare,
    DollarSign,
    LogOut,
    Briefcase,
    Laptop,
    Target,
    Receipt
} from 'lucide-react';

export default function DashboardLayout() {
    const navigate = useNavigate();
    const location = useLocation();
    const { profile, signOut } = useAuth();

    const handleLogout = async () => {
        await signOut();
        navigate('/login');
    };

    const menuItems = [
        { label: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard size={20} /> },
        { label: 'Core HR', path: '/core-hr', icon: <Users size={20} /> },
        { label: 'Attendance', path: '/attendance', icon: <Clock size={20} /> },
        { label: 'Leaves', path: '/leaves', icon: <CalendarDays size={20} /> },
        { label: 'Approvals', path: '/approvals', icon: <CheckSquare size={20} /> },
        { label: 'Payroll', path: '/payroll', icon: <DollarSign size={20} /> },
        { label: 'Recruitment', path: '/recruitment', icon: <Briefcase size={20} /> },
        { label: 'Assets', path: '/assets', icon: <Laptop size={20} /> },
        { label: 'Performance', path: '/performance', icon: <Target size={20} /> },
        { label: 'Expenses', path: '/expenses', icon: <Receipt size={20} /> }
    ];

    return (
        <div className="dashboard-layout" style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-primary)' }}>
            {/* Sidebar Navigation */}
            <aside className="glass-panel" style={{ width: '260px', margin: '1rem', padding: '1.5rem', display: 'flex', flexDirection: 'column', height: 'calc(100vh - 2rem)', border: '1px solid var(--border-subtle)', position: 'sticky', top: '1rem' }}>

                <div style={{ paddingBottom: '2rem', marginBottom: '1rem', borderBottom: '1px solid var(--border-subtle)' }}>
                    <h2 className="text-gradient" style={{ fontSize: '1.75rem', fontWeight: 800, letterSpacing: '-0.02em' }}>NexHR</h2>
                </div>

                <nav className="flex-col" style={{ gap: '0.5rem', flex: 1 }}>
                    <span className="text-xs" style={{ color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem', display: 'block' }}>Modules</span>

                    {menuItems.map((item) => {
                        const isActive = location.pathname.startsWith(item.path);
                        return (
                            <button
                                key={item.label}
                                onClick={() => navigate(item.path)}
                                style={{
                                    display: 'flex', alignItems: 'center', gap: '0.75rem',
                                    padding: '0.75rem 1rem',
                                    width: '100%',
                                    textAlign: 'left',
                                    borderRadius: 'var(--radius-md)',
                                    background: isActive ? 'rgba(59, 130, 246, 0.15)' : 'transparent',
                                    color: isActive ? 'var(--brand-primary)' : 'var(--text-secondary)',
                                    border: isActive ? '1px solid var(--border-active)' : '1px solid transparent',
                                    fontWeight: isActive ? 600 : 500,
                                    transition: 'all var(--transition-fast)'
                                }}
                                onMouseEnter={(e) => {
                                    if (!isActive) {
                                        e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
                                        e.currentTarget.style.color = 'var(--text-primary)';
                                    }
                                }}
                                onMouseLeave={(e) => {
                                    if (!isActive) {
                                        e.currentTarget.style.background = 'transparent';
                                        e.currentTarget.style.color = 'var(--text-secondary)';
                                    }
                                }}
                            >
                                {item.icon}
                                {item.label}
                            </button>
                        )
                    })}
                </nav>

                {/* User Profile Mini */}
                <div style={{ marginTop: 'auto', paddingTop: '1.5rem', borderTop: '1px solid var(--border-subtle)' }}>
                    <button onClick={handleLogout} className="flex-center" style={{ width: '100%', gap: '0.5rem', color: 'var(--danger)', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid rgba(239, 68, 68, 0.2)', background: 'rgba(239, 68, 68, 0.05)', fontWeight: 500 }}>
                        <LogOut size={18} />
                        Logout
                    </button>
                </div>
            </aside>

            {/* Main Content Area */}
            <main style={{ flex: 1, padding: '1rem 2rem 1rem 0', display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }}>

                {/* Top Header */}
                <header className="glass-panel" style={{ padding: '1rem 1.5rem', marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderRadius: 'var(--radius-lg)' }}>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Active Module Overview</h3>
                    <div className="flex-center" style={{ gap: '1rem' }}>
                        <div className="badge badge-info">Role: {profile?.role || 'Employee'}</div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <div style={{ textAlign: 'right' }}>
                                <div style={{ fontSize: '0.875rem', fontWeight: 600 }}>{profile?.first_name} {profile?.last_name}</div>
                                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{profile?.emp_id}</div>
                            </div>
                            <div className="flex-center" style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--brand-primary), var(--brand-secondary))', color: 'white', fontWeight: 700 }}>
                                {profile?.first_name?.[0]}{profile?.last_name?.[0]}
                            </div>
                        </div>
                    </div>
                </header>

                {/* Dynamic Route Content */}
                <div style={{ flex: 1, overflowY: 'auto', paddingRight: '0.5rem' }}>
                    <Outlet />
                </div>

            </main>
        </div>
    );
}
