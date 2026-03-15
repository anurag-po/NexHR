import { useState, useEffect } from 'react';
import { Search, Plus, MoreVertical, Loader2, Mail, Settings, X, CheckSquare } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

export default function CoreHR() {
    const { profile } = useAuth();
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);

    // Modal States
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);
    const [editingEmp, setEditingEmp] = useState(null);
    const [isEditingSubmitting, setIsEditingSubmitting] = useState(false);
    
    // Form States
    const [newEmp, setNewEmp] = useState({ firstName: '', lastName: '', email: '', department: 'HR', role: 'Employee' });
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    // Template State (Persisted locally for simplicity, could be DB)
    const defaultTemplate = `Hello {{first_name}},\n\nWelcome to NexHR! Your account has been created successfully.\n\nYour Employee ID: {{emp_id}}\nYour Login Email: {{email}}\nYour Temporary Password: {{password}}\n\nPlease login at ${window.location.origin} and change your password immediately upon first login.\n\nBest Regards,\nHR Team`;
    const [emailTemplate, setEmailTemplate] = useState(localStorage.getItem('hrms_email_template') || defaultTemplate);

    useEffect(() => {
        fetchEmployees();
    }, []);

    const fetchEmployees = async () => {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('employees')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;
            setEmployees(data || []);
        } catch (error) {
            console.error('Error fetching employees:', error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleAddEmployee = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            // Generate Custom ID
            const year = new Date().getFullYear();
            const deptInitials = newEmp.department.substring(0, 2).toUpperCase();
            const nameInitials = newEmp.firstName.substring(0, 2).toUpperCase();
            
            // Get count for roll number
            const { count } = await supabase.from('employees').select('*', { count: 'exact', head: true });
            const rollNumber = String((count || 0) + 1).padStart(3, '0');
            
            const generatedEmpId = `${year}${deptInitials}${nameInitials}${rollNumber}`;
            const tempPassword = `NEXHR${Math.floor(1000 + Math.random() * 9000)}!`;

            // Prepare Email Content
            const emailContent = emailTemplate
                .replace('{{first_name}}', newEmp.firstName)
                .replace('{{emp_id}}', generatedEmpId)
                .replace('{{email}}', newEmp.email)
                .replace('{{password}}', tempPassword);

            // Call FastAPI Backend to create Auth User and Send Email securely
            const response = await fetch('http://localhost:8000/api/add-employee', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    first_name: newEmp.firstName,
                    last_name: newEmp.lastName,
                    email: newEmp.email,
                    department: newEmp.department,
                    role: newEmp.role,
                    emp_id: generatedEmpId,
                    temp_password: tempPassword,
                    email_content: emailContent
                })
            });

            if (!response.ok) {
                const errData = await response.json();
                throw new Error(errData.detail || 'Failed to add employee via API');
            }

            alert(`Employee ${newEmp.firstName} added successfully! \n\nGenerated ID: ${generatedEmpId}\nEmail Invite Sent!`);
            
            setIsAddModalOpen(false);
            setNewEmp({ firstName: '', lastName: '', email: '', department: 'HR', role: 'Employee' });
            fetchEmployees(); // Refresh table
        } catch (error) {
            console.error('Error adding employee', error);
            alert('Failed to add employee');
        } finally {
            setIsSubmitting(false);
        }
    };

    const openEditModal = async (emp) => {
        setEditingEmp({ ...emp, salary: '' }); // Default empty
        if (profile?.role === 'HR Admin') {
            try {
                const { data } = await supabase
                    .from('employee_salaries')
                    .select('base_salary')
                    .eq('employee_id', emp.id)
                    .single();
                if (data) {
                    setEditingEmp(prev => ({ ...prev, salary: data.base_salary }));
                }
            } catch (err) {
                console.error("Could not fetch salary", err);
            }
        }
    };

    const handleUpdateEmployee = async (e) => {
        e.preventDefault();
        setIsEditingSubmitting(true);
        try {
            // Update Core Details
            const { error: empError } = await supabase
                .from('employees')
                .update({
                    first_name: editingEmp.first_name,
                    last_name: editingEmp.last_name,
                    department: editingEmp.department,
                    role: editingEmp.role,
                    status: editingEmp.status
                })
                .eq('id', editingEmp.id);
                
            if (empError) throw empError;

            // Update Salary if HR
            if (profile?.role === 'HR Admin' && editingEmp.salary !== '') {
                const { error: salError } = await supabase
                    .from('employee_salaries')
                    .upsert({
                        employee_id: editingEmp.id,
                        base_salary: parseFloat(editingEmp.salary)
                    });
                if (salError) throw salError;
            }

            alert('Employee updated successfully!');
            setEditingEmp(null);
            fetchEmployees();
        } catch (error) {
            console.error('Error updating employee', error);
            alert(`Failed to update employee: ${error.message}`);
        } finally {
            setIsEditingSubmitting(false);
        }
    };

    const saveTemplate = () => {
        localStorage.setItem('hrms_email_template', emailTemplate);
        setIsTemplateModalOpen(false);
        alert('Email template saved successfully.');
    };

    return (
        <div className="animate-fade-in flex-col" style={{ gap: '1.5rem' }}>
            <div className="flex-between glass-panel" style={{ padding: '1.5rem' }}>
                <div>
                    <h2 style={{ marginBottom: '0.5rem' }}>Employee Directory</h2>
                    <p className="text-muted">Manage core HR records, roles, and employee masters.</p>
                </div>
                <div className="flex-center" style={{ gap: '1rem' }}>
                    {profile?.role === 'HR Admin' && (
                        <>
                            <button className="btn-secondary tooltip" title="Edit Welcome Email Template" onClick={() => setIsTemplateModalOpen(true)}>
                                <Settings size={18} />
                            </button>
                            <button className="btn-primary" onClick={() => setIsAddModalOpen(true)}>
                                <Plus size={18} />
                                Add Employee
                            </button>
                        </>
                    )}
                </div>
            </div>

            <div className="glass-panel" style={{ padding: '1.5rem' }}>
                {/* Toolbar */}
                <div className="flex-between" style={{ marginBottom: '1.5rem' }}>
                    <div className="flex-center" style={{ width: '300px', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)', padding: '0.5rem 1rem', border: '1px solid var(--border-subtle)' }}>
                        <Search size={18} style={{ color: 'var(--text-muted)', marginRight: '0.5rem' }} />
                        <input type="text" placeholder="Search employees..." style={{ background: 'transparent', border: 'none', color: 'var(--text-primary)', width: '100%', outline: 'none' }} />
                    </div>
                    <div className="flex-center" style={{ gap: '1rem' }}>
                        <button className="btn-secondary">Filter by Dept</button>
                        <button className="btn-secondary">Export Data</button>
                    </div>
                </div>

                {/* Table */}
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                            <tr style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                                <th style={{ padding: '1rem', color: 'var(--text-muted)', fontWeight: 500 }}>Employee ID</th>
                                <th style={{ padding: '1rem', color: 'var(--text-muted)', fontWeight: 500 }}>Name</th>
                                <th style={{ padding: '1rem', color: 'var(--text-muted)', fontWeight: 500 }}>Role & Dept</th>
                                <th style={{ padding: '1rem', color: 'var(--text-muted)', fontWeight: 500 }}>Status</th>
                                <th style={{ padding: '1rem', color: 'var(--text-muted)', fontWeight: 500, width: '50px' }}></th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="5" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                                        <Loader2 className="animate-spin" size={24} style={{ margin: '0 auto 1rem auto' }} />
                                        Loading employee directory...
                                    </td>
                                </tr>
                            ) : employees.length === 0 ? (
                                <tr>
                                    <td colSpan="5" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                                        No employees found. Click "Add Employee" to create your first record.
                                    </td>
                                </tr>
                            ) : (
                                employees.map(emp => (
                                    <tr key={emp.id} style={{ borderBottom: '1px solid var(--border-subtle)', transition: 'background var(--transition-fast)' }} onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                                        <td style={{ padding: '1rem', fontWeight: 600 }}>{emp.emp_id}</td>
                                        <td style={{ padding: '1rem' }}>
                                            <div className="flex-center" style={{ justifyContent: 'flex-start', gap: '0.75rem' }}>
                                                <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--brand-primary), var(--brand-accent))', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 'bold' }}>
                                                    {(emp.first_name[0] + emp.last_name[0]).toUpperCase()}
                                                </div>
                                                <span style={{ fontWeight: 500 }}>{emp.first_name} {emp.last_name}</span>
                                            </div>
                                        </td>
                                        <td style={{ padding: '1rem' }}>
                                            <div style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{emp.role}</div>
                                            <div className="text-xs text-muted" style={{ marginTop: '0.25rem' }}>{emp.department}</div>
                                        </td>
                                        <td style={{ padding: '1rem' }}>
                                            <span className={`badge ${emp.status === 'Active' ? 'badge-success' : emp.status === 'On Leave' ? 'badge-info' : 'badge-warning'}`}>
                                                {emp.status}
                                            </span>
                                        </td>
                                        <td style={{ padding: '1rem' }}>
                                            {profile?.role === 'HR Admin' ? (
                                                <button className="btn-secondary tooltip" title="Edit Employee" style={{ padding: '0.4rem 0.8rem', fontSize: '0.875rem' }} onClick={() => openEditModal(emp)}>
                                                    Edit
                                                </button>
                                            ) : (
                                                <button style={{ color: 'var(--text-muted)' }}><MoreVertical size={18} /></button>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Add Employee Modal */}
            {isAddModalOpen && (
                <div className="fixed inset-0 flex-center animate-fade-in" style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', zIndex: 100 }}>
                    <div className="glass-panel" style={{ width: '100%', maxWidth: '500px', padding: '2rem' }}>
                        <div className="flex-between" style={{ marginBottom: '1.5rem' }}>
                            <h3 style={{ margin: 0 }}>Add New Employee</h3>
                            <button className="btn-secondary" onClick={() => setIsAddModalOpen(false)} style={{ padding: '0.4rem' }}><X size={20} /></button>
                        </div>
                        <form onSubmit={handleAddEmployee} className="flex-col" style={{ gap: '1rem' }}>
                            <div className="grid-cols-2" style={{ gap: '1rem' }}>
                                <div>
                                    <label className="input-label">First Name</label>
                                    <input type="text" className="input-field" value={newEmp.firstName} onChange={e => setNewEmp({...newEmp, firstName: e.target.value})} required />
                                </div>
                                <div>
                                    <label className="input-label">Last Name</label>
                                    <input type="text" className="input-field" value={newEmp.lastName} onChange={e => setNewEmp({...newEmp, lastName: e.target.value})} required />
                                </div>
                            </div>
                            <div>
                                <label className="input-label">Personal Email</label>
                                <input type="email" className="input-field" value={newEmp.email} onChange={e => setNewEmp({...newEmp, email: e.target.value})} required />
                            </div>
                            <div className="grid-cols-2" style={{ gap: '1rem' }}>
                                <div>
                                    <label className="input-label">Department</label>
                                    <select className="input-field" value={newEmp.department} onChange={e => setNewEmp({...newEmp, department: e.target.value})} required>
                                        <option value="HR">HR (Human Resources)</option>
                                        <option value="IT">IT (Technology)</option>
                                        <option value="RC">RC (Reception/Admin)</option>
                                        <option value="FN">FN (Finance)</option>
                                        <option value="OP">OP (Operations)</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="input-label">Role</label>
                                    <select className="input-field" value={newEmp.role} onChange={e => setNewEmp({...newEmp, role: e.target.value})} required>
                                        <option value="Employee">Employee</option>
                                        <option value="Manager">Manager</option>
                                        <option value="HR Admin">HR Admin</option>
                                    </select>
                                </div>
                            </div>
                            <div className="flex-center" style={{ gap: '0.5rem', marginTop: '1rem' }}>
                                <button type="button" className="btn-secondary" style={{ flex: 1 }} onClick={() => setIsAddModalOpen(false)}>Cancel</button>
                                <button type="submit" className="btn-primary" style={{ flex: 1 }} disabled={isSubmitting}>
                                    {isSubmitting ? <Loader2 className="animate-spin" size={18} /> : <Mail size={18} />}
                                    Generate & Email Invite
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Email Template Modal */}
            {isTemplateModalOpen && (
                <div className="fixed inset-0 flex-center animate-fade-in" style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', zIndex: 100 }}>
                    <div className="glass-panel" style={{ width: '100%', maxWidth: '600px', padding: '2rem' }}>
                        <div className="flex-between" style={{ marginBottom: '1.5rem' }}>
                            <h3 style={{ margin: 0 }}>Edit Welcome Email Template</h3>
                            <button className="btn-secondary" onClick={() => setIsTemplateModalOpen(false)} style={{ padding: '0.4rem' }}><X size={20} /></button>
                        </div>
                        <div className="text-sm text-muted" style={{ marginBottom: '1rem' }}>
                            Available variables: <code>{'{{first_name}}'}</code>, <code>{'{{emp_id}}'}</code>, <code>{'{{email}}'}</code>, <code>{'{{password}}'}</code>
                        </div>
                        <textarea 
                            className="input-field" 
                            style={{ height: '250px', resize: 'vertical', fontFamily: 'monospace', fontSize: '13px' }}
                            value={emailTemplate}
                            onChange={e => setEmailTemplate(e.target.value)}
                        />
                        <div className="flex-center" style={{ gap: '0.5rem', marginTop: '1.5rem' }}>
                            <button className="btn-secondary" style={{ flex: 1 }} onClick={() => setIsTemplateModalOpen(false)}>Discard</button>
                            <button className="btn-primary" style={{ flex: 1 }} onClick={saveTemplate}>
                                <CheckSquare size={18} />
                                Save Template
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Edit Employee Modal */}
            {editingEmp && (
                <div className="fixed inset-0 flex-center animate-fade-in" style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', zIndex: 100 }}>
                    <div className="glass-panel" style={{ width: '100%', maxWidth: '500px', padding: '2rem' }}>
                        <div className="flex-between" style={{ marginBottom: '1.5rem' }}>
                            <h3 style={{ margin: 0 }}>Edit Employee</h3>
                            <button className="btn-secondary" onClick={() => setEditingEmp(null)} style={{ padding: '0.4rem' }}><X size={20} /></button>
                        </div>
                        <form onSubmit={handleUpdateEmployee} className="flex-col" style={{ gap: '1rem' }}>
                            <div className="grid-cols-2" style={{ gap: '1rem' }}>
                                <div>
                                    <label className="input-label">First Name</label>
                                    <input type="text" className="input-field" value={editingEmp.first_name} onChange={e => setEditingEmp({...editingEmp, first_name: e.target.value})} required />
                                </div>
                                <div>
                                    <label className="input-label">Last Name</label>
                                    <input type="text" className="input-field" value={editingEmp.last_name} onChange={e => setEditingEmp({...editingEmp, last_name: e.target.value})} required />
                                </div>
                            </div>
                            <div className="grid-cols-2" style={{ gap: '1rem' }}>
                                <div>
                                    <label className="input-label">Department</label>
                                    <select className="input-field" value={editingEmp.department} onChange={e => setEditingEmp({...editingEmp, department: e.target.value})} required>
                                        <option value="HR">HR (Human Resources)</option>
                                        <option value="IT">IT (Technology)</option>
                                        <option value="RC">RC (Reception/Admin)</option>
                                        <option value="FN">FN (Finance)</option>
                                        <option value="OP">OP (Operations)</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="input-label">Role</label>
                                    <select className="input-field" value={editingEmp.role} onChange={e => setEditingEmp({...editingEmp, role: e.target.value})} required>
                                        <option value="Employee">Employee</option>
                                        <option value="Manager">Manager</option>
                                        <option value="HR Admin">HR Admin</option>
                                    </select>
                                </div>
                            </div>
                            <div className="grid-cols-2" style={{ gap: '1rem' }}>
                                <div>
                                    <label className="input-label">Status</label>
                                    <select className="input-field" value={editingEmp.status} onChange={e => setEditingEmp({...editingEmp, status: e.target.value})} required>
                                        <option value="Active">Active</option>
                                        <option value="On Leave">On Leave</option>
                                        <option value="Terminated">Terminated</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="input-label">Annual Salary (USD)</label>
                                    <input type="number" className="input-field" placeholder="120000" value={editingEmp.salary || ''} onChange={e => setEditingEmp({...editingEmp, salary: e.target.value})} />
                                </div>
                            </div>
                            <div className="flex-center" style={{ gap: '0.5rem', marginTop: '1rem' }}>
                                <button type="button" className="btn-secondary" style={{ flex: 1 }} onClick={() => setEditingEmp(null)}>Cancel</button>
                                <button type="submit" className="btn-primary" style={{ flex: 1 }} disabled={isEditingSubmitting}>
                                    {isEditingSubmitting ? <Loader2 className="animate-spin" size={18} /> : <CheckSquare size={18} />}
                                    Save Changes
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
