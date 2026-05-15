import { useState, useEffect } from 'react';
import {
  GRADE_LEVELS, SECTIONS, REFERRAL_TYPES,
  CONCERN_TYPES, GENDERS, COUNSELORS,
} from '../constants/records';

const EMPTY = {
  firstName: '', lastName: '', middleInitial: '',
  studentId: '',
  gender: '', gradeLevel: '', section: '',
  referralType: '', counselor: '',
  concernType: '', concernDescription: '',
  notes: '',
  date: new Date().toISOString().split('T')[0],
  status: 'Ongoing',
};

export default function RecordModal({ open, onClose, onSave, existing, saving }) {
  const [form,   setForm]   = useState(EMPTY);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (open) {
      if (existing) {
        // Handle old records that used studentName instead of firstName/lastName
        const names = existing.studentName && !existing.firstName
          ? existing.studentName.split(', ')
          : [];
        setForm({
          ...EMPTY,
          ...existing,
          firstName:     existing.firstName     || names[1] || '',
          lastName:      existing.lastName      || names[0] || '',
          middleInitial: existing.middleInitial || '',
          studentId:     existing.studentId     || '',
          gender:        existing.gender        || '',
          counselor:     existing.counselor     || '',
          concernType:   existing.concernType   || '',
          concernDescription: existing.concernDescription || existing.concern || '',
        });
      } else {
        setForm({ ...EMPTY, date: new Date().toISOString().split('T')[0] });
      }
      setErrors({});
    }
  }, [open, existing]);

  const set = (field, val) => setForm(f => {
    const next = { ...f, [field]: val };
    if (field === 'gradeLevel') next.section = '';
    if (field === 'concernType' && val !== 'Others') next.concernDescription = '';
    return next;
  });

  const validate = () => {
    const e = {};
    if (!form.firstName.trim())    e.firstName    = true;
    if (!form.lastName.trim())     e.lastName     = true;
    if (!form.gender)              e.gender       = true;
    if (!form.gradeLevel)          e.gradeLevel   = true;
    if (!form.section)             e.section      = true;
    if (!form.referralType)        e.referralType = true;
    if (!form.counselor)           e.counselor    = true;
    if (!form.concernType)         e.concernType  = true;
    if (form.concernType === 'Others' && !form.concernDescription.trim())
                                   e.concernDescription = true;
    if (!form.date)                e.date         = true;
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  if (!open) return null;

  return (
    <div className="modal-overlay open">
      <div className="modal">
        <div className="modal-header">
          <span className="modal-title">
            {existing ? 'Edit Session' : 'New Counseling Session'}
          </span>
          <button className="modal-close" onClick={onClose}>&times;</button>
        </div>

        <div className="modal-body">

          {/* STUDENT INFORMATION */}
          <div className="section-label">Student Information</div>

          {/* Last Name + First Name */}
          <div className="form-row-2">
            <div className="form-group">
              <label className="form-label">Last Name</label>
              <input
                className={`form-control${errors.lastName ? ' error' : ''}`}
                value={form.lastName}
                onChange={e => set('lastName', e.target.value)}
                placeholder="e.g. Dela Cruz"
              />
            </div>
            <div className="form-group">
              <label className="form-label">First Name</label>
              <input
                className={`form-control${errors.firstName ? ' error' : ''}`}
                value={form.firstName}
                onChange={e => set('firstName', e.target.value)}
                placeholder="e.g. Juan"
              />
            </div>
          </div>

          {/* Middle Initial + Student ID */}
          <div className="form-row-2" style={{ marginTop: 10 }}>
            <div className="form-group">
              <label className="form-label">Middle Initial</label>
              <input
                className="form-control"
                value={form.middleInitial}
                onChange={e => set('middleInitial', e.target.value.slice(0, 2).toUpperCase())}
                placeholder="e.g. S."
                maxLength={2}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Student ID</label>
              <input
                className="form-control"
                value={form.studentId}
                onChange={e => set('studentId', e.target.value)}
                placeholder="e.g. 2024-00001"
              />
            </div>
          </div>

          {/* Gender */}
          <div className="form-group" style={{ marginTop: 10 }}>
            <label className="form-label">Gender</label>
            <select
              className={`form-control${errors.gender ? ' error' : ''}`}
              value={form.gender}
              onChange={e => set('gender', e.target.value)}
            >
              <option value="">Select</option>
              {GENDERS.map(g => <option key={g}>{g}</option>)}
            </select>
          </div>

          {/* Grade + Section */}
          <div className="form-row-2" style={{ marginTop: 10 }}>
            <div className="form-group">
              <label className="form-label">Grade Level</label>
              <select
                className={`form-control${errors.gradeLevel ? ' error' : ''}`}
                value={form.gradeLevel}
                onChange={e => set('gradeLevel', e.target.value)}
              >
                <option value="">Select</option>
                {GRADE_LEVELS.map(g => <option key={g}>{g}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Section</label>
              <select
                className={`form-control${errors.section ? ' error' : ''}`}
                value={form.section}
                onChange={e => set('section', e.target.value)}
                disabled={!form.gradeLevel}
              >
                <option value="">{form.gradeLevel ? 'Select' : '— Select grade first —'}</option>
                {(form.gradeLevel ? SECTIONS[form.gradeLevel] ?? [] : []).map(s => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>

          {/* SESSION DETAILS */}
          <div className="section-label">Session Details</div>

          {/* Date + Referral */}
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
              <label className="form-label">Referral Type</label>
              <select
                className={`form-control${errors.referralType ? ' error' : ''}`}
                value={form.referralType}
                onChange={e => set('referralType', e.target.value)}
              >
                <option value="">Select</option>
                {REFERRAL_TYPES.map(r => <option key={r}>{r}</option>)}
              </select>
            </div>
          </div>

          {/* Counselor */}
          <div className="form-group" style={{ marginTop: 10 }}>
            <label className="form-label">Counselor</label>
            <select
              className={`form-control${errors.counselor ? ' error' : ''}`}
              value={form.counselor}
              onChange={e => set('counselor', e.target.value)}
            >
              <option value="">Select counselor</option>
              {COUNSELORS.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>

          {/* Concern Type */}
          <div className="form-group" style={{ marginTop: 10 }}>
            <label className="form-label">Concern</label>
            <select
              className={`form-control${errors.concernType ? ' error' : ''}`}
              value={form.concernType}
              onChange={e => set('concernType', e.target.value)}
            >
              <option value="">Select concern type</option>
              {CONCERN_TYPES.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>

          {/* Concern Description — always visible, required if Others */}
          <div className="form-group" style={{ marginTop: 10 }}>
            <label className="form-label">
              Concern Description
              {form.concernType === 'Others' && (
                <span style={{ color: 'var(--red)', marginLeft: 4 }}>*</span>
              )}
            </label>
            <textarea
              className={`form-control${errors.concernDescription ? ' error' : ''}`}
              rows={3}
              placeholder={
                form.concernType === 'Others'
                  ? 'Please describe the concern...'
                  : 'Additional details about the concern (optional)...'
              }
              value={form.concernDescription}
              onChange={e => set('concernDescription', e.target.value)}
            />
          </div>

          {/* Counselor Notes */}
          <div className="form-group">
            <label className="form-label">Counselor Notes</label>
            <textarea
              className="form-control"
              rows={3}
              placeholder="Session notes, interventions, recommendations..."
              value={form.notes}
              onChange={e => set('notes', e.target.value)}
            />
          </div>

          {/* Status */}
          <div className="form-group">
            <label className="form-label">Status</label>
            <select
              className="form-control"
              value={form.status}
              onChange={e => set('status', e.target.value)}
            >
              <option value="Ongoing">Ongoing</option>
              <option value="Closed">Closed</option>
            </select>
          </div>

        </div>

        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button
            className="btn btn-primary"
            onClick={() => { if (validate()) onSave(form, !!existing); }}
            disabled={saving}
          >
            {saving ? 'Saving...' : existing ? 'Update Record' : 'Save Record'}
          </button>
        </div>
      </div>
    </div>
  );
}