import { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { GRADE_LEVELS, SECTIONS, REFERRAL_TYPES } from '../constants/records';
import SidebarLayout from '../layouts/SidebarLayout';
import RecordModal from '../components/RecordModal';
import DeleteModal from '../components/DeleteModal';
import ViewModal from '../components/ViewModal';
import ExportButton from '../components/ExportButton';
import { useToast, Toast } from '../components/Toast';

function buildRepeatMap(records) {
  const map = {};
  records.forEach(r => {
    const key = r.lastName && r.firstName
      ? `${r.lastName.toLowerCase()}|${r.firstName.toLowerCase()}`
      : null;
    if (key) map[key] = (map[key] || 0) + 1;
  });
  return map;
}

function RepeatBadge() {
  return (
    <span title="Repeat concern — 3 or more records" style={{
      display: 'inline-flex', alignItems: 'center', gap: 3,
      background: '#FEE2E2', color: '#B91C1C',
      borderRadius: 20, padding: '1px 7px',
      fontSize: '0.68rem', fontWeight: 700,
      border: '1px solid #FECACA',
      marginLeft: 6, verticalAlign: 'middle',
      whiteSpace: 'nowrap',
    }}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
        width="10" height="10">
        <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
        <line x1="12" y1="9" x2="12" y2="13"/>
        <line x1="12" y1="17" x2="12.01" y2="17"/>
      </svg>
      Repeat
    </span>
  );
}

export default function Records() {
  const { records, addRecord, updateRecord, deleteRecord, loading, dbError } = useApp();
  const { toast, showToast } = useToast();

  const [filters, setFilters] = useState({
    search: '', gradeLevel: '', section: '',
    referralType: '', status: '', dateFrom: '', dateTo: '',
  });
  const [addOpen,   setAddOpen]   = useState(false);
  const [editRec,   setEditRec]   = useState(null);
  const [viewRec,   setViewRec]   = useState(null);
  const [delTarget, setDelTarget] = useState(null);
  const [saving,    setSaving]    = useState(false);

  const setFilter    = (k, v) => setFilters(f => ({ ...f, [k]: v }));
  const resetFilters = () => setFilters({
    search: '', gradeLevel: '', section: '',
    referralType: '', status: '', dateFrom: '', dateTo: '',
  });

  const repeatMap = useMemo(() => buildRepeatMap(records), [records]);

  const isRepeat = (r) => {
    const key = r.lastName && r.firstName
      ? `${r.lastName.toLowerCase()}|${r.firstName.toLowerCase()}`
      : null;
    return key ? (repeatMap[key] ?? 0) >= 3 : false;
  };

  const getRepeatCount = (r) => {
    const key = r.lastName && r.firstName
      ? `${r.lastName.toLowerCase()}|${r.firstName.toLowerCase()}`
      : null;
    return key ? (repeatMap[key] ?? 0) : 0;
  };

  const filtered = useMemo(() => {
    const { search, gradeLevel, section, referralType, status, dateFrom, dateTo } = filters;
    return records.filter(r => {
      if (search && !(
        r.studentName?.toLowerCase().includes(search.toLowerCase()) ||
        r.studentId?.toLowerCase().includes(search.toLowerCase()) ||
        r.firstName?.toLowerCase().includes(search.toLowerCase()) ||
        r.lastName?.toLowerCase().includes(search.toLowerCase())
      )) return false;
      if (gradeLevel   && r.gradeLevel   !== gradeLevel)   return false;
      if (section      && r.section      !== section)      return false;
      if (referralType && r.referralType !== referralType) return false;
      if (status       && r.status       !== status)       return false;
      if (dateFrom     && r.date < dateFrom)               return false;
      if (dateTo       && r.date > dateTo)                 return false;
      return true;
    });
  }, [records, filters]);

  const availableSections = filters.gradeLevel ? SECTIONS[filters.gradeLevel] ?? [] : [];

  const handleSave = async (data, isEdit) => {
    setSaving(true);
    if (isEdit) {
      const result = await updateRecord(editRec.id, data);
      if (result) { showToast('Record updated!'); setEditRec(null); }
      else showToast('Failed to update.', 'error');
    } else {
      const result = await addRecord(data);
      if (result) { showToast('Record saved!'); setAddOpen(false); }
      else showToast('Failed to save.', 'error');
    }
    setSaving(false);
  };

  const handleDelete = async () => {
    if (!delTarget) return;
    setSaving(true);
    await deleteRecord(delTarget.id);
    showToast('Record deleted.');
    setDelTarget(null);
    setSaving(false);
  };

  const repeatCount = filtered.filter(isRepeat).length;

  return (
    <SidebarLayout pageTitle="Counseling Records">
      {dbError && (
        <div style={{
          background: '#FEE2E2', border: '1px solid var(--red)',
          borderRadius: 'var(--radius-sm)', padding: '10px 14px',
          marginBottom: 16, fontSize: '0.84rem', color: 'var(--red)',
        }}>
          ⚠ Database error: {dbError}
        </div>
      )}

      {/* REPEAT CONCERN ALERT */}
      {repeatCount > 0 && (
        <div style={{
          background: '#FEF3C7', border: '1px solid #FCD34D',
          borderRadius: 'var(--radius-sm)', padding: '10px 14px',
          marginBottom: 16, fontSize: '0.84rem', color: '#92400E',
          display: 'flex', alignItems: 'center', gap: 8,
        }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
            <line x1="12" y1="9" x2="12" y2="13"/>
            <line x1="12" y1="17" x2="12.01" y2="17"/>
          </svg>
          <strong>{repeatCount} student{repeatCount !== 1 ? 's' : ''}</strong>
          &nbsp;in the current view {repeatCount !== 1 ? 'have' : 'has'} 3 or more recorded records.
        </div>
      )}

      {/* FILTER ROW */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="filter-row">
          <div className="search-input-wrap" style={{ flex: 2, minWidth: 220 }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"/>
              <line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <input
              type="text" className="form-control"
              placeholder="Search name or ID..."
              value={filters.search}
              onChange={e => setFilter('search', e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Grade</label>
            <select className="form-control" value={filters.gradeLevel}
              onChange={e => { setFilter('gradeLevel', e.target.value); setFilter('section', ''); }}>
              <option value="">All</option>
              {GRADE_LEVELS.map(g => <option key={g}>{g}</option>)}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Section</label>
            <select className="form-control" value={filters.section}
              onChange={e => setFilter('section', e.target.value)}
              disabled={!filters.gradeLevel}>
              <option value="">All</option>
              {availableSections.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Referral</label>
            <select className="form-control" value={filters.referralType}
              onChange={e => setFilter('referralType', e.target.value)}>
              <option value="">All</option>
              {REFERRAL_TYPES.map(r => <option key={r}>{r}</option>)}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Status</label>
            <select className="form-control" value={filters.status}
              onChange={e => setFilter('status', e.target.value)}>
              <option value="">All</option>
              <option>Ongoing</option>
              <option>Closed</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">From</label>
            <input type="date" className="form-control" value={filters.dateFrom}
              onChange={e => setFilter('dateFrom', e.target.value)} />
          </div>

          <div className="form-group">
            <label className="form-label">To</label>
            <input type="date" className="form-control" value={filters.dateTo}
              onChange={e => setFilter('dateTo', e.target.value)} />
          </div>

          <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}>
            <button className="btn btn-ghost" onClick={resetFilters}>Reset</button>
            <button className="btn btn-primary" onClick={() => setAddOpen(true)}>+ New Record</button>
          </div>
        </div>
      </div>

      {/* TABLE */}
      <div className="card">
        <div className="card-header">
          <div className="card-title">All Records</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-light)' }}>
              {filtered.length} record{filtered.length !== 1 ? 's' : ''}
            </span>
            <ExportButton records={filtered} />
          </div>
        </div>

        {loading ? (
          <div className="empty-state"><p>Loading records...</p></div>
        ) : (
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
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={8} style={{ textAlign: 'center', color: 'var(--gray-400)', padding: 32 }}>
                      No records found.
                    </td>
                  </tr>
                ) : filtered.map(r => {
                  const repeat = isRepeat(r);
                  return (
                    <tr
                      key={r.id}
                      onClick={() => setViewRec(r)}
                      style={{ cursor: 'pointer', background: repeat ? '#FFFBEB' : undefined }}
                    >
                      <td>
                        <div style={{ fontWeight: 600, display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
                          {r.lastName && r.firstName
                            ? `${r.lastName}, ${r.firstName}${r.middleInitial ? ' ' + r.middleInitial + '.' : ''}`
                            : r.studentName || '—'}
                          {repeat && <RepeatBadge />}
                        </div>
                        {r.studentId && (
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-light)', marginTop: 2 }}>
                            {r.studentId}
                          </div>
                        )}
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-light)' }}>
                          {r.gender && <span>{r.gender}</span>}
                        </div>
                      </td>
                      <td>{r.gradeLevel}</td>
                      <td>{r.section}</td>
                      <td style={{ maxWidth: 200 }}>
                        <div style={{
                          fontSize: '0.82rem', overflow: 'hidden',
                          textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 180,
                        }}>
                          {r.concernType && (
                            <span style={{
                              background: 'var(--gray-100)', borderRadius: 4,
                              padding: '1px 6px', fontSize: '0.72rem',
                              fontWeight: 600, marginRight: 4, color: 'var(--primary-dark)',
                            }}>
                              {r.concernType}
                            </span>
                          )}
                          {r.concernDescription || r.concern || '—'}
                        </div>
                        {r.notes && (
                          <div style={{
                            fontSize: '0.72rem', color: 'var(--text-light)', marginTop: 2,
                            overflow: 'hidden', textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap', maxWidth: 180,
                          }}>
                            {r.notes}
                          </div>
                        )}
                      </td>
                      <td>
                        <span className={`pill ${r.referralType?.toLowerCase().replace('by ', '') ?? 'self'}`}>
                          {r.referralType}
                        </span>
                      </td>
                      <td style={{ fontSize: '0.82rem', whiteSpace: 'nowrap' }}>
                        {r.date
                          ? new Date(r.date + 'T00:00:00').toLocaleDateString('en-PH', {
                              month: 'short', day: 'numeric', year: 'numeric',
                            })
                          : '—'}
                      </td>
                      <td>
                        <span className={`pill ${r.status?.toLowerCase() ?? 'ongoing'}`}>
                          {r.status}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }} onClick={e => e.stopPropagation()}>
                          <button className="btn btn-ghost btn-sm" onClick={() => setEditRec(r)}>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="13" height="13">
                              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                            </svg>
                            Edit
                          </button>
                          <button className="btn btn-danger btn-sm"
                            onClick={() => setDelTarget({ id: r.id, name: r.lastName && r.firstName ? `${r.lastName}, ${r.firstName}` : r.studentName || r.firstName })}>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="13" height="13">
                              <polyline points="3 6 5 6 21 6"/>
                              <path d="M19 6l-1 14H6L5 6"/>
                            </svg>
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ViewModal
        open={!!viewRec}
        record={viewRec}
        allRecords={records}
        repeatCount={viewRec ? getRepeatCount(viewRec) : 0}
        onClose={() => setViewRec(null)}
        onEdit={(r) => setEditRec(r)}
      />
      <RecordModal open={addOpen}    onClose={() => setAddOpen(false)} onSave={handleSave} existing={null}    saving={saving} />
      <RecordModal open={!!editRec}  onClose={() => setEditRec(null)}  onSave={handleSave} existing={editRec} saving={saving} />
      <DeleteModal open={!!delTarget} studentName={delTarget?.name ?? ''} onClose={() => setDelTarget(null)} onConfirm={handleDelete} saving={saving} />
      <Toast toast={toast} />
    </SidebarLayout>
  );
}