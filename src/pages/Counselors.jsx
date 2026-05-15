import { useState, useEffect } from 'react';
import SidebarLayout from '../layouts/SidebarLayout';
import { useApp } from '../context/AppContext';
import {
  fetchCounselors, insertCounselor,
  patchCounselor, removeCounselor,
  fetchAppointments,
} from '../services/appointmentService';
import { useToast, Toast } from '../components/Toast';

const EMPTY = { name: '', email: '', phone: '', specialization: '' };

const SPECIALIZATIONS = [
  'Academic Counseling',
  'Personal Counseling',
  'Career Counseling',
  'Behavioral Counseling',
  'Family Counseling',
  'General Guidance',
];

export default function Counselors() {
  const { records } = useApp();
  const { toast, showToast } = useToast();

  const [counselors,    setCounselors]    = useState([]);
  const [appointments,  setAppointments]  = useState([]);
  const [loading,       setLoading]       = useState(true);
  const [modalOpen,     setModalOpen]     = useState(false);
  const [editTarget,    setEditTarget]    = useState(null);
  const [delTarget,     setDelTarget]     = useState(null);
  const [form,          setForm]          = useState(EMPTY);
  const [errors,        setErrors]        = useState({});
  const [saving,        setSaving]        = useState(false);

  useEffect(() => {
    Promise.all([
      fetchCounselors(),
      fetchAppointments(),
    ]).then(([c, a]) => {
      setCounselors(c.data ?? []);
      setAppointments(a.data ?? []);
      setLoading(false);
    });
  }, []);

  const caseCount = (counselorName) => {
    const fromRecords      = records.filter(r => r.counselor === counselorName).length;
    const fromAppointments = appointments.filter(a => a.counselorName === counselorName).length;
    return fromRecords + fromAppointments;
  };

  const openAdd = () => {
    setForm(EMPTY);
    setErrors({});
    setEditTarget(null);
    setModalOpen(true);
  };

  const openEdit = (c) => {
    setForm({
      name:           c.name,
      email:          c.email,
      phone:          c.phone || '',
      specialization: c.specialization || '',
    });
    setErrors({});
    setEditTarget(c);
    setModalOpen(true);
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim())  e.name  = true;
    if (!form.email.trim()) e.email = true;
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setSaving(true);
    if (editTarget) {
      const { data, error } = await patchCounselor(editTarget.id, form);
      if (error) showToast('Failed to update.', 'error');
      else {
        setCounselors(prev => prev.map(c => c.id === editTarget.id ? data : c));
        showToast('Counselor updated!');
        setModalOpen(false);
      }
    } else {
      const { data, error } = await insertCounselor(form);
      if (error) showToast('Failed to add.', 'error');
      else {
        setCounselors(prev => [...prev, data]);
        showToast('Counselor added!');
        setModalOpen(false);
      }
    }
    setSaving(false);
  };

  const handleDelete = async () => {
    if (!delTarget) return;
    setSaving(true);
    const { error } = await removeCounselor(delTarget.id);
    if (error) showToast('Failed to delete.', 'error');
    else {
      setCounselors(prev => prev.filter(c => c.id !== delTarget.id));
      showToast('Counselor removed.');
      setDelTarget(null);
    }
    setSaving(false);
  };

  const initials = (name) =>
    name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();

  return (
    <SidebarLayout pageTitle="Counselors">

      {/* HEADER */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div style={{ fontSize: '0.85rem', color: 'var(--text-light)' }}>
          {counselors.length} counselor{counselors.length !== 1 ? 's' : ''} registered
        </div>
        <button className="btn btn-primary" onClick={openAdd}>+ Add Counselor</button>
      </div>

      {/* COUNSELOR CARDS */}
      {loading ? (
        <div className="empty-state"><p>Loading counselors...</p></div>
      ) : counselors.length === 0 ? (
        <div className="empty-state">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
            <circle cx="12" cy="7" r="4"/>
          </svg>
          <p>No counselors yet. Add one to get started.</p>
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
          gap: 16,
        }}>
          {counselors.map(c => (
            <div key={c.id} className="card" style={{ marginBottom: 0 }}>

              {/* AVATAR + NAME */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 16 }}>
                <div style={{
                  width: 52, height: 52, borderRadius: '50%',
                  background: 'var(--primary)', color: 'white',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontWeight: 700, fontSize: '1.1rem', flexShrink: 0,
                }}>
                  {initials(c.name)}
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{c.name}</div>
                  {c.specialization && (
                    <div style={{ fontSize: '0.78rem', color: 'var(--primary-dark)', fontWeight: 600 }}>
                      {c.specialization}
                    </div>
                  )}
                </div>
              </div>

              {/* DETAILS */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
                <Detail icon={
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                    <polyline points="22,6 12,13 2,6"/>
                  </svg>
                } value={c.email} />
                {c.phone && (
                  <Detail icon={
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14">
                      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 13a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.62 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 9.91a16 16 0 0 0 6.18 6.18l1.97-1.97a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>
                    </svg>
                  } value={c.phone} />
                )}
              </div>

              {/* CASE COUNT */}
              <div style={{
                background: 'var(--gray-50)', borderRadius: 'var(--radius-sm)',
                padding: '10px 14px', marginBottom: 14,
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              }}>
                <div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-light)', fontWeight: 500 }}>
                    Total Cases
                  </div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--gray-400)', marginTop: 1 }}>
                    Records + Appointments
                  </div>
                </div>
                <span style={{ fontWeight: 800, fontSize: '1.3rem', color: 'var(--primary-dark)' }}>
                  {caseCount(c.name)}
                </span>
              </div>

              {/* ACTIONS */}
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-ghost btn-sm" style={{ flex: 1 }} onClick={() => openEdit(c)}>
                  Edit
                </button>
                <button className="btn btn-danger btn-sm" style={{ flex: 1 }} onClick={() => setDelTarget(c)}>
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ADD/EDIT MODAL */}
      {modalOpen && (
        <div className="modal-overlay open">
          <div className="modal">
            <div className="modal-header">
              <span className="modal-title">{editTarget ? 'Edit Counselor' : 'Add Counselor'}</span>
              <button className="modal-close" onClick={() => setModalOpen(false)}>&times;</button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input
                  className={`form-control${errors.name ? ' error' : ''}`}
                  value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  placeholder="e.g. Ms. Maria Santos"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input
                  type="email"
                  className={`form-control${errors.email ? ' error' : ''}`}
                  value={form.email}
                  onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                  placeholder="e.g. you@sjcoinc.ph.education"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input
                  className="form-control"
                  value={form.phone}
                  onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                  placeholder="e.g. 09XX XXX XXXX"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Specialization</label>
                <select
                  className="form-control"
                  value={form.specialization}
                  onChange={e => setForm(f => ({ ...f, specialization: e.target.value }))}
                >
                  <option value="">Select specialization</option>
                  {SPECIALIZATIONS.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setModalOpen(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                {saving ? 'Saving...' : editTarget ? 'Update' : 'Add Counselor'}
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
              <span className="modal-title">Remove Counselor</span>
              <button className="modal-close" onClick={() => setDelTarget(null)}>&times;</button>
            </div>
            <div className="modal-body">
              <p style={{ fontSize: '0.9rem', color: 'var(--text-light)' }}>
                Are you sure you want to remove this counselor? This cannot be undone.
              </p>
              <p style={{ fontWeight: 700, marginTop: 10 }}>{delTarget.name}</p>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setDelTarget(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={handleDelete} disabled={saving}>
                {saving ? 'Removing...' : 'Remove'}
              </button>
            </div>
          </div>
        </div>
      )}

      <Toast toast={toast} />
    </SidebarLayout>
  );
}

function Detail({ icon, value }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.82rem', color: 'var(--text-light)' }}>
      <span style={{ color: 'var(--gray-400)', flexShrink: 0 }}>{icon}</span>
      {value}
    </div>
  );
}