import { useState } from 'react';
import SessionHistoryModal from './SessionHistoryModal';

export default function ViewModal({ open, record: r, onClose, onEdit, repeatCount = 0, allRecords = [] }) {
  const [historyOpen, setHistoryOpen] = useState(false);

  if (!open || !r) return null;

  const fullName = r.lastName && r.firstName
    ? `${r.lastName}, ${r.firstName}${r.middleInitial ? ' ' + r.middleInitial + '.' : ''}`
    : r.studentName || '—';

  const formattedDate = r.date
    ? new Date(r.date + 'T00:00:00').toLocaleDateString('en-PH', {
        year: 'numeric', month: 'long', day: 'numeric',
      })
    : '—';

  const isRepeat = repeatCount >= 3;

  // Get all sessions for this student from allRecords
  const studentSessions = allRecords.filter(rec => {
    if (r.studentId && rec.studentId) return rec.studentId === r.studentId;
    return rec.lastName?.toLowerCase() === r.lastName?.toLowerCase() &&
           rec.firstName?.toLowerCase() === r.firstName?.toLowerCase();
  });

  return (
    <>
      <div className="modal-overlay open">
        <div className="modal">
          <div className="modal-header">
            <span className="modal-title">Session Record</span>
            <button className="modal-close" onClick={onClose}>&times;</button>
          </div>

          <div className="modal-body">

            {/* REPEAT CONCERN BANNER */}
            {isRepeat && (
              <div style={{
                background: '#FEE2E2', border: '1px solid #FECACA',
                borderRadius: 'var(--radius-sm)', padding: '10px 14px',
                marginBottom: 14, fontSize: '0.82rem', color: '#B91C1C',
                display: 'flex', alignItems: 'center', gap: 8,
              }}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
                  <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
                  <line x1="12" y1="9" x2="12" y2="13"/>
                  <line x1="12" y1="17" x2="12.01" y2="17"/>
                </svg>
                <div>
                  <strong>Repeat Concern Student</strong> — This student has{' '}
                  <strong>{repeatCount} recorded sessions</strong> in the system.
                  Consider priority follow-up.
                </div>
              </div>
            )}

            {/* STATUS PILLS */}
            <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
              <span className={`pill ${r.status?.toLowerCase() ?? 'ongoing'}`}>
                {r.status}
              </span>
              <span className={`pill ${r.referralType?.toLowerCase().replace('by ', '') ?? 'self'}`}>
                {r.referralType}
              </span>
              {r.concernType && (
                <span style={{
                  background: 'var(--gray-100)', borderRadius: 20,
                  padding: '3px 10px', fontSize: '0.72rem',
                  fontWeight: 600, color: 'var(--primary-dark)',
                  border: '1px solid var(--gray-200)',
                }}>
                  {r.concernType}
                </span>
              )}
              {isRepeat && (
                <span style={{
                  background: '#FEE2E2', borderRadius: 20,
                  padding: '3px 10px', fontSize: '0.72rem',
                  fontWeight: 700, color: '#B91C1C',
                  border: '1px solid #FECACA',
                }}>
                  {repeatCount}x Sessions
                </span>
              )}
            </div>

            {/* STUDENT INFO */}
            <div className="section-label">Student Information</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 16px', marginBottom: 16 }}>
              <Field label="Full Name"   value={fullName} />
              <Field label="Student ID"  value={r.studentId} />
              <Field label="Gender"      value={r.gender} />
              <Field label="Grade Level" value={r.gradeLevel} />
              <Field label="Section"     value={r.section} />
            </div>

            {/* SESSION DETAILS */}
            <div className="section-label">Session Details</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 16px', marginBottom: 16 }}>
              <Field label="Date"          value={formattedDate} />
              <Field label="Counselor"     value={r.counselor} />
              <Field label="Referral Type" value={r.referralType} />
              <Field label="Status"        value={r.status} />
            </div>

            {/* CONCERN */}
            <div className="section-label">Concern</div>
            <div style={{ marginBottom: 16 }}>
              {r.concernType && (
                <div style={{
                  fontSize: '0.78rem', fontWeight: 700,
                  color: 'var(--primary-dark)', marginBottom: 6,
                  textTransform: 'uppercase', letterSpacing: '0.05em',
                }}>
                  {r.concernType}
                </div>
              )}
              <div style={{
                fontSize: '0.88rem', color: 'var(--text)',
                background: 'var(--gray-50)', borderRadius: 'var(--radius-sm)',
                padding: '10px 12px', lineHeight: 1.6,
                border: '1px solid var(--gray-200)', minHeight: 48,
              }}>
                {r.concernDescription || r.concern || '—'}
              </div>
            </div>

            {/* NOTES */}
            {r.notes && (
              <>
                <div className="section-label">Counselor Notes</div>
                <div style={{
                  fontSize: '0.88rem', color: 'var(--text)',
                  background: 'var(--gray-50)', borderRadius: 'var(--radius-sm)',
                  padding: '10px 12px', lineHeight: 1.6,
                  border: '1px solid var(--gray-200)', minHeight: 48,
                  marginBottom: 0,
                }}>
                  {r.notes}
                </div>
              </>
            )}

          </div>

          <div className="modal-footer">
            <button className="btn btn-ghost" onClick={onClose}>Close</button>

            {/* SESSION HISTORY BUTTON */}
            <button
              className="btn btn-ghost"
              style={{
                display: 'flex', alignItems: 'center', gap: 6,
                color: 'var(--primary-dark)',
                border: '1.5px solid var(--primary)',
              }}
              onClick={() => setHistoryOpen(true)}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14">
                <circle cx="12" cy="12" r="10"/>
                <polyline points="12 6 12 12 16 14"/>
              </svg>
              Session History
              {studentSessions.length > 0 && (
                <span style={{
                  background: 'var(--primary)', color: '#fff',
                  borderRadius: 20, padding: '0 6px',
                  fontSize: '0.68rem', fontWeight: 700,
                  minWidth: 18, textAlign: 'center',
                }}>
                  {studentSessions.length}
                </span>
              )}
            </button>

            <button className="btn btn-primary" onClick={() => { onClose(); onEdit(r); }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
              </svg>
              Edit Record
            </button>
          </div>
        </div>
      </div>

      {/* SESSION HISTORY MODAL */}
      <SessionHistoryModal
        open={historyOpen}
        onClose={() => setHistoryOpen(false)}
        studentName={fullName}
        sessions={studentSessions}
      />
    </>
  );
}

function Field({ label, value }) {
  return (
    <div>
      <div style={{
        fontSize: '0.7rem', fontWeight: 700,
        color: 'var(--gray-400)', textTransform: 'uppercase',
        letterSpacing: '0.06em', marginBottom: 2,
      }}>
        {label}
      </div>
      <div style={{ fontSize: '0.88rem', color: 'var(--text)', fontWeight: 500 }}>
        {value || '—'}
      </div>
    </div>
  );
}