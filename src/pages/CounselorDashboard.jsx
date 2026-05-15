import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import SidebarLayout from '../layouts/SidebarLayout';

export default function CounselorDashboard() {
  const { records, user } = useApp();
  const navigate = useNavigate();

  const today     = new Date().toISOString().split('T')[0];
  const todayRecs = records.filter(r => r.date === today);
  const ongoing   = records.filter(r => r.status === 'Ongoing').length;
  const closed    = records.filter(r => r.status === 'Closed').length;

  const recentRecords = records.slice(0, 6);

  return (
    <SidebarLayout pageTitle="Dashboard">
      <div className="stats-row">
        {[
          { label: 'Total Records',    val: records.length,   color: 'green',
            icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg> },
          { label: "Today's Sessions", val: todayRecs.length, color: 'blue',
            icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg> },
          { label: 'Ongoing Cases',    val: ongoing,          color: 'yellow',
            icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg> },
          { label: 'Closed Cases',     val: closed,           color: 'green',
            icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="20 6 9 17 4 12"/></svg> },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div className={`stat-card-icon ${s.color}`}>{s.icon}</div>
            <div>
              <div className="stat-card-val">{s.val}</div>
              <div className="stat-card-label">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">Recent Sessions</div>
          <button className="btn btn-primary btn-sm" onClick={() => navigate('/records')}>
            + New Session
          </button>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Student</th>
                <th>Grade</th>
                <th>Section</th>
                <th>Concern</th>
                <th>Referral</th>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {recentRecords.length === 0 ? (
                <tr><td colSpan={7} style={{ textAlign: 'center', color: 'var(--gray-400)', padding: 24 }}>No records yet</td></tr>
              ) : recentRecords.map(r => (
                <tr key={r.id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{r.studentName}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-light)' }}>{r.studentId}</div>
                  </td>
                  <td>{r.gradeLevel}</td>
                  <td>{r.section}</td>
                  <td style={{ maxWidth: 180 }}>
                    <div style={{ fontSize: '0.82rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 160 }}>
                      {r.concern}
                    </div>
                  </td>
                  <td>
                    <span className={`pill ${r.referralType?.toLowerCase().replace('by ', '') ?? 'self'}`}>
                      {r.referralType}
                    </span>
                  </td>
                  <td style={{ fontSize: '0.82rem' }}>
                    {r.date ? new Date(r.date + 'T00:00:00').toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' }) : '—'}
                  </td>
                  <td>
                    <span className={`pill ${r.status?.toLowerCase() ?? 'ongoing'}`}>{r.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </SidebarLayout>
  );
}