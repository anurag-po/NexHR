import { Briefcase, Construction } from 'lucide-react';

export default function Recruitment() {
    return (
        <div className="animate-fade-in flex-col" style={{ gap: '1.5rem' }}>
            <div className="flex-between glass-panel" style={{ padding: '1.5rem' }}>
                <div>
                    <h2 style={{ marginBottom: '0.5rem' }}>Recruitment (ATS)</h2>
                    <p className="text-muted">Manage job postings, applicant tracking, and hiring pipelines.</p>
                </div>
            </div>

            <div className="glass-panel flex-center flex-col text-muted" style={{ padding: '6rem 2rem', textAlign: 'center', gap: '1.5rem' }}>
                <Construction size={64} style={{ opacity: 0.2 }} />
                <div>
                    <h3 style={{ color: 'var(--text-primary)', marginBottom: '0.5rem' }}>Feature yet to be implemented</h3>
                    <p>The Applicant Tracking System is currently under development.</p>
                </div>
            </div>
        </div>
    );
}
