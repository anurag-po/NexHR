import { Target, Construction } from 'lucide-react';

export default function Performance() {
    return (
        <div className="animate-fade-in flex-col" style={{ gap: '1.5rem' }}>
            <div className="flex-between glass-panel" style={{ padding: '1.5rem' }}>
                <div>
                    <h2 style={{ marginBottom: '0.5rem' }}>Performance Management</h2>
                    <p className="text-muted">Track OKRs, continuous feedback, and annual reviews.</p>
                </div>
            </div>

            <div className="glass-panel flex-center flex-col text-muted" style={{ padding: '6rem 2rem', textAlign: 'center', gap: '1.5rem' }}>
                <Construction size={64} style={{ opacity: 0.2 }} />
                <div>
                    <h3 style={{ color: 'var(--text-primary)', marginBottom: '0.5rem' }}>Feature yet to be implemented</h3>
                    <p>The Performance Management module is currently under development.</p>
                </div>
            </div>
        </div>
    );
}
