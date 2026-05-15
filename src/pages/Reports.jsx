import { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import SidebarLayout from '../layouts/SidebarLayout';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, LineChart, Line, CartesianGrid,
} from 'recharts';

const COLORS = ['#4CAF50','#E8C861','#2196F3','#D32F2F','#8B5CF6','#16a085','#F97316','#EC4899'];

function countBy(items, key) {
  const map = {};
  items.forEach(r => {
    const v = r[key] || 'Unknown';
    map[v] = (map[v] || 0) + 1;
  });
  return Object.entries(map)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);
}

function last7Days() {
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().split('T')[0]);
  }
  return days;
}

function shortDate(d) {
  return new Date(d + 'T00:00:00').toLocaleDateString('en-PH', {
    month: 'short', day: 'numeric',
  });
}

export default function Reports() {
  const { records, appointments } = useApp();

  // ── COMBINED dataset: records + appointments treated as sessions ──
  // Appointments mapped to a common shape for shared charts
  const apptAsSessions = useMemo(() => appointments.map(a => ({
    date:        a.date,
    counselor:   a.counselorName || 'Unknown',
    status:      a.status,
    gradeLevel:  null,   // appointments don't have grade
    section:     null,
    referralType: 'Appointment',
    _source:     'appointment',
  })), [appointments]);

  const allSessions = useMemo(() => [
    ...records.map(r => ({ ...r, _source: 'record' })),
    ...apptAsSessions,
  ], [records, apptAsSessions]);

  // ── STAT CARD values ──
  const week0 = last7Days()[0];

  const totalRecords       = records.length;
  const totalAppointments  = appointments.length;
  const ongoingRecords     = records.filter(r => r.status === 'Ongoing').length;
  const pendingAppts       = appointments.filter(a => a.status === 'Pending').length;
  const closedRecords      = records.filter(r => r.status === 'Closed').length;
  const doneAppts          = appointments.filter(a => a.status === 'Done').length;
  const thisWeekAll        = allSessions.filter(s => s.date >= week0).length;

  // ── CHARTS ──

  // Status breakdown — records + appointments combined
  const statusData = useMemo(() => {
    const map = {};
    records.forEach(r => {
      const k = r.status || 'Unknown';
      map[k] = (map[k] || 0) + 1;
    });
    appointments.forEach(a => {
      const k = a.status || 'Unknown';
      map[k] = (map[k] || 0) + 1;
    });
    return Object.entries(map).map(([name, count]) => ({ name, count }));
  }, [records, appointments]);

  // 7-day trend — records + appointments combined
  const trendData = useMemo(() => {
    const days = last7Days();
    return days.map(d => ({
      date:         shortDate(d),
      Records:      records.filter(r => r.date === d).length,
      Appointments: appointments.filter(a => a.date === d).length,
    }));
  }, [records, appointments]);

  // Cases per counselor — records use r.counselor, appointments use a.counselorName
  const counselorData = useMemo(() => {
    const map = {};
    records.forEach(r => {
      const k = r.counselor || 'Unassigned';
      map[k] = (map[k] || 0) + 1;
    });
    appointments.forEach(a => {
      const k = a.counselorName || 'Unassigned';
      map[k] = (map[k] || 0) + 1;
    });
    return Object.entries(map)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  }, [records, appointments]);

  // Grade level — records only (appointments don't have grade)
  const gradeData    = useMemo(() => countBy(records, 'gradeLevel'), [records]);

  // Section — records only
  const sectionData  = useMemo(() => countBy(records, 'section').slice(0, 10), [records]);

  // Referral type — records only + appointment count as "Appointment" type
  const referralData = useMemo(() => {
    const map = {};
    records.forEach(r => {
      const k = r.referralType || 'Unknown';
      map[k] = (map[k] || 0) + 1;
    });
    if (appointments.length > 0) {
      map['Appointment'] = (map['Appointment'] || 0) + appointments.length;
    }
    return Object.entries(map)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  }, [records, appointments]);

  // Appointment status breakdown
  const apptStatusData = useMemo(() => countBy(appointments, 'status'), [appointments]);

  const hasData = records.length > 0 || appointments.length > 0;

  if (!hasData) {
    return (
      <SidebarLayout pageTitle="Reports & Analytics">
        <div className="empty-state">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <line x1="18" y1="20" x2="18" y2="10"/>
            <line x1="12" y1="20" x2="12" y2="4"/>
            <line x1="6"  y1="20" x2="6"  y2="14"/>
          </svg>
          <p>Add counseling records or appointments to see analytics here.</p>
        </div>
      </SidebarLayout>
    );
  }

  return (
    <SidebarLayout pageTitle="Reports & Analytics">

      {/* ── STAT CARDS ── */}
      <div className="stats-row" style={{ gridTemplateColumns: 'repeat(4, 1fr)', marginBottom: 20 }}>
        {[
          {
            label: 'Total Sessions',
            val:   totalRecords,
            sub:   `+ ${totalAppointments} appointments`,
            color: 'green',
            icon:  <><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></>,
          },
          {
            label: 'Ongoing / Pending',
            val:   ongoingRecords + pendingAppts,
            sub:   `${ongoingRecords} records · ${pendingAppts} appts`,
            color: 'yellow',
            icon:  <><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></>,
          },
          {
            label: 'Closed / Done',
            val:   closedRecords + doneAppts,
            sub:   `${closedRecords} records · ${doneAppts} appts`,
            color: 'green',
            icon:  <><polyline points="20 6 9 17 4 12"/></>,
          },
          {
            label: 'This Week',
            val:   thisWeekAll,
            sub:   'records + appointments',
            color: 'blue',
            icon:  <><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></>,
          },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div className={`stat-card-icon ${s.color}`}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                {s.icon}
              </svg>
            </div>
            <div>
              <div className="stat-card-val">{s.val}</div>
              <div className="stat-card-label">{s.label}</div>
              {s.sub && (
                <div style={{ fontSize: '0.7rem', color: 'var(--text-light)', marginTop: 2 }}>
                  {s.sub}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* ── 7-DAY TREND (records + appointments stacked) ── */}
      <div className="chart-card">
        <div className="chart-title">7-Day Trend — Records & Appointments</div>
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={trendData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6"/>
            <XAxis dataKey="date" tick={{ fontSize: 11 }}/>
            <YAxis allowDecimals={false} tick={{ fontSize: 11 }}/>
            <Tooltip/>
            <Legend iconSize={10} wrapperStyle={{ fontSize: 11 }}/>
            <Line
              type="monotone" dataKey="Records"
              stroke="#4CAF50" strokeWidth={2.5}
              dot={{ fill: '#4CAF50', r: 4 }}
            />
            <Line
              type="monotone" dataKey="Appointments"
              stroke="#2196F3" strokeWidth={2.5}
              dot={{ fill: '#2196F3', r: 4 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* ── STATUS + APPOINTMENT STATUS ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
        <div className="chart-card" style={{ marginBottom: 0 }}>
          <div className="chart-title">Session Status (Records + Appointments)</div>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={statusData} dataKey="count" nameKey="name"
                cx="50%" cy="50%" outerRadius={70} label>
                {statusData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]}/>)}
              </Pie>
              <Legend iconSize={10} wrapperStyle={{ fontSize: 11 }}/>
              <Tooltip/>
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card" style={{ marginBottom: 0 }}>
          <div className="chart-title">By Referral Type (incl. Appointments)</div>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={referralData} dataKey="count" nameKey="name"
                cx="50%" cy="50%" outerRadius={70} label>
                {referralData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]}/>)}
              </Pie>
              <Legend iconSize={10} wrapperStyle={{ fontSize: 11 }}/>
              <Tooltip/>
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ── CASES PER COUNSELOR (records + appointments) ── */}
      <div className="chart-card">
        <div className="chart-title">Cases per Counselor (Records + Appointments)</div>
        <ResponsiveContainer width="100%" height={Math.max(counselorData.length * 48 + 40, 120)}>
          <BarChart data={counselorData} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" horizontal={false}/>
            <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }}/>
            <YAxis
              dataKey="name" type="category" width={180}
              tick={{ fontSize: 11 }}
              tickFormatter={n => n.length > 22 ? n.slice(0, 22) + '…' : n}
            />
            <Tooltip/>
            <Bar dataKey="count" radius={[0,4,4,0]} name="Cases">
              {counselorData.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]}/>
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* ── GRADE LEVEL (records only) ── */}
      {gradeData.length > 0 && (
        <div className="chart-card">
          <div className="chart-title">Sessions by Grade Level</div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={gradeData}>
              <XAxis dataKey="name" tick={{ fontSize: 11 }}/>
              <YAxis allowDecimals={false} tick={{ fontSize: 11 }}/>
              <Tooltip/>
              <Bar dataKey="count" fill="#4CAF50" radius={[4,4,0,0]} name="Sessions"/>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* ── SECTION TOP 10 (records only) ── */}
      {sectionData.length > 0 && (
        <div className="chart-card">
          <div className="chart-title">Sessions by Section (Top 10)</div>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={sectionData} layout="vertical">
              <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }}/>
              <YAxis dataKey="name" type="category" width={130} tick={{ fontSize: 10 }}/>
              <Tooltip/>
              <Bar dataKey="count" fill="#E8C861" radius={[0,4,4,0]} name="Sessions"/>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* ── APPOINTMENT STATUS BREAKDOWN ── */}
      {apptStatusData.length > 0 && (
        <div className="chart-card">
          <div className="chart-title">Appointment Status Breakdown</div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={apptStatusData}>
              <XAxis dataKey="name" tick={{ fontSize: 11 }}/>
              <YAxis allowDecimals={false} tick={{ fontSize: 11 }}/>
              <Tooltip/>
              <Bar dataKey="count" radius={[4,4,0,0]} name="Appointments">
                {apptStatusData.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]}/>
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

    </SidebarLayout>
  );
}