import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';

const NAV_ITEMS = [
  {
    page: 'home',
    label: 'Home',
    path: '/counselor', // adjust if admin uses different home
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
        <polyline points="9 22 9 12 15 12 15 22"/>
      </svg>
    ),
  },
  {
    page: 'records',
    label: 'Records',
    path: '/records',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
        <polyline points="14 2 14 8 20 8"/>
        <line x1="16" y1="13" x2="8" y2="13"/>
        <line x1="16" y1="17" x2="8" y2="17"/>
      </svg>
    ),
  },
  {
    page: 'reports',
    label: 'Reports',
    path: '/reports',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <line x1="18" y1="20" x2="18" y2="10"/>
        <line x1="12" y1="20" x2="12" y2="4"/>
        <line x1="6"  y1="20" x2="6"  y2="14"/>
      </svg>
    ),
  },
];

export default function Layout({ page, children }) {
  const { logout, user } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleNav = (item) => {
    navigate(item.path);
    setMenuOpen(false);
  };

  return (
    <>
      {/* overlay */}
      <div
        className={`menu-overlay${menuOpen ? ' open' : ''}`}
        onClick={() => setMenuOpen(false)}
      />

      {/* sidebar */}
      <nav className={`side-menu${menuOpen ? ' open' : ''}`}>

        <div className="side-menu-header">
          <div className="side-menu-logo">
            <div>
              <div className="side-menu-title">SDCC GIS</div>
              <div className="side-menu-subtitle">
                Guidance Information System
              </div>
            </div>
          </div>

          <button
            className="close-menu-btn"
            onClick={() => setMenuOpen(false)}
          >
            &times;
          </button>
        </div>

        <div className="side-menu-nav">
          {NAV_ITEMS.map(item => {
            const isActive = location.pathname === item.path;

            return (
              <button
                key={item.page}
                className={`side-menu-item${isActive ? ' active' : ''}`}
                onClick={() => handleNav(item)}
              >
                {item.icon}
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="side-menu-footer">
          <button className="logout-btn-menu" onClick={logout}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
              <polyline points="16 17 21 12 16 7"/>
              <line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
            Log Out
          </button>
        </div>

      </nav>

      {/* top navbar */}
      <header className="navbar">
        <div className="navbar-brand" onClick={() => navigate('/')}>
          <span className="navbar-title">
            SDCC <span>GIS</span>
          </span>
        </div>

        <button
          className={`hamburger-btn${menuOpen ? ' open' : ''}`}
          onClick={() => setMenuOpen(o => !o)}
          aria-label="Open menu"
        >
          <span />
          <span />
          <span />
        </button>
      </header>

      {/* page content */}
      {children}
    </>
  );
}