import { useState, useEffect } from 'react';
import { Users, UserPlus, Clock, CalendarDays, Loader2, CheckSquare } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';

export default function Dashboard() {
    const { user, profile } = useAuth();
    const [loading, setLoading] = useState(true);
    const [statsData, setStatsData] = useState({ total: 0, onLeave: 0, newHires: 0 });
    const [pendingApprovals, setPendingApprovals] = useState([]);
    const [hrAttendanceOverview, setHrAttendanceOverview] = useState({ present: [], absent: [] });

    useEffect(() => {
        if (user) fetchDashboardData();
    }, [user, profile]);

    const fetchDashboardData = async () => {
        try {
            // Fetch total employees
            const { count: totalEmp } = await supabase.from('employees').select('*', { count: 'exact', head: true });
            
            // Fetch people on leave today
            const today = new Date().toISOString().split('T')[0];
            const { count: leavesToday } = await supabase.from('leaves')
                .select('*', { count: 'exact', head: true })
                .eq('status', 'Approved')
                .lte('start_date', today)
                .gte('end_date', today);

            setStatsData({ total: totalEmp || 0, onLeave: leavesToday || 0, newHires: 1 }); // Mocking new hires for demo

            // Fetch pending approvals for widget
            const { data: pending } = await supabase.from('leaves')
                .select(`id, start_date, end_date, leave_type, employee:employee_id(first_name, last_name)`)
                .eq('status', 'Pending')
                .order('created_at', { ascending: false })
                .limit(4);
                
            setPendingApprovals(pending || []);

            // If HR Admin, fetch today's attendance overview
            if (profile?.role === 'HR Admin') {
                const { data: allEmps } = await supabase.from('employees').select('id, first_name, last_name, department');
                const { data: attToday } = await supabase.from('attendance')
                    .select('employee_id, check_in')
                    .eq('date', today);
                
                const presentIds = new Set((attToday || []).map(a => a.employee_id));
                const presentList = [];
                const absentList = [];
                
                (allEmps || []).forEach(emp => {
                    if (presentIds.has(emp.id)) {
                        presentList.push(emp);
                    } else {
                        // Check if they are on leave
                        // Simplification for UI speed
                        absentList.push(emp);
                    }
                });
                
                setHrAttendanceOverview({ present: presentList, absent: absentList });
            }

        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    const stats = [
        { label: 'Total Employees', value: statsData.total.toString(), icon: <Users size={24} color="var(--brand-primary)" />, trend: 'Active Directory' },
        { label: 'On Leave Today', value: statsData.onLeave.toString(), icon: <CalendarDays size={24} color="var(--warning)" />, trend: 'Approved Leaves' },
        { label: 'Scheduled Interviews', value: '-', icon: <Clock size={24} color="var(--danger)" />, trend: 'ATS Pipeline (TBD)' },
        { label: 'New Hires', value: '-', icon: <UserPlus size={24} color="var(--success)" />, trend: 'This Month (TBD)' }
    ];

    return (
        <div className="animate-fade-in flex-col" style={{ gap: '2rem' }}>
            <div className="grid-cols-4">
                {stats.map((stat, i) => (
                    <div key={i} className="glass-panel glass-panel-hoverable" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column' }}>
                        <div className="flex-between" style={{ marginBottom: '1rem' }}>
                            <div className="flex-center" style={{ width: '48px', height: '48px', borderRadius: 'var(--radius-md)', background: 'var(--bg-secondary)', border: '1px solid var(--border-subtle)' }}>
                                {stat.icon}
                            </div>
                        </div>
                        <div style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '0.25rem' }}>
                            {loading ? <Loader2 size={24} className="animate-spin text-muted" /> : stat.value}
                        </div>
                        <div className="text-sm text-secondary">{stat.label}</div>
                        <div className="text-xs" style={{ marginTop: 'auto', paddingTop: '1rem', color: 'var(--text-muted)', fontWeight: 500 }}>{stat.trend}</div>
                    </div>
                ))}
            </div>

            <div className="grid-cols-2" style={{ gap: '2rem' }}>
                {/* Pending Approvals Widget */}
                <div className="glass-panel" style={{ padding: '1.5rem', flex: 1 }}>
                    <div className="flex-between" style={{ marginBottom: '1.5rem' }}>
                        <h3>Pending Approvals</h3>
                        <button className="btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.875rem' }}>View All</button>
                    </div>
                    <div className="flex-col" style={{ gap: '1rem' }}>
                        {loading ? (
                            <div className="flex-center text-muted" style={{ padding: '2rem' }}><Loader2 className="animate-spin" size={24} /></div>
                        ) : pendingApprovals.length === 0 ? (
                            <div className="flex-center flex-col text-muted" style={{ padding: '2rem', textAlign: 'center', gap: '0.5rem' }}>
                                <CheckSquare size={32} style={{ opacity: 0.3 }} />
                                All caught up! No pending approvals.
                            </div>
                        ) : pendingApprovals.map(req => (
                            <div key={req.id} className="flex-between" style={{ padding: '1rem', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
                                <div>
                                    <div style={{ fontWeight: 600 }}>Leave Request - {req.employee?.first_name} {req.employee?.last_name}</div>
                                    <div className="text-sm" style={{ color: 'var(--text-muted)' }}>
                                        {new Date(req.start_date).toLocaleDateString([], { month: 'short', day: 'numeric'})} - {new Date(req.end_date).toLocaleDateString([], { month: 'short', day: 'numeric'})} ({req.leave_type})
                                    </div>
                                </div>
                                <div className="text-sm text-warning" style={{ fontWeight: 600 }}>Pending</div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Attendance Summary Widget (HR Only) */}
                {profile?.role === 'HR Admin' && (
                    <div className="glass-panel" style={{ padding: '1.5rem', flex: 1, maxHeight: '400px', overflowY: 'auto' }}>
                        <div className="flex-between" style={{ marginBottom: '1.5rem' }}>
                            <h3 style={{ margin: 0 }}>Today's Check-ins & Absences</h3>
                            <div className="badge badge-info">{new Date().toLocaleDateString()}</div>
                        </div>
                        
                        {loading ? (
                            <div className="flex-center text-muted" style={{ padding: '2rem' }}><Loader2 className="animate-spin" size={24} /></div>
                        ) : (
                            <div className="flex-col" style={{ gap: '1.5rem' }}>
                                <div>
                                    <div className="text-sm" style={{ fontWeight: 600, color: 'var(--success)', marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                        Present ({hrAttendanceOverview.present.length})
                                    </div>
                                    <div className="flex-col" style={{ gap: '0.5rem' }}>
                                        {hrAttendanceOverview.present.length === 0 ? <p className="text-sm text-muted">No one has checked in yet.</p> : hrAttendanceOverview.present.map(emp => (
                                            <div key={emp.id} className="flex-between" style={{ padding: '0.75rem 1rem', background: 'rgba(16, 185, 129, 0.05)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(16, 185, 129, 0.1)' }}>
                                                <span style={{ fontWeight: 500 }}>{emp.first_name} {emp.last_name}</span>
                                                <span className="text-xs text-muted">{emp.department}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                
                                <div>
                                    <div className="text-sm" style={{ fontWeight: 600, color: 'var(--danger)', marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                        Absent / Not Checked In ({hrAttendanceOverview.absent.length})
                                    </div>
                                    <div className="flex-col" style={{ gap: '0.5rem' }}>
                                        {hrAttendanceOverview.absent.length === 0 ? <p className="text-sm text-muted">Everyone is present!</p> : hrAttendanceOverview.absent.map(emp => (
                                            <div key={emp.id} className="flex-between" style={{ padding: '0.75rem 1rem', background: 'rgba(239, 68, 68, 0.05)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(239, 68, 68, 0.1)' }}>
                                                <span style={{ fontWeight: 500 }}>{emp.first_name} {emp.last_name}</span>
                                                <span className="text-xs text-muted">{emp.department}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
