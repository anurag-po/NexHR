import { Receipt, Construction } from 'lucide-react';

export default function Expenses() {
    return (
        <div className="animate-fade-in flex-col" style={{ gap: '1.5rem' }}>
            <div className="flex-between glass-panel" style={{ padding: '1.5rem' }}>
                <div>
                    <h2 style={{ marginBottom: '0.5rem' }}>Corporate Expenses</h2>
                    <p className="text-muted">Submit and track your business reimbursements.</p>
                </div>
            </div>

            <div className="glass-panel flex-center flex-col text-muted" style={{ padding: '6rem 2rem', textAlign: 'center', gap: '1.5rem' }}>
                <Construction size={64} style={{ opacity: 0.2 }} />
                <div>
                    <h3 style={{ color: 'var(--text-primary)', marginBottom: '0.5rem' }}>Feature yet to be implemented</h3>
                    <p>The Expenses module is currently under development.</p>
                </div>
            </div>
        </div>
    );
}
