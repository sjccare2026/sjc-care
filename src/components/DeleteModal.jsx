export default function DeleteModal({ open, studentName, onClose, onConfirm, saving }) {
  if (!open) return null;
  return (
    <div className="modal-overlay open">
      <div className="modal">
        <div className="modal-header">
          <span className="modal-title">Delete Record</span>
          <button className="modal-close" onClick={onClose}>&times;</button>
        </div>
        <div className="modal-body">
          <p style={{ fontSize: '0.9rem', color: 'var(--text-light)' }}>
            Are you sure you want to delete this counseling record? This cannot be undone.
          </p>
          <p style={{ fontWeight: 700, marginTop: 10 }}>{studentName}</p>
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-danger" onClick={onConfirm} disabled={saving}>
            {saving ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
}