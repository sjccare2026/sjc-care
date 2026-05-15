import { useState } from 'react';
import { useApp } from '../context/AppContext';

const PW_RULES = [
  { label: 'At least 8 characters',  test: p => p.length >= 8 },
  { label: '1 uppercase letter',      test: p => /[A-Z]/.test(p) },
  { label: '1 lowercase letter',      test: p => /[a-z]/.test(p) },
  { label: '1 number',                test: p => /[0-9]/.test(p) },
  { label: '1 special character',     test: p => /[^A-Za-z0-9]/.test(p) },
];

function EyeIcon({ open }) {
  return open ? (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
      <line x1="1" y1="1" x2="23" y2="23"/>
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
      <circle cx="12" cy="12" r="3"/>
    </svg>
  );
}

const FEATURES = [
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
        <polyline points="14 2 14 8 20 8"/>
        <line x1="12" y1="18" x2="12" y2="12"/>
        <line x1="9" y1="15" x2="15" y2="15"/>
      </svg>
    ),
    text: 'Add and manage student guidance records',
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
      </svg>
    ),
    text: 'Track student guidance concerns and sessions',
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
        <rect x="3" y="4" width="18" height="18" rx="2"/>
        <line x1="16" y1="2" x2="16" y2="6"/>
        <line x1="8" y1="2" x2="8" y2="6"/>
        <line x1="3" y1="10" x2="21" y2="10"/>
      </svg>
    ),
    text: 'Book and manage counseling appointments',
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
        <line x1="18" y1="20" x2="18" y2="10"/>
        <line x1="12" y1="20" x2="12" y2="4"/>
        <line x1="6" y1="20" x2="6" y2="14"/>
      </svg>
    ),
    text: 'Generate session and counseling reports',
  },
];

export default function Login() {
  const { login } = useApp();

  const [username,  setUsername]  = useState('');
  const [password,  setPassword]  = useState('');
  const [showPw,    setShowPw]    = useState(false);
  const [error,     setError]     = useState('');
  const [loading,   setLoading]   = useState(false);
  const [agreedTnC, setAgreedTnC] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    if (!agreedTnC) {
      setError('Please agree to the Terms and Conditions to continue.');
      return;
    }
    setLoading(true);
    const ok = await login(username.trim(), password);
    setLoading(false);
    if (!ok) {
      setError('Invalid email or password.');
      setPassword('');
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&family=DM+Sans:wght@300;400;500;600&display=swap');

        :root {
          --sdcc-green-primary: #4CAF50;
          --sdcc-green-dark:    #4E8D3E;
          --sdcc-green-light:   #81C784;
          --sdcc-gold:          #E8C861;
          --sdcc-accent-red:    #D32F2F;
        }

        @keyframes float1 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33%       { transform: translate(30px, -40px) scale(1.05); }
          66%       { transform: translate(-20px, 20px) scale(0.97); }
        }
        @keyframes float2 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          40%       { transform: translate(-35px, 30px) scale(1.08); }
          70%       { transform: translate(25px, -20px) scale(0.95); }
        }
        @keyframes float3 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50%       { transform: translate(20px, 40px) scale(1.1); }
        }

        .login-page-split {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px;
          font-family: 'DM Sans', sans-serif;
          position: relative;
          overflow: hidden;
          background: #1a3a1f;
        }

        .login-bg-blob {
          position: fixed;
          border-radius: 50%;
          filter: blur(70px);
          opacity: 0.45;
          pointer-events: none;
          z-index: 0;
        }
        .login-bg-blob-1 {
          width: 500px; height: 500px;
          background: var(--sdcc-green-primary);
          top: -100px; left: -100px;
          animation: float1 12s ease-in-out infinite;
        }
        .login-bg-blob-2 {
          width: 420px; height: 420px;
          background: var(--sdcc-green-dark);
          bottom: -80px; right: -80px;
          animation: float2 15s ease-in-out infinite;
        }
        .login-bg-blob-3 {
          width: 300px; height: 300px;
          background: var(--sdcc-gold);
          top: 50%; left: 55%;
          transform: translate(-50%, -50%);
          opacity: 0.18;
          animation: float3 10s ease-in-out infinite;
        }
        .login-bg-blob-4 {
          width: 260px; height: 260px;
          background: var(--sdcc-green-light);
          bottom: 10%; left: 10%;
          opacity: 0.25;
          animation: float2 18s ease-in-out infinite reverse;
        }

        .login-card-split {
          display: flex;
          width: 100%;
          max-width: 980px;
          min-height: 620px;
          background: rgba(255,255,255,0.96);
          border-radius: 24px;
          overflow: hidden;
          box-shadow: 0 24px 80px rgba(0,0,0,0.25);
          position: relative;
          z-index: 1;
          backdrop-filter: blur(8px);
        }

        /* ── LEFT PANEL ── */
        .login-left {
          flex: 1.1;
          background: linear-gradient(150deg, var(--sdcc-green-dark) 0%, #2a5c20 60%, #1a3a14 100%);
          padding: 48px 44px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          position: relative;
          overflow: hidden;
        }
        .login-left::before {
          content: '';
          position: absolute;
          bottom: -80px; right: -80px;
          width: 320px; height: 320px;
          background: rgba(232,200,97,0.08);
          border-radius: 50%;
        }
        .login-left::after {
          content: '';
          position: absolute;
          top: -60px; left: -60px;
          width: 240px; height: 240px;
          background: rgba(129,199,132,0.07);
          border-radius: 50%;
        }

        .login-left-logo {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 16px;
  position: relative;
  z-index: 1;
}

        .login-left-logo-text {
          display: flex;
          flex-direction: column;
        }

        .login-left-logo-title {
  font-family: 'Playfair Display', serif;
  font-size: 1.6rem;
          font-weight: 700;
          color: #fff;
          letter-spacing: 0.5px;
          line-height: 1.2;
        }
        .login-left-logo-title span { color: var(--sdcc-gold); }

        .login-left-logo-sub {
  font-size: 0.78rem;
          color: rgba(255,255,255,0.5);
          margin-top: 3px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .login-left-body { position: relative; z-index: 1; }

        .login-left-heading {
          font-family: 'Playfair Display', serif;
          font-size: 1.85rem;
          font-weight: 700;
          color: #fff;
          line-height: 1.3;
          margin-bottom: 10px;
        }
        .login-left-heading span { color: var(--sdcc-gold); }

        .login-left-desc {
          font-size: 0.84rem;
          color: rgba(255,255,255,0.58);
          line-height: 1.65;
          margin-bottom: 28px;
          max-width: 320px;
        }

        .login-features { display: flex; flex-direction: column; gap: 12px; }

        .login-feature-item {
          display: flex; align-items: center; gap: 12px;
        }
        .login-feature-icon {
          width: 34px; height: 34px;
          background: rgba(76,175,80,0.2);
          border: 1px solid rgba(76,175,80,0.3);
          border-radius: 9px;
          display: flex; align-items: center; justify-content: center;
          color: var(--sdcc-green-light);
          flex-shrink: 0;
        }
        .login-feature-text {
          font-size: 0.83rem;
          color: rgba(255,255,255,0.82);
        }

        .login-left-footer {
          font-size: 0.7rem;
          color: rgba(255,255,255,0.28);
          position: relative;
          z-index: 1;
        }

        /* ── RIGHT PANEL ── */
        .login-right {
          flex: 0.9;
          padding: 52px 44px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          background: #fff;
        }

        .login-right-title {
          font-family: 'Playfair Display', serif;
          font-size: 1.55rem;
          font-weight: 700;
          color: #1a1a1a;
          margin-bottom: 4px;
        }
        .login-right-sub {
          font-size: 0.82rem;
          color: #999;
          margin-bottom: 28px;
        }

        .login-form-group { margin-bottom: 16px; }
        .login-form-label {
          display: block;
          font-size: 0.74rem;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.6px;
          color: #555;
          margin-bottom: 6px;
        }

        .login-input-wrap { position: relative; }
        .login-input {
          width: 100%;
          background: #f7faf7;
          border: 1.5px solid #ddeedd;
          border-radius: 10px;
          padding: 12px 14px;
          font-size: 0.92rem;
          font-family: 'DM Sans', sans-serif;
          color: #1a1a1a;
          outline: none;
          transition: border-color 0.2s, box-shadow 0.2s;
          box-sizing: border-box;
        }
        .login-input:focus {
          border-color: var(--sdcc-green-primary);
          box-shadow: 0 0 0 3px rgba(76,175,80,0.12);
          background: #fff;
        }

        .login-pw-toggle {
          position: absolute;
          right: 12px; top: 50%;
          transform: translateY(-50%);
          background: none; border: none;
          color: #bbb; cursor: pointer;
          display: flex; align-items: center;
          padding: 4px;
          transition: color 0.2s;
        }
        .login-pw-toggle:hover { color: var(--sdcc-green-dark); }

        .pw-req {
          display: flex; align-items: center; gap: 6px;
          font-size: 0.76rem; margin-top: 5px;
          transition: color 0.2s;
        }
        .pw-req svg { width: 13px; height: 13px; flex-shrink: 0; }
        .pw-req.ok  { color: var(--sdcc-green-primary); }
        .pw-req.bad { color: #bbb; }

        .login-error {
          background: #fef2f2;
          border: 1px solid #fecaca;
          border-radius: 8px;
          padding: 10px 14px;
          font-size: 0.82rem;
          color: var(--sdcc-accent-red);
          margin-bottom: 14px;
        }

        .login-btn {
          width: 100%;
          background: linear-gradient(135deg, var(--sdcc-green-dark), var(--sdcc-green-primary));
          color: #fff;
          border: none;
          border-radius: 10px;
          padding: 13px;
          font-size: 0.95rem;
          font-weight: 600;
          font-family: 'DM Sans', sans-serif;
          cursor: pointer;
          transition: opacity 0.2s, transform 0.15s, box-shadow 0.2s;
          margin-top: 6px;
          letter-spacing: 0.2px;
          box-shadow: 0 4px 14px rgba(76,175,80,0.3);
        }
        .login-btn:hover:not(:disabled) {
          opacity: 0.92;
          transform: translateY(-1px);
          box-shadow: 0 6px 20px rgba(76,175,80,0.38);
        }
        .login-btn:active { transform: scale(0.98); }
        .login-btn:disabled { opacity: 0.6; cursor: not-allowed; box-shadow: none; }

        @media (max-width: 680px) {
          .login-page-split { padding: 0; align-items: stretch; }
          .login-card-split {
            flex-direction: column;
            border-radius: 0;
            min-height: 100vh;
            box-shadow: none;
          }
          .login-left { padding: 36px 28px 32px; flex: none; }
          .login-left-heading { font-size: 1.4rem; }
          .login-left-desc { display: none; }
          .login-right { padding: 32px 28px 40px; flex: 1; }
        }
      `}</style>

      <div className="login-page-split">
        <div className="login-bg-blob login-bg-blob-1" />
        <div className="login-bg-blob login-bg-blob-2" />
        <div className="login-bg-blob login-bg-blob-3" />
        <div className="login-bg-blob login-bg-blob-4" />

        <div className="login-card-split">

          {/* ── LEFT PANEL ── */}
          <div className="login-left">
            <div className="login-left-logo">
              <img
                src="/sjc-care-logo.png"
                alt="SJC Care Logo"
                style={{
  width: 100, height: 100,
  objectFit: 'contain',
  filter: 'drop-shadow(0 6px 20px rgba(0,0,0,0.5)) brightness(1.08)',
}}
              />
              <div className="login-left-logo-text">
                <div className="login-left-logo-title">SJC <span>CARE</span></div>
                <div className="login-left-logo-sub">Guidance Information System</div>
              </div>
            </div>

            <div className="login-left-body">
              <div className="login-left-heading">
                Supporting Students,<br /><span>One Session</span> at a Time.
              </div>
              <div className="login-left-desc">
                A centralized digital platform for managing student guidance records, tracking concerns, and generating counseling reports.
              </div>
              <div className="login-features">
                {FEATURES.map((f, i) => (
                  <div className="login-feature-item" key={i}>
                    <div className="login-feature-icon">{f.icon}</div>
                    <div className="login-feature-text">{f.text}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="login-left-footer">
              SJC Care © 2026 — For authorized personnel only
            </div>
          </div>

          {/* ── RIGHT PANEL ── */}
          <div className="login-right">
            <div className="login-right-title">Sign In</div>
            <div className="login-right-sub">Enter your credentials to access the system</div>

            <form onSubmit={handleLogin} autoComplete="off">
              <div className="login-form-group">
                <label className="login-form-label">Email</label>
                <input
                  type="text"
                  className="login-input"
                  placeholder="you@sjcoinc.ph.education"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  required
                />
              </div>

              <div className="login-form-group">
                <label className="login-form-label">Password</label>
                <div className="login-input-wrap">
                  <input
                    type={showPw ? 'text' : 'password'}
                    className="login-input"
                    placeholder="Your password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    style={{ paddingRight: 42 }}
                    required
                  />
                  <button
                    type="button"
                    className="login-pw-toggle"
                    onClick={() => setShowPw(v => !v)}
                  >
                    <EyeIcon open={showPw} />
                  </button>
                </div>
                {password && (
                  <div style={{ marginTop: 8 }}>
                    {PW_RULES.map(r => (
                      <div key={r.label} className={`pw-req ${r.test(password) ? 'ok' : 'bad'}`}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                          {r.test(password)
                            ? <polyline points="20 6 9 17 4 12"/>
                            : <><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></>
                          }
                        </svg>
                        {r.label}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {error && <div className="login-error">{error}</div>}

              <button type="submit" className="login-btn" disabled={loading}>
                {loading ? 'Signing in...' : 'Log In'}
              </button>
            </form>

            <div style={{ marginTop: 16 }}>
              <label style={{
                display: 'flex', alignItems: 'flex-start', gap: 10,
                cursor: 'pointer', fontSize: '0.75rem', color: '#666', lineHeight: 1.6,
              }}>
                <input
                  type="checkbox"
                  checked={agreedTnC}
                  onChange={e => setAgreedTnC(e.target.checked)}
                  style={{
                    marginTop: 3, width: 15, height: 15,
                    accentColor: 'var(--sdcc-green-primary)',
                    cursor: 'pointer', flexShrink: 0,
                  }}
                />
                <span>
                  By proceeding, you acknowledge and agree that, as an Administrator, you are
                  authorized to access, collect, process, and manage personal and sensitive
                  information in accordance with the{' '}
                  <span style={{ color: 'var(--sdcc-green-dark)', fontWeight: 600 }}>
                    Data Privacy Act of 2012
                  </span>{' '}
                  and applicable institutional policies.
                </span>
              </label>
            </div>
          </div>

        </div>
      </div>
    </>
  );
}