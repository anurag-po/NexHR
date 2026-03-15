import { useState, useEffect } from 'react';
import { Download, FileText, CheckCircle2, X, Loader2, AlertCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';

export default function Payroll() {
    const { user, profile } = useAuth();
    const [viewingPayslip, setViewingPayslip] = useState(null);
    const [downloading, setDownloading] = useState(false);
    
    const [baseSalary, setBaseSalary] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (user) fetchSalaryDetails();
    }, [user]);

    const fetchSalaryDetails = async () => {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('employee_salaries')
                .select('base_salary')
                .eq('employee_id', user.id)
                .single();
                
            if (error && error.code !== 'PGRST116') {
                console.error("Error fetching salary:", error);
            }
            if (data) {
                setBaseSalary(data.base_salary);
            }
        } catch (error) {
            console.error('Error in salary fetch', error);
        } finally {
            setLoading(false);
        }
    };
    
    // Calculate Net
    const monthlyNet = baseSalary ? Math.round(baseSalary * 0.78 / 12) : 0;

    return (
        <div className="animate-fade-in flex-col" style={{ gap: '1.5rem' }}>
            <div className="flex-between glass-panel" style={{ padding: '1.5rem' }}>
                <div>
                    <h2 style={{ marginBottom: '0.5rem' }}>Payroll & Compensation</h2>
                    <p className="text-muted">View your salary details and download monthly payslips.</p>
                </div>
            </div>

            {loading ? (
                <div className="glass-panel flex-center" style={{ padding: '4rem' }}>
                    <Loader2 className="animate-spin text-muted" size={32} />
                </div>
            ) : baseSalary === null ? (
                <div className="glass-panel flex-center flex-col" style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                    <AlertCircle size={48} style={{ opacity: 0.3, marginBottom: '1rem' }} />
                    <h3 style={{ marginBottom: '0.5rem', color: 'var(--text-primary)' }}>Salary Details Not Configured</h3>
                    <p>Your compensation details have not been entered into the system yet.<br/>Please contact HR for assistance.</p>
                </div>
            ) : (
                <div className="grid-cols-2">
                    {/* Current Salary Structure */}
                    <div className="glass-panel" style={{ padding: '2rem' }}>
                        <div className="flex-between" style={{ marginBottom: '1.5rem' }}>
                            <h3>Salary Structure</h3>
                            <div className="badge badge-success">Active</div>
                        </div>

                    <div style={{ fontSize: '3.5rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.5rem', letterSpacing: '-0.02em' }}>
                        ${baseSalary.toLocaleString(undefined, { maximumFractionDigits: 0 })} <span className="text-sm text-muted" style={{ fontWeight: 500, letterSpacing: 'normal' }}>/ year</span>
                    </div>

                    <div className="flex-col" style={{ gap: '1rem', marginTop: '2rem' }}>
                        <div className="flex-between" style={{ paddingBottom: '1rem', borderBottom: '1px dashed var(--border-subtle)' }}>
                            <span className="text-secondary">Basic Salary (50%)</span>
                            <span style={{ fontWeight: 600 }}>${(baseSalary * 0.5).toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
                        </div>
                        <div className="flex-between" style={{ paddingBottom: '1rem', borderBottom: '1px dashed var(--border-subtle)' }}>
                            <span className="text-secondary">HRA (25%)</span>
                            <span style={{ fontWeight: 600 }}>${(baseSalary * 0.25).toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
                        </div>
                        <div className="flex-between" style={{ paddingBottom: '1rem', borderBottom: '1px dashed var(--border-subtle)' }}>
                            <span className="text-secondary">Special Allowance (25%)</span>
                            <span style={{ fontWeight: 600 }}>${(baseSalary * 0.25).toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
                        </div>
                        <div className="flex-between" style={{ paddingTop: '0.5rem' }}>
                            <span style={{ fontWeight: 600 }}>Total CTC</span>
                            <span style={{ fontWeight: 800, color: 'var(--brand-primary)', fontSize: '1.25rem' }}>${baseSalary.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
                        </div>
                    </div>
                </div>

                {/* Payslips */}
                <div className="glass-panel" style={{ padding: '2rem', flex: 1 }}>
                    <h3 style={{ marginBottom: '1.5rem' }}>Recent Payslips</h3>
                    <div className="flex-col" style={{ gap: '1rem' }}>
                        {['September 2026', 'August 2026', 'July 2026'].map((month, i) => (
                            <div key={i} className="glass-panel-hoverable flex-between" style={{ padding: '1.25rem', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
                                <div className="flex-center" style={{ gap: '1rem' }}>
                                    <div className="flex-center" style={{ width: '48px', height: '48px', background: 'rgba(59, 130, 246, 0.1)', color: 'var(--brand-primary)', borderRadius: 'var(--radius-md)' }}>
                                        <FileText size={24} />
                                    </div>
                                    <div>
                                        <div style={{ fontWeight: 600, fontSize: '1.1rem' }}>{month}</div>
                                        <div className="text-sm text-muted">Net Pay: ${monthlyNet.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                                    </div>
                                </div>
                                <button 
                                    className="btn-secondary flex-center" 
                                    style={{ gap: '0.5rem', padding: '0.5rem 1rem' }}
                                    onClick={() => setViewingPayslip(month)}
                                >
                                    <FileText size={16} />
                                    View
                                </button>
                                <button 
                                    className="btn-secondary flex-center" 
                                    style={{ gap: '0.5rem', padding: '0.5rem 1rem', background: 'var(--brand-primary)', color: 'white', borderColor: 'var(--brand-primary)' }}
                                    onClick={() => {
                                        setDownloading(month);
                                        setTimeout(() => setDownloading(null), 2000);
                                    }}
                                >
                                    {downloading === month ? <CheckCircle2 size={16} /> : <Download size={16} />}
                                    {downloading === month ? 'Saved' : 'PDF'}
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
                </div>
            )}

            {/* Payslip Modal */}
            {viewingPayslip && (
                <div className="fixed inset-0 flex-center animate-fade-in" style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', zIndex: 100 }}>
                    <div className="glass-panel" style={{ width: '100%', maxWidth: '600px', padding: '2rem' }}>
                        <div className="flex-between" style={{ marginBottom: '2rem', paddingBottom: '1rem', borderBottom: '1px solid var(--border-subtle)' }}>
                            <div>
                                <h3 style={{ marginBottom: '0.25rem' }}>Payslip - {viewingPayslip}</h3>
                                <div className="text-sm text-muted">NexHR Corporation</div>
                            </div>
                            <button className="btn-secondary" onClick={() => setViewingPayslip(null)} style={{ padding: '0.5rem' }}>
                                <X size={20} />
                            </button>
                        </div>
                        
                        <div className="grid-cols-2" style={{ gap: '2rem', marginBottom: '2rem' }}>
                            <div>
                                <div className="text-sm text-muted" style={{ marginBottom: '0.25rem' }}>Employee Name</div>
                                <div style={{ fontWeight: 600 }}>{profile?.first_name} {profile?.last_name}</div>
                            </div>
                            <div>
                                <div className="text-sm text-muted" style={{ marginBottom: '0.25rem' }}>Employee ID</div>
                                <div style={{ fontWeight: 600 }}>{profile?.emp_id}</div>
                            </div>
                        </div>

                        <div className="glass-panel" style={{ padding: '1.5rem', background: 'var(--bg-secondary)', marginBottom: '2rem' }}>
                            <div className="flex-between" style={{ marginBottom: '1rem' }}>
                                <span style={{ fontWeight: 600 }}>Earnings</span>
                                <span style={{ fontWeight: 600 }}>Amount</span>
                            </div>
                            <div className="flex-col" style={{ gap: '0.75rem' }}>
                                <div className="flex-between text-sm">
                                    <span className="text-secondary">Basic Salary</span>
                                    <span>${(baseSalary * 0.5 / 12).toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
                                </div>
                                <div className="flex-between text-sm">
                                    <span className="text-secondary">HRA</span>
                                    <span>${(baseSalary * 0.25 / 12).toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
                                </div>
                                <div className="flex-between text-sm">
                                    <span className="text-secondary">Special Allowance</span>
                                    <span>${(baseSalary * 0.25 / 12).toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
                                </div>
                            </div>
                        </div>

                        <div className="flex-between" style={{ padding: '1.5rem', background: 'rgba(16, 185, 129, 0.1)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
                            <span style={{ fontWeight: 600, color: 'var(--success)' }}>Net Payable</span>
                            <span style={{ fontWeight: 800, fontSize: '1.5rem', color: 'var(--success)' }}>${monthlyNet.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                        </div>
                        
                        <button className="btn-primary" style={{ width: '100%', marginTop: '2rem', padding: '1rem' }} onClick={() => setViewingPayslip(null)}>
                            Close
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
