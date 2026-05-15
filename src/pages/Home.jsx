import { useApp } from '../context/AppContext';

export default function Home({ onNavigate }) {
  const { user, records, logout } = useApp();

  const today      = new Date().toISOString().split('T')[0];
  const todayRecs  = records.filter(r => r.date === today);
  const ongoing    = records.filter(r => r.status === 'Ongoing').length;
  const closed     = records.filter(r => r.status === 'Closed').length;

  return (
    <main className="page-container">
      <div className="profile-badge">
        <div className="profile-avatar">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
            <circle cx="12" cy="7" r="4"/>
          </svg>
        </div>
        <div className="profile-info">
          <div className="profile-name">{user?.name ?? 'User'}</div>
          <div className="profile-role">{user?.role ?? ''}</div>
        </div>
      </div>

      <div className="daily-summary">
        <div className="daily-summary-title">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
            <line x1="16" y1="2" x2="16" y2="6"/>
            <line x1="8"  y1="2" x2="8"  y2="6"/>
            <line x1="3"  y1="10" x2="21" y2="10"/>
          </svg>
          Today's Sessions
        </div>
        <div className="stats-grid">
          <div className="stat-box">
            <div className="stat-number">{todayRecs.length}</div>
            <div className="stat-label">Today</div>
          </div>
          <div className="stat-box">
            <div className="stat-number">{ongoing}</div>
            <div className="stat-label">Ongoing</div>
          </div>
          <div className="stat-box">
            <div className="stat-number">{closed}</div>
            <div className="stat-label">Closed</div>
          </div>
        </div>
      </div>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontFamily: 'Barlow Condensed, sans-serif', fontWeight: 800, fontSize: '1rem', letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--green-dark)' }}>
              All Records
            </div>
            <div style={{ fontSize: '0.82rem', color: 'var(--gray-dark)', marginTop: 2 }}>
              {records.length} total &bull; {ongoing} ongoing
            </div>
          </div>
          <div style={{ fontFamily: 'Barlow Condensed, sans-serif', fontWeight: 800, fontSize: '2rem', color: 'var(--green-main)' }}>
            {records.length}
          </div>
        </div>
      </div>

      <div className="section-header">
        <div className="section-header-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
            <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
          </svg>
        </div>
        <span className="section-title">Quick Actions</span>
      </div>

      <div className="action-grid">
        <button className="action-btn" onClick={() => onNavigate('records')}>
          <div className="action-btn-icon gold">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
              <line x1="16" y1="13" x2="8" y2="13"/>
              <line x1="16" y1="17" x2="8" y2="17"/>
            </svg>
          </div>
          Counseling Records
        </button>

        <button className="action-btn" onClick={() => onNavigate('reports')}>
          <div className="action-btn-icon blue">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="20" x2="18" y2="10"/>
              <line x1="12" y1="20" x2="12" y2="4"/>
              <line x1="6"  y1="20" x2="6"  y2="14"/>
            </svg>
          </div>
          Reports &amp; Analytics
        </button>
      </div>

      <button className="logout-btn" onClick={logout}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
          <polyline points="16 17 21 12 16 7"/>
          <line x1="21" y1="12" x2="9" y2="12"/>
        </svg>
        Log Out
      </button>
    </main>
  );
}