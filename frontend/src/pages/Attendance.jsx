import { useState, useEffect } from 'react';
import { Clock, CheckCircle2, Loader2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';

export default function Attendance() {
    const { user } = useAuth();
    const [isCheckedIn, setIsCheckedIn] = useState(false);
    const [currentLog, setCurrentLog] = useState(null);
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [currentTime, setCurrentTime] = useState(new Date());

    useEffect(() => {
        if (user) {
            fetchAttendance();
        }
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, [user]);

    const fetchAttendance = async () => {
        try {
            const today = new Date().toISOString().split('T')[0];
            
            // Fetch today's log
            const { data: todayData, error: todayError } = await supabase
                .from('attendance')
                .select('*')
                .eq('employee_id', user.id)
                .eq('date', today)
                .single();

            if (todayData && !todayError) {
                setCurrentLog(todayData);
                setIsCheckedIn(!!todayData.check_in && !todayData.check_out);
            }

            // Fetch history
            const { data: historyData } = await supabase
                .from('attendance')
                .select('*')
                .eq('employee_id', user.id)
                .neq('date', today)
                .order('date', { ascending: false })
                .limit(5);

            if (historyData) setHistory(historyData);
        } catch (error) {
            console.error('Error fetching attendance:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCheckInOut = async () => {
        if (!user) return;
        setActionLoading(true);
        try {
            const today = new Date().toISOString().split('T')[0];
            const now = new Date().toISOString();

            if (!isCheckedIn) {
                // Check In
                const { data, error } = await supabase
                    .from('attendance')
                    .insert([{ employee_id: user.id, date: today, check_in: now }])
                    .select()
                    .single();
                if (error) throw error;
                setCurrentLog(data);
                setIsCheckedIn(true);
            } else {
                // Check Out
                const { data, error } = await supabase
                    .from('attendance')
                    .update({ check_out: now })
                    .eq('id', currentLog.id)
                    .select()
                    .single();
                if (error) throw error;
                setCurrentLog(data);
                setIsCheckedIn(false);
            }
        } catch (error) {
            console.error('Check in/out error:', error.message);
        } finally {
            setActionLoading(false);
        }
    };

    return (
        <div className="animate-fade-in flex-col" style={{ gap: '1.5rem' }}>
            <div className="flex-between glass-panel" style={{ padding: '1.5rem' }}>
                <div>
                    <h2 style={{ marginBottom: '0.5rem' }}>Time & Attendance</h2>
                    <p className="text-muted">Manage your daily check-ins and view attendance history.</p>
                </div>
            </div>

            <div className="grid-cols-2">
                {/* Web Clock Widget */}
                <div className="glass-panel flex-col flex-center" style={{ padding: '4rem 2rem', gap: '1.5rem', textAlign: 'center' }}>
                    <Clock size={48} color="var(--brand-primary)" />
                    <div>
                        <div style={{ fontSize: '3.5rem', fontWeight: 800, fontFamily: 'monospace', letterSpacing: '-0.05em', color: 'var(--text-primary)' }}>
                            {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                        </div>
                        <div className="text-muted" style={{ fontSize: '1.1rem' }}>{currentTime.toLocaleDateString([], { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
                    </div>

                    <button
                        className="btn-primary"
                        style={isCheckedIn ? { background: 'var(--danger)', boxShadow: '0 4px 14px 0 rgba(239, 68, 68, 0.39)', padding: '1rem 3rem', fontSize: '1.125rem', opacity: actionLoading ? 0.7 : 1 } : { padding: '1rem 3rem', fontSize: '1.125rem', opacity: actionLoading ? 0.7 : 1 }}
                        onClick={handleCheckInOut}
                        disabled={actionLoading || loading || (currentLog?.check_in && currentLog?.check_out)}
                    >
                        {actionLoading ? <Loader2 className="animate-spin" size={24} /> : (
                            currentLog?.check_in && currentLog?.check_out ? 'Completed for Today' : isCheckedIn ? 'Check Out' : 'Check In Now'
                        )}
                    </button>

                    {currentLog?.check_in && (
                        <div className="badge badge-success animate-fade-in" style={{ marginTop: '0.5rem', padding: '0.5rem 1rem', display: 'inline-flex' }}>
                            <CheckCircle2 size={16} />
                            Checked In at {new Date(currentLog.check_in).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                    )}
                    {currentLog?.check_out && (
                        <div className="text-sm text-muted animate-fade-in" style={{ marginTop: '0.25rem' }}>
                            Checked Out at {new Date(currentLog.check_out).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                    )}
                </div>

                {/* Summary & History */}
                <div className="glass-panel" style={{ padding: '1.5rem' }}>
                    <h3 style={{ marginBottom: '1.5rem' }}>Recent History</h3>

                    <div className="flex-col" style={{ gap: '1rem' }}>
                        {loading ? (
                            <div className="flex-center text-muted" style={{ padding: '2rem' }}>
                                <Loader2 className="animate-spin" size={24} style={{ marginRight: '0.5rem' }}/> Loading history...
                            </div>
                        ) : history.length === 0 ? (
                            <div className="text-muted text-center" style={{ padding: '2rem' }}>No recent history found.</div>
                        ) : history.map((log) => (
                            <div key={log.id} className="flex-between" style={{ padding: '1rem', borderBottom: '1px solid var(--border-subtle)', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)' }}>
                                <div>
                                    <div style={{ fontWeight: 600 }}>{new Date(log.date).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}</div>
                                    <div className="text-sm text-muted">
                                        {log.check_in ? new Date(log.check_in).toLocaleTimeString([], { hour: '2-digit', minute:'2-digit' }) : '--:--'} - {log.check_out ? new Date(log.check_out).toLocaleTimeString([], { hour: '2-digit', minute:'2-digit' }) : '--:--'}
                                    </div>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <span className={`badge ${log.status === 'Late' ? 'badge-danger' : 'badge-success'}`}>
                                        {log.status}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
