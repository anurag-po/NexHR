import { useState, useEffect } from 'react';
import { CheckCircle, Clock, Plus, X, Loader2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';

export default function Leaves() {
    const { user } = useAuth();
    const [leaves, setLeaves] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    
    // Form State
    const [leaveType, setLeaveType] = useState('Casual');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [reason, setReason] = useState('');
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (user) {
            fetchLeaves();
        }
    }, [user]);

    const fetchLeaves = async () => {
        try {
            const { data, error } = await supabase
                .from('leaves')
                .select(`*, approver:approver_id(first_name, last_name)`)
                .eq('employee_id', user.id)
                .order('created_at', { ascending: false });
                
            if (error) throw error;
            setLeaves(data || []);
        } catch (error) {
            console.error('Error fetching leaves:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const { error } = await supabase
                .from('leaves')
                .insert([{
                    employee_id: user.id,
                    leave_type: leaveType,
                    start_date: startDate,
                    end_date: endDate,
                    reason: reason
                }]);
                
            if (error) throw error;
            setShowModal(false);
            fetchLeaves(); // Refresh list
            
            // Reset form
            setLeaveType('Casual'); setStartDate(''); setEndDate(''); setReason('');
        } catch (error) {
            console.error('Error submitting leave:', error.message);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="animate-fade-in flex-col" style={{ gap: '1.5rem', position: 'relative' }}>
            {/* New Leave Modal */}
            {showModal && (
                <div className="flex-center" style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)', zIndex: 1000 }}>
                    <div className="glass-panel animate-fade-in" style={{ width: '100%', maxWidth: '500px', padding: '2rem' }}>
                        <div className="flex-between" style={{ marginBottom: '1.5rem' }}>
                            <h3 style={{ margin: 0 }}>Request Leave</h3>
                            <button onClick={() => setShowModal(false)} style={{ color: 'var(--text-muted)' }}><X size={20} /></button>
                        </div>
                        <form onSubmit={handleSubmit} className="flex-col" style={{ gap: '1rem' }}>
                            <div>
                                <label className="input-label">Leave Type</label>
                                <select className="input-field" value={leaveType} onChange={(e) => setLeaveType(e.target.value)} required>
                                    <option value="Casual">Casual Leave</option>
                                    <option value="Sick">Sick Leave</option>
                                    <option value="Earned">Earned Leave</option>
                                </select>
                            </div>
                            <div className="grid-cols-2" style={{ gap: '1rem' }}>
                                <div>
                                    <label className="input-label">Start Date</label>
                                    <input type="date" className="input-field" value={startDate} onChange={e => setStartDate(e.target.value)} required />
                                </div>
                                <div>
                                    <label className="input-label">End Date</label>
                                    <input type="date" className="input-field" value={endDate} onChange={e => setEndDate(e.target.value)} required />
                                </div>
                            </div>
                            <div>
                                <label className="input-label">Reason</label>
                                <textarea className="input-field" rows="3" placeholder="Brief reason for leave..." value={reason} onChange={e => setReason(e.target.value)} required></textarea>
                            </div>
                            <div className="flex-between" style={{ marginTop: '1rem' }}>
                                <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                                <button type="submit" className="btn-primary" disabled={submitting}>
                                    {submitting ? <Loader2 className="animate-spin" size={18} /> : 'Submit Request'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div className="flex-between glass-panel" style={{ padding: '1.5rem' }}>
                <div>
                    <h2 style={{ marginBottom: '0.5rem' }}>Leave Management</h2>
                    <p className="text-muted">Request time off and view your leave balances.</p>
                </div>
                <button className="btn-primary" onClick={() => setShowModal(true)}>
                    <Plus size={18} /> Apply Leave
                </button>
            </div>

            <div className="grid-cols-3">
                <div className="glass-panel" style={{ padding: '1.5rem' }}>
                    <div className="text-sm text-secondary" style={{ marginBottom: '0.5rem' }}>Casual Leave Balance</div>
                    <div style={{ fontSize: '3rem', fontWeight: 800, color: 'var(--brand-primary)', lineHeight: 1 }}>12</div>
                    <div className="text-xs text-muted" style={{ marginTop: '0.5rem' }}>Out of 15 days</div>
                </div>
                <div className="glass-panel" style={{ padding: '1.5rem' }}>
                    <div className="text-sm text-secondary" style={{ marginBottom: '0.5rem' }}>Sick Leave Balance</div>
                    <div style={{ fontSize: '3rem', fontWeight: 800, color: 'var(--warning)', lineHeight: 1 }}>4</div>
                    <div className="text-xs text-muted" style={{ marginTop: '0.5rem' }}>Out of 10 days</div>
                </div>
                <div className="glass-panel" style={{ padding: '1.5rem' }}>
                    <div className="text-sm text-secondary" style={{ marginBottom: '0.5rem' }}>Earned Leave</div>
                    <div style={{ fontSize: '3rem', fontWeight: 800, color: 'var(--success)', lineHeight: 1 }}>8.5</div>
                    <div className="text-xs text-muted" style={{ marginTop: '0.5rem' }}>Accrued this year</div>
                </div>
            </div>

            <div className="glass-panel" style={{ padding: '1.5rem', flex: 1 }}>
                <h3 style={{ marginBottom: '1.5rem' }}>Leave History</h3>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                                <th style={{ padding: '1rem', color: 'var(--text-muted)', fontWeight: 500 }}>Date Range</th>
                                <th style={{ padding: '1rem', color: 'var(--text-muted)', fontWeight: 500 }}>Type</th>
                                <th style={{ padding: '1rem', color: 'var(--text-muted)', fontWeight: 500 }}>Days</th>
                                <th style={{ padding: '1rem', color: 'var(--text-muted)', fontWeight: 500 }}>Status</th>
                                <th style={{ padding: '1rem', color: 'var(--text-muted)', fontWeight: 500 }}>Approver</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="5" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}><Loader2 className="animate-spin" size={24} style={{ margin: '0 auto' }}/></td></tr>
                            ) : leaves.length === 0 ? (
                                <tr><td colSpan="5" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>No leave history found.</td></tr>
                            ) : leaves.map((leave) => {
                                const days = Math.ceil((new Date(leave.end_date) - new Date(leave.start_date)) / (1000 * 60 * 60 * 24)) + 1;
                                return (
                                <tr key={leave.id} style={{ borderBottom: '1px solid var(--border-subtle)', transition: 'background var(--transition-fast)' }} onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                                    <td style={{ padding: '1rem', fontWeight: 500 }}>
                                        {new Date(leave.start_date).toLocaleDateString([], { month: 'short', day: 'numeric' })} 
                                        {leave.start_date !== leave.end_date && ` - ${new Date(leave.end_date).toLocaleDateString([], { month: 'short', day: 'numeric' })}`}
                                    </td>
                                    <td style={{ padding: '1rem' }}>{leave.leave_type}</td>
                                    <td style={{ padding: '1rem' }}>{days} Day{days > 1 ? 's' : ''}</td>
                                    <td style={{ padding: '1rem' }}>
                                        <span className={`badge ${leave.status === 'Approved' ? 'badge-success' : leave.status === 'Rejected' ? 'badge-danger' : 'badge-warning'}`}>
                                            {leave.status === 'Approved' ? <CheckCircle size={12} /> : leave.status === 'Rejected' ? <X size={12} /> : <Clock size={12} />}
                                            {leave.status}
                                        </span>
                                    </td>
                                    <td style={{ padding: '1rem', color: 'var(--text-muted)' }}>
                                        {leave.approver ? `${leave.approver.first_name} ${leave.approver.last_name}` : 'Pending'}
                                    </td>
                                </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
