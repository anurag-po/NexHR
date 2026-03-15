import { useState, useEffect } from 'react';
import { CheckSquare, XSquare, MessageSquare, Loader2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';

export default function Approvals() {
    const { user, profile } = useAuth();
    const [pendingRequests, setPendingRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [processingId, setProcessingId] = useState(null);

    useEffect(() => {
        if (user && profile) {
            fetchPendingRequests();
        }
    }, [user, profile]);

    const fetchPendingRequests = async () => {
        try {
            // For this demo, assuming HR Admin sees all, Managers see their reports' requests
            let query = supabase
                .from('leaves')
                .select(`*, employee:employee_id(first_name, last_name, emp_id)`)
                .eq('status', 'Pending')
                .order('created_at', { ascending: false });

            // If not HR Admin, add some filter logic here in a real app (e.g., manager_id = user.id)
            
            const { data, error } = await query;
            if (error) throw error;
            
            // Map to unified request format
            const formatted = (data || []).map(req => ({
                id: req.id,
                req_id: `LV-${req.id.substring(0,6)}`.toUpperCase(),
                type: 'Leave',
                db_table: 'leaves',
                applicant: `${req.employee.first_name} ${req.employee.last_name}`,
                date: `${new Date(req.start_date).toLocaleDateString([], { month: 'short', day: 'numeric'})} - ${new Date(req.end_date).toLocaleDateString([], { month: 'short', day: 'numeric'})}`,
                details: `${req.leave_type} Leave (${Math.ceil((new Date(req.end_date) - new Date(req.start_date)) / (1000 * 60 * 60 * 24)) + 1} days)`,
                status: req.status,
                raw: req
            }));
            
            setPendingRequests(formatted);
        } catch (error) {
            console.error('Error fetching approvals:', error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleAction = async (requestId, table, action) => {
        setProcessingId(requestId);
        try {
            const { data, error } = await supabase
                .from(table)
                .update({ 
                    status: action,
                    approver_id: user.id
                })
                .eq('id', requestId)
                .select();
                
            if (error) throw error;
            if (!data || data.length === 0) {
                throw new Error("Permission denied. You do not have authorization to approve this request.");
            }
            
            // Remove from list
            setPendingRequests(prev => prev.filter(r => r.id !== requestId));
        } catch (error) {
            console.error(`Error ${action} request:`, error.message);
            alert(`Failed to update: ${error.message}`);
        } finally {
            setProcessingId(null);
        }
    };

    return (
        <div className="animate-fade-in flex-col" style={{ gap: '1.5rem' }}>
            <div className="flex-between glass-panel" style={{ padding: '1.5rem' }}>
                <div>
                    <h2 style={{ marginBottom: '0.5rem' }}>Approval Inbox</h2>
                    <p className="text-muted">Manage pending requests for leave, expenses, and assets.</p>
                </div>
            </div>

            <div className="grid-cols-3" style={{ marginBottom: '0.5rem' }}>
                <div className="glass-panel" style={{ padding: '1.25rem', borderLeft: '4px solid var(--warning)' }}>
                    <div className="text-sm text-secondary">Pending Approvals</div>
                    <div style={{ fontSize: '2rem', fontWeight: 700 }}>24</div>
                </div>
                <div className="glass-panel" style={{ padding: '1.25rem', borderLeft: '4px solid var(--success)' }}>
                    <div className="text-sm text-secondary">Approved This Month</div>
                    <div style={{ fontSize: '2rem', fontWeight: 700 }}>142</div>
                </div>
                <div className="glass-panel" style={{ padding: '1.25rem', borderLeft: '4px solid var(--danger)' }}>
                    <div className="text-sm text-secondary">Rejected This Month</div>
                    <div style={{ fontSize: '2rem', fontWeight: 700 }}>7</div>
                </div>
            </div>

            <div className="glass-panel" style={{ padding: '1.5rem', flex: 1 }}>
                <h3 style={{ marginBottom: '1.5rem' }}>Needs Action ({pendingRequests.length})</h3>
                <div className="flex-col" style={{ gap: '1.25rem' }}>
                    {pendingRequests.map(req => (
                        <div key={req.id} className="glass-panel flex-between" style={{ padding: '1.5rem', border: '1px solid var(--border-subtle)', background: 'var(--bg-secondary)', transition: 'border-color var(--transition-fast)' }} onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--border-active)'} onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border-subtle)'}>
                            <div style={{ flex: 1 }}>
                                <div className="flex-center" style={{ justifyContent: 'flex-start', gap: '0.75rem', marginBottom: '0.5rem' }}>
                                    <span className={`badge ${req.type === 'Leave' ? 'badge-info' : req.type === 'Expense' ? 'badge-warning' : 'badge-success'}`}>{req.type} Request</span>
                                    <span className="text-xs text-muted">ID: {req.req_id}</span>
                                </div>
                                <div style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '0.25rem' }}>{req.applicant}</div>
                                <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>{req.details} &bull; {req.date}</div>
                            </div>

                                <div className="flex-center" style={{ gap: '0.75rem' }}>
                                    {profile?.role === 'HR Admin' || profile?.role === 'Manager' ? (
                                        <>
                                            <button 
                                                className="btn-secondary flex-center" 
                                                style={{ gap: '0.5rem', color: 'var(--danger)', padding: '0.5rem 1rem', borderColor: 'rgba(239, 68, 68, 0.3)', opacity: processingId === req.id ? 0.5 : 1 }}
                                                onClick={() => handleAction(req.id, req.db_table, 'Rejected')}
                                                disabled={processingId === req.id}
                                            >
                                                {processingId === req.id ? <Loader2 size={16} className="animate-spin" /> : <XSquare size={16} />}
                                                Reject
                                            </button>
                                            <button 
                                                className="btn-primary flex-center" 
                                                style={{ gap: '0.5rem', padding: '0.5rem 1.5rem', boxShadow: '0 4px 14px 0 rgba(16, 185, 129, 0.3)', opacity: processingId === req.id ? 0.5 : 1 }}
                                                onClick={() => handleAction(req.id, req.db_table, 'Approved')}
                                                disabled={processingId === req.id}
                                            >
                                                {processingId === req.id ? <Loader2 size={16} className="animate-spin" /> : <CheckSquare size={16} />}
                                                Approve
                                            </button>
                                        </>
                                    ) : (
                                        <div className="text-xs text-muted tooltip" title="Only HR Admins can process approvals globally.">
                                            Read Only (HR Required)
                                        </div>
                                    )}
                                </div>
                        </div>
                    ))}
                    {pendingRequests.length === 0 && !loading && (
                        <div className="text-center text-muted" style={{ padding: '3rem' }}>
                            <CheckSquare size={48} style={{ margin: '0 auto 1rem auto', opacity: 0.2 }} />
                            All caught up! No pending requests in your inbox.
                        </div>
                    )}
                    {loading && (
                        <div className="text-center text-muted" style={{ padding: '3rem' }}>
                            <Loader2 className="animate-spin" size={32} style={{ margin: '0 auto 1rem auto' }} />
                            Loading approval inbox...
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
