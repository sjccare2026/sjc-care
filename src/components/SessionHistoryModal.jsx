import { useMemo } from 'react';

function formatDate(d) {
  if (!d) return '—';
  return new Date(d + 'T00:00:00').toLocaleDateString('en-PH', {
    year: 'numeric', month: 'long', day: 'numeric',
  });
}

function formatDateShort(d) {
  if (!d) return '—';
  return new Date(d + 'T00:00:00').toLocaleDateString('en-PH', {
    month: 'short', day: 'numeric', year: 'numeric',
  });
}

function formatDateTime(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('en-PH', {
    month: 'short', day: 'numeric', year: 'numeric',
    hour: 'numeric', minute: '2-digit', hour12: true,
  });
}

const STATUS_STYLE = {
  Ongoing: { bg: 'rgba(21,101,192,0.15)', text: '#90CAF9' },
  Closed:  { bg: 'rgba(107,33,168,0.15)', text: '#CE93D8' },
};

function StatusPill({ status }) {
  const s = STATUS_STYLE[status] || { bg: 'rgba(156,163,175,0.15)', text: 'var(--text-light)' };
  return (
    <span style={{
      background: s.bg, color: s.text,
      borderRadius: 20, padding: '2px 10px',
      fontSize: '0.72rem', fontWeight: 700,
    }}>
      {status}
    </span>
  );
}

function ConcernChip({ type }) {
  return (
    <span style={{
      background: 'rgba(78,141,62,0.15)',
      color: 'var(--primary)',
      border: '1px solid rgba(78,141,62,0.3)',
      borderRadius: 6, padding: '2px 8px',
      fontSize: '0.72rem', fontWeight: 600,
    }}>
      {type}
    </span>
  );
}

function SectionLabel({ children }) {
  return (
    <div style={{
      fontSize: '0.68rem', fontWeight: 800, textTransform: 'uppercase',
      letterSpacing: '0.08em', color: 'var(--gray-400)',
      marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8,
    }}>
      <div style={{ flex: 1, height: 1, background: 'var(--gray-200)' }} />
      {children}
      <div style={{ flex: 1, height: 1, background: 'var(--gray-200)' }} />
    </div>
  );
}

/* ─── UPDATE HISTORY TIMELINE ─────────────────────────────── */

function ChangeRow({ change }) {
  return (
    <div style={{
      display: 'grid', gridTemplateColumns: '110px 1fr 1fr',
      gap: 6, fontSize: '0.74rem', alignItems: 'start',
      padding: '4px 0',
      borderBottom: '1px solid var(--gray-200)',
    }}>
      <span style={{ color: 'var(--gray-400)', fontWeight: 600 }}>{change.field}</span>
      <span style={{
        color: '#FCA5A5',
        background: 'rgba(185,28,28,0.08)',
        borderRadius: 4, padding: '1px 6px',
        textDecoration: 'line-through',
        wordBreak: 'break-word',
      }}>
        {change.from}
      </span>
      <span style={{
        color: '#86EFAC',
        background: 'rgba(22,163,74,0.08)',
        borderRadius: 4, padding: '1px 6px',
        wordBreak: 'break-word',
      }}>
        {change.to}
      </span>
    </div>
  );
}

function UpdateCard({ entry, index, isLast }) {
  const hasChanges = entry.changes && entry.changes.length > 0;

  return (
    <div style={{ display: 'flex', gap: 16, paddingBottom: isLast ? 0 : 20 }}>
      {/* dot */}
      <div style={{ flexShrink: 0, width: 32, display: 'flex', justifyContent: 'center' }}>
        <div style={{
          width: 12, height: 12, borderRadius: '50%',
          background: isLast ? '#FBBF24' : 'var(--gray-50)',
          border: `2.5px solid ${isLast ? '#FBBF24' : 'var(--gray-400)'}`,
          marginTop: 6, flexShrink: 0, position: 'relative', zIndex: 1,
        }} />
      </div>

      {/* card */}
      <div style={{
        flex: 1,
        background: 'var(--gray-50)',
        border: `1px solid ${isLast ? 'rgba(251,191,36,0.3)' : 'var(--gray-200)'}`,
        borderRadius: 10, padding: '12px 14px',
        boxShadow: isLast ? '0 2px 8px rgba(251,191,36,0.1)' : 'none',
      }}>
        {/* header */}
        <div style={{
          display: 'flex', justifyContent: 'space-between',
          alignItems: 'center', marginBottom: 8, gap: 6, flexWrap: 'wrap',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            {isLast && (
              <span style={{
                background: 'rgba(251,191,36,0.15)', color: '#FCD34D',
                borderRadius: 4, padding: '1px 7px',
                fontSize: '0.65rem', fontWeight: 700,
              }}>LATEST EDIT</span>
            )}
            <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text)' }}>
              Edit #{index + 1}
            </span>
          </div>
          <StatusPill status={entry.status} />
        </div>

        {/* timestamp */}
        <div style={{
          fontSize: '0.74rem', color: 'var(--text-light)',
          marginBottom: 10, display: 'flex', alignItems: 'center', gap: 4,
        }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="11" height="11">
            <circle cx="12" cy="12" r="10"/>
            <polyline points="12 6 12 12 16 14"/>
          </svg>
          {formatDateTime(entry.editedAt)}
        </div>

        {/* changes table */}
        {hasChanges ? (
          <div style={{ marginBottom: entry.notes ? 10 : 0 }}>
            <div style={{
              display: 'grid', gridTemplateColumns: '110px 1fr 1fr',
              gap: 6, fontSize: '0.65rem', fontWeight: 700,
              textTransform: 'uppercase', letterSpacing: '0.05em',
              color: 'var(--gray-400)', marginBottom: 4,
            }}>
              <span>Field</span>
              <span>Before</span>
              <span>After</span>
            </div>
            {entry.changes.map((c, i) => (
              <ChangeRow key={i} change={c} />
            ))}
          </div>
        ) : (
          <div style={{
            fontSize: '0.76rem', color: 'var(--gray-400)',
            fontStyle: 'italic', marginBottom: entry.notes ? 8 : 0,
          }}>
            No tracked field changes.
          </div>
        )}

        {/* notes snapshot */}
        {entry.notes && (
          <div style={{
            fontSize: '0.76rem', color: 'var(--text-light)',
            background: 'var(--gray-100)',
            borderRadius: 6, padding: '7px 10px',
            borderLeft: '3px solid #FBBF24',
            lineHeight: 1.5, marginTop: hasChanges ? 10 : 0,
          }}>
            <span style={{
              fontWeight: 700, color: '#FBBF24',
              fontSize: '0.68rem', textTransform: 'uppercase',
              letterSpacing: '0.04em',
            }}>
              Notes at edit:{' '}
            </span>
            {entry.notes}
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── MAIN MODAL ──────────────────────────────────────────── */

export default function SessionHistoryModal({ open, onClose, studentName, sessions = [] }) {
  if (!open) return null;

  const sorted = useMemo(() =>
    [...sessions].sort((a, b) => (a.date || '').localeCompare(b.date || '')),
  [sessions]);

  // Collect ALL update history entries across all sessions, sorted oldest→newest
  const allUpdates = useMemo(() => {
    const entries = [];
    sorted.forEach(s => {
      if (Array.isArray(s.updateHistory)) {
        s.updateHistory.forEach(u => entries.push({ ...u, sessionId: s.id }));
      }
    });
    return entries.sort((a, b) => (a.editedAt || '').localeCompare(b.editedAt || ''));
  }, [sorted]);

  const total     = sorted.length;
  const firstSeen = sorted[0]?.date ? formatDateShort(sorted[0].date) : '—';
  const lastSeen  = sorted[sorted.length - 1]?.date ? formatDateShort(sorted[sorted.length - 1].date) : '—';
  const isRepeat  = total >= 3;

  const topConcern = useMemo(() => {
    const map = {};
    sorted.forEach(s => {
      if (s.concernType) map[s.concernType] = (map[s.concernType] || 0) + 1;
    });
    return Object.entries(map).sort((a, b) => b[1] - a[1])[0]?.[0] || '—';
  }, [sorted]);

  return (
    <div
      className="modal-overlay open"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="modal" style={{ maxWidth: 580, width: '100%' }}>

        {/* ── HEADER ── */}
        <div className="modal-header" style={{ paddingBottom: 14 }}>
          <div>
            <span style={{
              display: 'block',
              fontSize: '1.15rem',
              fontWeight: 800,
              color: 'var(--text)',
              letterSpacing: '-0.01em',
              lineHeight: 1.2,
            }}>
              Session History
            </span>
            <span style={{
              display: 'block',
              fontSize: '0.95rem',
              fontWeight: 700,
              color: 'var(--primary)',
              marginTop: 3,
              letterSpacing: '-0.01em',
            }}>
              {studentName}
            </span>
          </div>
          <button className="modal-close" onClick={onClose}>&times;</button>
        </div>

        <div className="modal-body" style={{ padding: '0 24px 24px' }}>

          {/* ── REPEAT CONCERN BANNER ── */}
          {isRepeat && (
            <div style={{
              background: 'rgba(185,28,28,0.12)',
              border: '1px solid rgba(185,28,28,0.3)',
              borderRadius: 8, padding: '10px 14px',
              marginBottom: 16, fontSize: '0.82rem', color: '#FCA5A5',
              display: 'flex', alignItems: 'flex-start', gap: 8,
            }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
                width="16" height="16" style={{ flexShrink: 0, marginTop: 1 }}>
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
                <line x1="12" y1="9" x2="12" y2="13"/>
                <line x1="12" y1="17" x2="12.01" y2="17"/>
              </svg>
              <div>
                <strong>Repeat Concern Student</strong> — {total} sessions recorded.
                Consider priority follow-up or referral to a higher support level.
              </div>
            </div>
          )}

          {/* ── SUMMARY CARDS ── */}
          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)',
            gap: 8, marginBottom: 24,
          }}>
            {[
              { label: 'Total Sessions', value: total,      highlight: isRepeat },
              { label: 'First Seen',     value: firstSeen },
              { label: 'Last Seen',      value: lastSeen },
              { label: 'Top Concern',    value: topConcern },
            ].map(({ label, value, highlight }) => (
              <div key={label} style={{
                background: highlight ? 'rgba(251,191,36,0.1)' : 'var(--gray-50)',
                border: `1px solid ${highlight ? 'rgba(251,191,36,0.3)' : 'var(--gray-200)'}`,
                borderRadius: 8, padding: '10px 10px 8px',
                textAlign: 'center',
              }}>
                <div style={{
                  fontSize: '1rem', fontWeight: 700,
                  color: highlight ? '#FCD34D' : 'var(--primary)',
                  lineHeight: 1.2, marginBottom: 4,
                  wordBreak: 'break-word',
                }}>
                  {value}
                </div>
                <div style={{
                  fontSize: '0.65rem', fontWeight: 600,
                  color: 'var(--gray-400)', textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                }}>
                  {label}
                </div>
              </div>
            ))}
          </div>

          {/* ════════════════════════════════════════
              TIMELINE 1 — SESSIONS
          ════════════════════════════════════════ */}
          <SectionLabel>Sessions — Oldest to Most Recent</SectionLabel>

          {sorted.length === 0 ? (
            <div style={{ textAlign: 'center', color: 'var(--gray-400)', padding: '24px 0', fontSize: '0.88rem' }}>
              No sessions found.
            </div>
          ) : (
            <div style={{ position: 'relative', marginBottom: 32 }}>
              {/* vertical line */}
              <div style={{
                position: 'absolute', left: 15, top: 8, bottom: 8, width: 2,
                background: 'var(--gray-200)', borderRadius: 2,
              }} />

              <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                {sorted.map((s, i) => {
                  const isFirst = i === 0;
                  const isLast  = i === sorted.length - 1;

                  return (
                    <div key={s.id || i} style={{
                      display: 'flex', gap: 16,
                      paddingBottom: isLast ? 0 : 20,
                    }}>
                      {/* dot */}
                      <div style={{ flexShrink: 0, width: 32, display: 'flex', justifyContent: 'center' }}>
                        <div style={{
                          width: 14, height: 14, borderRadius: '50%',
                          background: isLast ? 'var(--primary)' : 'var(--gray-50)',
                          border: `2.5px solid ${isLast ? 'var(--primary)' : 'var(--gray-400)'}`,
                          marginTop: 6, flexShrink: 0, position: 'relative', zIndex: 1,
                        }} />
                      </div>

                      {/* card */}
                      <div style={{
                        flex: 1,
                        background: 'var(--gray-50)',
                        border: '1px solid var(--gray-200)',
                        borderRadius: 10, padding: '12px 14px',
                        boxShadow: isLast ? '0 2px 8px rgba(0,0,0,0.15)' : 'none',
                      }}>
                        {/* card header */}
                        <div style={{
                          display: 'flex', justifyContent: 'space-between',
                          alignItems: 'center', marginBottom: 8, gap: 6, flexWrap: 'wrap',
                        }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            {isFirst && (
                              <span style={{
                                background: 'rgba(22,163,74,0.15)', color: '#4ADE80',
                                borderRadius: 4, padding: '1px 7px',
                                fontSize: '0.65rem', fontWeight: 700,
                              }}>FIRST</span>
                            )}
                            {isLast && !isFirst && (
                              <span style={{
                                background: 'rgba(78,141,62,0.2)', color: 'var(--primary)',
                                borderRadius: 4, padding: '1px 7px',
                                fontSize: '0.65rem', fontWeight: 700,
                              }}>LATEST</span>
                            )}
                            <span style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text)' }}>
                              Session {i + 1}
                            </span>
                          </div>
                          <StatusPill status={s.status} />
                        </div>

                        {/* meta row */}
                        <div style={{
                          fontSize: '0.75rem', color: 'var(--text-light)',
                          marginBottom: 10, display: 'flex', gap: 12, flexWrap: 'wrap',
                        }}>
                          <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="11" height="11">
                              <rect x="3" y="4" width="18" height="18" rx="2"/>
                              <line x1="16" y1="2" x2="16" y2="6"/>
                              <line x1="8" y1="2" x2="8" y2="6"/>
                              <line x1="3" y1="10" x2="21" y2="10"/>
                            </svg>
                            {formatDate(s.date)}
                          </span>
                          {s.counselor && (
                            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="11" height="11">
                                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                                <circle cx="12" cy="7" r="4"/>
                              </svg>
                              {s.counselor}
                            </span>
                          )}
                          {s.referralType && (
                            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="11" height="11">
                                <polyline points="15 3 21 3 21 9"/>
                                <path d="M21 3L9 15"/>
                                <path d="M9 3H3v18h18v-6"/>
                              </svg>
                              {s.referralType}
                            </span>
                          )}
                        </div>

                        {s.concernType && (
                          <div style={{ marginBottom: 8 }}>
                            <ConcernChip type={s.concernType} />
                          </div>
                        )}

                        {(s.concernDescription || s.concern) && (
                          <div style={{
                            fontSize: '0.8rem', color: 'var(--text)',
                            lineHeight: 1.5, marginBottom: s.notes ? 8 : 0,
                          }}>
                            {s.concernDescription || s.concern}
                          </div>
                        )}

                        {s.notes && (
                          <div style={{
                            fontSize: '0.76rem', color: 'var(--text-light)',
                            background: 'var(--gray-100)',
                            borderRadius: 6, padding: '7px 10px',
                            borderLeft: '3px solid var(--primary)',
                            lineHeight: 1.5,
                          }}>
                            <span style={{
                              fontWeight: 700, color: 'var(--primary)',
                              fontSize: '0.68rem', textTransform: 'uppercase',
                              letterSpacing: '0.04em',
                            }}>
                              Notes:{' '}
                            </span>
                            {s.notes}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ════════════════════════════════════════
              TIMELINE 2 — UPDATE HISTORY
          ════════════════════════════════════════ */}
          <SectionLabel>Edit History — Oldest to Most Recent</SectionLabel>

          {allUpdates.length === 0 ? (
            <div style={{
              textAlign: 'center', color: 'var(--gray-400)',
              padding: '20px 0', fontSize: '0.82rem', fontStyle: 'italic',
            }}>
              No edits recorded yet. Updates will appear here after a record is saved.
            </div>
          ) : (
            <div style={{ position: 'relative' }}>
              {/* vertical line */}
              <div style={{
                position: 'absolute', left: 15, top: 8, bottom: 8, width: 2,
                background: 'var(--gray-200)', borderRadius: 2,
              }} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                {allUpdates.map((entry, i) => (
                  <UpdateCard
                    key={i}
                    entry={entry}
                    index={i}
                    isLast={i === allUpdates.length - 1}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}