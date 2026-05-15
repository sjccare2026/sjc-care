import { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import SidebarLayout from '../layouts/SidebarLayout';
import { useNavigate } from 'react-router-dom';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from 'recharts';

const COLORS = ['#4CAF50','#F59E0B','#2196F3','#D32F2F','#8B5CF6'];

function last7Days() {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return d.toISOString().split('T')[0];
  });
}

const STATUS_COLORS = {
  'Pending':           { bg: '#FEF3C7', color: '#92400E', border: '#FCD34D' },
  'Confirmed':         { bg: '#D1FAE5', color: '#065F46', border: '#6EE7B7' },
  'Done':              { bg: '#E0E7FF', color: '#3730A3', border: '#A5B4FC' },
  'Cancelled':         { bg: '#FEE2E2', color: '#B91C1C', border: '#FCA5A5' },
  'To be followed-up': { bg: '#FEF9C3', color: '#854D0E', border: '#FDE047' },
};

function StatusPill({ status }) {
  const s = STATUS_COLORS[status] ?? STATUS_COLORS['Pending'];
  return (
    <span style={{
      background: s.bg, color: s.color,
      border: `1px solid ${s.border}`,
      borderRadius: 20, padding: '3px 10px',
      fontSize: '0.72rem', fontWeight: 700, whiteSpace: 'nowrap',
    }}>
      {status}
    </span>
  );
}

export default function AdminDashboard() {
  const { records, notifications } = useApp();
  const navigate = useNavigate();

  const today     = new Date().toISOString().split('T')[0];
  const todayRecs = records.filter(r => r.date === today);
  const ongoing   = records.filter(r => r.status === 'Ongoing').length;
  const closed    = records.filter(r => r.status === 'Closed').length;
  const thisWeek  = records.filter(r => r.date >= last7Days()[0]).length;

  // Today's appointments from notifications
  const todayAppointments = notifications.filter(n => n.type === 'today');

  const trendData = useMemo(() => last7Days().map(d => ({
    date:  new Date(d + 'T00:00:00').toLocaleDateString('en-PH', { month: 'short', day: 'numeric' }),
    count: records.filter(r => r.date === d).length,
  })), [records]);

  const referralData = useMemo(() => {
    const map = {};
    records.forEach(r => { const v = r.referralType || 'Unknown'; map[v] = (map[v] || 0) + 1; });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [records]);

  const gradeData = useMemo(() => {
    const map = {};
    records.forEach(r => { const v = r.gradeLevel || 'Unknown'; map[v] = (map[v] || 0) + 1; });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [records]);

  const recentRecords = records.slice(0, 8);

  return (
    <SidebarLayout pageTitle="Dashboard">

      {/* STAT CARDS */}
      <div className="stats-row">
        {[
          { label: 'Total Records',    val: records.length,  color: 'green',
            icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg> },
          { label: "Today's Sessions", val: todayRecs.length, color: 'blue',
            icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg> },
          { label: 'Ongoing Cases',    val: ongoing,          color: 'yellow',
            icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg> },
          { label: 'Closed Cases',     val: closed,           color: 'green',
            icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="20 6 9 17 4 12"/></svg> },
          { label: 'This Week',        val: thisWeek,         color: 'blue',
            icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg> },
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

      {/* TODAY'S APPOINTMENTS WIDGET */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-header">
          <div className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{
              background: '#DCFCE7', color: '#166534',
              borderRadius: 6, padding: '2px 10px',
              fontSize: '0.72rem', fontWeight: 700,
            }}>
              TODAY
            </span>
            Appointments —&nbsp;
            {new Date().toLocaleDateString('en-PH', { weekday: 'long', month: 'long', day: 'numeric' })}
          </div>
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => navigate('/appointments')}
          >
            View All
          </button>
        </div>

        {todayAppointments.length === 0 ? (
          <div className="empty-state" style={{ padding: '24px 0' }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ width: 36, height: 36, marginBottom: 8, opacity: 0.35 }}>
              <rect x="3" y="4" width="18" height="18" rx="2"/>
              <line x1="16" y1="2" x2="16" y2="6"/>
              <line x1="8"  y1="2" x2="8"  y2="6"/>
              <line x1="3"  y1="10" x2="21" y2="10"/>
            </svg>
            <p>No appointments scheduled for today.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Time</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {todayAppointments.map(n => {
                  // Parse "Today's appointment: NAME at TIME"
                  const match = n.message.match(/Today's appointment: (.+) at (.+)/);
                  const name  = match?.[1] ?? '—';
                  const time  = match?.[2] ?? '—';
                  return (
                    <tr key={n.id}>
                      <td style={{ fontWeight: 600 }}>{name}</td>
                      <td style={{ fontSize: '0.82rem' }}>{time}</td>
                      <td><StatusPill status="Confirmed" /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* CHARTS ROW */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 20, marginBottom: 20 }}>
        <div className="chart-card">
          <div className="chart-title">7-Day Session Trend</div>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6"/>
              <XAxis dataKey="date" tick={{ fontSize: 11 }}/>
              <YAxis allowDecimals={false} tick={{ fontSize: 11 }}/>
              <Tooltip/>
              <Line type="monotone" dataKey="count" stroke="#4CAF50" strokeWidth={2.5} dot={{ fill: '#4CAF50', r: 4 }} name="Sessions"/>
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="chart-card">
          <div className="chart-title">By Referral Type</div>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={referralData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70}>
                {referralData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]}/>)}
              </Pie>
              <Legend iconSize={10} wrapperStyle={{ fontSize: 11 }}/>
              <Tooltip/>
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* GRADE LEVEL + RECENT TABLE */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 20 }}>
        <div className="chart-card" style={{ marginBottom: 0 }}>
          <div className="chart-title">By Grade Level</div>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={gradeData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70}>
                {gradeData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]}/>)}
              </Pie>
              <Legend iconSize={10} wrapperStyle={{ fontSize: 11 }}/>
              <Tooltip/>
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="card" style={{ marginBottom: 0 }}>
          <div className="card-header">
            <div className="card-title">Recent Sessions</div>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Student</th><th>Grade</th><th>Section</th>
                  <th>Referral</th><th>Date</th><th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentRecords.length === 0 ? (
                  <tr><td colSpan={6} style={{ textAlign: 'center', color: 'var(--gray-400)', padding: 24 }}>No records yet</td></tr>
                ) : recentRecords.map(r => (
                  <tr key={r.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{r.studentName}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-light)' }}>{r.studentId}</div>
                    </td>
                    <td>{r.gradeLevel}</td>
                    <td>{r.section}</td>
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
      </div>

    </SidebarLayout>
  );
}