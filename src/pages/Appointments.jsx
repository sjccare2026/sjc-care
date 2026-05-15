import { useState, useEffect } from 'react';
import SidebarLayout from '../layouts/SidebarLayout';
import { useToast, Toast } from '../components/Toast';
import {
  fetchAppointments, insertAppointment,
  patchAppointment, removeAppointment,
  fetchCounselors, sendAppointmentEmail,
} from '../services/appointmentService';
import { GRADE_LEVELS, SECTIONS } from '../constants/records';

const STATUSES = ['Pending', 'Confirmed', 'Done', 'Cancelled', 'To be followed-up'];

const STATUS_COLORS = {
  'Pending':           { bg: '#FEF3C7', color: '#92400E', border: '#FCD34D' },
  'Confirmed':         { bg: '#D1FAE5', color: '#065F46', border: '#6EE7B7' },
  'Done':              { bg: '#E0E7FF', color: '#3730A3', border: '#A5B4FC' },
  'Cancelled':         { bg: '#FEE2E2', color: '#B91C1C', border: '#FCA5A5' },
  'To be followed-up': { bg: '#FEF9C3', color: '#854D0E', border: '#FDE047' },
};

const EMPTY = {
  studentName:  '',
  studentEmail: '',
  gradeLevel:   '',
  section:      '',
  counselorId:  '',
  counselorName:'',
  date:         '',
  time:         '',
  purpose:      '',
  status:       'Pending',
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

export default function Appointments() {
  const { toast, showToast } = useToast();

  const [appointments, setAppointments] = useState([]);
  const [counselors,   setCounselors]   = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [modalOpen,    setModalOpen]    = useState(false);
  const [editTarget,   setEditTarget]   = useState(null);
  const [delTarget,    setDelTarget]    = useState(null);
  const [form,         setForm]         = useState(EMPTY);
  const [errors,       setErrors]       = useState({});
  const [saving,       setSaving]       = useState(false);
  const [filterStatus, setFilterStatus] = useState('');

  useEffect(() => {
    Promise.all([fetchAppointments(), fetchCounselors()]).then(([a, c]) => {
      setAppointments(a.data);
      setCounselors(c.data);
      setLoading(false);
    });
  }, []);

  const set = (k, v) => setForm(f => {
    const next = { ...f, [k]: v };
    if (k === 'counselorId') {
      const found = counselors.find(c => c.id === v);
      next.counselorName = found?.name ?? '';
    }
    // Reset section when grade changes
    if (k === 'gradeLevel') next.section = '';
    return next;
  });

  const validate = () => {
    const e = {};
    if (!form.studentName.trim()) e.studentName = true;
    if (!form.counselorId)        e.counselorId = true;
    if (!form.date)               e.date        = true;
    if (!form.time)               e.time        = true;
    if (!form.purpose.trim())     e.purpose     = true;
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const openAdd = () => {
    setForm({ ...EMPTY, date: new Date().toISOString().split('T')[0] });
    setErrors({});
    setEditTarget(null);
    setModalOpen(true);
  };

  const openEdit = (a) => {
    setForm({
      studentName:   a.studentName,
      studentEmail:  a.studentEmail ?? '',
      gradeLevel:    a.gradeLevel ?? '',
      section:       a.section ?? '',
      counselorId:   a.counselorId,
      counselorName: a.counselorName,
      date:          a.date,
      time:          a.time,
      purpose:       a.purpose,
      status:        a.status,
    });
    setErrors({});
    setEditTarget(a);
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!validate()) return;
    setSaving(true);

    const counselor = counselors.find(c => c.id === form.counselorId);

    if (editTarget) {
      const { data, error } = await patchAppointment(editTarget.id, form);
      if (error) { showToast('Failed to update.', 'error'); setSaving(false); return; }
      setAppointments(prev => prev.map(a => a.id === editTarget.id ? data : a));
      showToast('Appointment updated!');

      if (counselor && form.status !== editTarget.status) {
        await sendAppointmentEmail({
          counselorEmail: counselor.email,
          counselorName:  counselor.name,
          studentName:    form.studentName,
          studentEmail:   form.studentEmail ?? '',
          date:           form.date,
          time:           form.time,
          purpose:        form.purpose,
          status:         form.status,
        });
      }
    } else {
      const { data, error } = await insertAppointment(form);
      if (error) { showToast('Failed to create.', 'error'); setSaving(false); return; }
      setAppointments(prev => [data, ...prev]);
      showToast('Appointment created!');

      if (counselor) {
        await sendAppointmentEmail({
          counselorEmail: counselor.email,
          counselorName:  counselor.name,
          studentName:    form.studentName,
          studentEmail:   form.studentEmail ?? '',
          date:           form.date,
          time:           form.time,
          purpose:        form.purpose,
          status:         form.status,
        });
      }
    }

    setModalOpen(false);
    setSaving(false);
  };

  const handleDelete = async () => {
    if (!delTarget) return;
    setSaving(true);
    await removeAppointment(delTarget.id);
    setAppointments(prev => prev.filter(a => a.id !== delTarget.id));
    showToast('Appointment deleted.');
    setDelTarget(null);
    setSaving(false);
  };

  const filtered = filterStatus
    ? appointments.filter(a => a.status === filterStatus)
    : appointments;

  const today = new Date().toISOString().split('T')[0];
  const upcoming = appointments.filter(a =>
    a.date >= today && a.status !== 'Done' && a.status !== 'Cancelled'
  ).length;

  const formatDate = (d) => d
    ? new Date(d + 'T00:00:00').toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' })
    : '—';

  const selectedCounselor  = counselors.find(c => c.id === form.counselorId);
  const availableSections  = form.gradeLevel ? SECTIONS[form.gradeLevel] ?? [] : [];

  return (
    <SidebarLayout pageTitle="Appointments">

      {/* STAT CARDS */}
      <div className="stats-row" style={{ marginBottom: 20 }}>
        {[
          { label: 'Total',    val: appointments.length,                                    color: 'green'  },
          { label: 'Upcoming', val: upcoming,                                                color: 'blue'   },
          { label: 'Pending',  val: appointments.filter(a => a.status === 'Pending').length, color: 'yellow' },
          { label: 'Done',     val: appointments.filter(a => a.status === 'Done').length,    color: 'green'  },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div className={`stat-card-icon ${s.color}`}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="4" width="18" height="18" rx="2"/>
                <line x1="16" y1="2" x2="16" y2="6"/>
                <line x1="8"  y1="2" x2="8"  y2="6"/>
                <line x1="3"  y1="10" x2="21" y2="10"/>
              </svg>
            </div>
            <div>
              <div className="stat-card-val">{s.val}</div>
              <div className="stat-card-label">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* TABLE */}
      <div className="card">
        <div className="card-header">
          <div className="card-title">All Appointments</div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <select
              className="form-control"
              style={{ width: 160, padding: '6px 10px', fontSize: '0.82rem' }}
              value={filterStatus}
              onChange={e => setFilterStatus(e.target.value)}
            >
              <option value="">All Statuses</option>
              {STATUSES.map(s => <option key={s}>{s}</option>)}
            </select>
            <button className="btn btn-primary btn-sm" onClick={openAdd}>+ New Appointment</button>
          </div>
        </div>

        {loading ? (
          <div className="empty-state"><p>Loading appointments...</p></div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <rect x="3" y="4" width="18" height="18" rx="2"/>
              <line x1="16" y1="2" x2="16" y2="6"/>
              <line x1="8"  y1="2" x2="8"  y2="6"/>
              <line x1="3"  y1="10" x2="21" y2="10"/>
            </svg>
            <p>No appointments found.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Grade & Section</th>
                  <th>Counselor</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Purpose</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(a => (
                  <tr key={a.id} style={{
                    background: a.date === today && a.status === 'Pending'
                      ? '#FFFBEB' : undefined,
                  }}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{a.studentName}</div>
                      {a.studentEmail && (
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-light)' }}>
                          {a.studentEmail}
                        </div>
                      )}
                    </td>
                    <td style={{ fontSize: '0.82rem' }}>
                      {a.gradeLevel || a.section ? (
                        <>
                          <div>{a.gradeLevel || '—'}</div>
                          {a.section && (
                            <div style={{ fontSize: '0.72rem', color: 'var(--text-light)' }}>
                              {a.section}
                            </div>
                          )}
                        </>
                      ) : '—'}
                    </td>
                    <td>{a.counselorName}</td>
                    <td style={{ fontSize: '0.82rem', whiteSpace: 'nowrap' }}>
                      {formatDate(a.date)}
                      {a.date === today && (
                        <span style={{
                          marginLeft: 6, background: '#DBEAFE',
                          color: '#1E40AF', borderRadius: 20,
                          padding: '1px 6px', fontSize: '0.68rem', fontWeight: 700,
                        }}>
                          Today
                        </span>
                      )}
                    </td>
                    <td style={{ fontSize: '0.82rem' }}>{a.time}</td>
                    <td style={{ maxWidth: 200, fontSize: '0.82rem' }}>
                      <div style={{
                        overflow: 'hidden', textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap', maxWidth: 180,
                      }}>
                        {a.purpose}
                      </div>
                    </td>
                    <td><StatusPill status={a.status} /></td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-ghost btn-sm" onClick={() => openEdit(a)}>Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={() => setDelTarget(a)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ADD/EDIT MODAL */}
      {modalOpen && (
        <div className="modal-overlay open">
          <div className="modal">
            <div className="modal-header">
              <span className="modal-title">
                {editTarget ? 'Edit Appointment' : 'New Appointment'}
              </span>
              <button className="modal-close" onClick={() => setModalOpen(false)}>&times;</button>
            </div>
            <div className="modal-body">

              {/* STUDENT & COUNSELOR */}
              <div className="section-label">Student & Counselor</div>

              <div className="form-group">
                <label className="form-label">Student Name</label>
                <input
                  className={`form-control${errors.studentName ? ' error' : ''}`}
                  value={form.studentName}
                  onChange={e => set('studentName', e.target.value)}
                  placeholder="Full name of student"
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  Student Email{' '}
                  <span style={{ color: 'var(--text-light)', fontWeight: 400, textTransform: 'none', fontSize: '0.75rem' }}>
                    (for confirmation email)
                  </span>
                </label>
                <input
                  type="email"
                  className="form-control"
                  value={form.studentEmail}
                  onChange={e => set('studentEmail', e.target.value)}
                  placeholder="e.g. student@sjco.edu.ph"
                />
              </div>

              {/* GRADE + SECTION */}
              <div className="form-row-2">
                <div className="form-group">
                  <label className="form-label">Grade Level</label>
                  <select
                    className="form-control"
                    value={form.gradeLevel}
                    onChange={e => set('gradeLevel', e.target.value)}
                  >
                    <option value="">Select grade</option>
                    {GRADE_LEVELS.map(g => <option key={g}>{g}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Section</label>
                  <select
                    className="form-control"
                    value={form.section}
                    onChange={e => set('section', e.target.value)}
                    disabled={!form.gradeLevel}
                  >
                    <option value="">{form.gradeLevel ? 'Select section' : '— Select grade first —'}</option>
                    {availableSections.map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Assigned Counselor</label>
                <select
                  className={`form-control${errors.counselorId ? ' error' : ''}`}
                  value={form.counselorId}
                  onChange={e => set('counselorId', e.target.value)}
                >
                  <option value="">Select counselor</option>
                  {counselors.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              {/* SCHEDULE */}
              <div className="section-label">Schedule</div>
              <div className="form-row-2">
                <div className="form-group">
                  <label className="form-label">Date</label>
                  <input
                    type="date"
                    className={`form-control${errors.date ? ' error' : ''}`}
                    value={form.date}
                    onChange={e => set('date', e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Time</label>
                  <input
                    type="time"
                    className={`form-control${errors.time ? ' error' : ''}`}
                    value={form.time}
                    onChange={e => set('time', e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginTop: 10 }}>
                <label className="form-label">Purpose / Reason</label>
                <textarea
                  className={`form-control${errors.purpose ? ' error' : ''}`}
                  rows={3}
                  placeholder="Reason for the appointment..."
                  value={form.purpose}
                  onChange={e => set('purpose', e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Status</label>
                <select
                  className="form-control"
                  value={form.status}
                  onChange={e => set('status', e.target.value)}
                >
                  {STATUSES.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>

              {/* EMAIL NOTICE */}
              {form.counselorId && (
                <div style={{
                  background: '#F0FDF4', border: '1px solid #BBF7D0',
                  borderRadius: 'var(--radius-sm)', padding: '10px 14px',
                  fontSize: '0.82rem', color: '#166534', marginTop: 8,
                  display: 'flex', flexDirection: 'column', gap: 4,
                }}>
                  <div>
                    📧 Counselor notification →{' '}
                    <strong>{selectedCounselor?.email}</strong>
                  </div>
                  {form.studentEmail ? (
                    <div>
                      📨 Student confirmation →{' '}
                      <strong>{form.studentEmail}</strong>
                    </div>
                  ) : (
                    <div style={{ color: '#6B7280', fontSize: '0.78rem' }}>
                      ℹ️ Add student email above to send them a confirmation too.
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setModalOpen(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                {saving ? 'Saving...' : editTarget ? 'Update' : 'Create Appointment'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE MODAL */}
      {delTarget && (
        <div className="modal-overlay open">
          <div className="modal">
            <div className="modal-header" style={{ background: 'var(--red)' }}>
              <span className="modal-title">Delete Appointment</span>
              <button className="modal-close" onClick={() => setDelTarget(null)}>&times;</button>
            </div>
            <div className="modal-body">
              <p style={{ fontSize: '0.9rem', color: 'var(--text-light)' }}>
                Are you sure you want to delete this appointment?
              </p>
              <p style={{ fontWeight: 700, marginTop: 10 }}>{delTarget.studentName}</p>
              {delTarget.studentEmail && (
                <p style={{ fontSize: '0.82rem', color: 'var(--text-light)', marginTop: 4 }}>
                  {delTarget.studentEmail}
                </p>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setDelTarget(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={handleDelete} disabled={saving}>
                {saving ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      <Toast toast={toast} />
    </SidebarLayout>
  );
}