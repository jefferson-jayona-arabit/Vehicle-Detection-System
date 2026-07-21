import React, { useState, useEffect, useRef } from 'react';

/**
 * TopBar
 * Props:
 *  - isDetecting (bool)
 *  - currentView ('dashboard' | 'map')
 *  - onNavigate (function): called with 'dashboard' or 'map'
 */
function TopBar({ isDetecting, currentView, onNavigate }) {
  const [now, setNow] = useState(new Date());
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const timeString = now.toLocaleTimeString('en-US', { hour12: false });

  return (
    <header
      style={{
        position: 'relative',   // creates a stacking context
        zIndex: 1100,           // above Leaflet's max (~1000)
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '14px 32px',
        borderBottom: '1px solid var(--border-hairline)',
        background: 'var(--bg-panel)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <div ref={menuRef} style={{ position: 'relative' }}>
          <button
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Open menu"
            style={{
              background: 'transparent',
              border: '1px solid var(--border-hairline)',
              borderRadius: 'var(--radius-sm)',
              width: 32,
              height: 32,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 3,
              flexDirection: 'column',
            }}
          >
            <span style={{ width: 14, height: 1.5, background: 'var(--text-muted)' }} />
            <span style={{ width: 14, height: 1.5, background: 'var(--text-muted)' }} />
            <span style={{ width: 14, height: 1.5, background: 'var(--text-muted)' }} />
          </button>

          {menuOpen && (
            <div
              style={{
                position: 'absolute',
                top: 40,
                left: 0,
                width: 180,
                background: 'var(--bg-panel)',
                border: '1px solid var(--border-hairline)',
                borderRadius: 'var(--radius-sm)',
                boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
                zIndex: 1200,   // above the header itself
                overflow: 'hidden',
              }}
            >
              <button
                onClick={() => {
                  onNavigate('dashboard');
                  setMenuOpen(false);
                }}
                style={{
                  ...menuItemStyle,
                  color: currentView === 'dashboard' ? 'var(--accent-amber)' : 'var(--text-primary)',
                }}
              >
                Dashboard
              </button>
              <button
                onClick={() => {
                  onNavigate('map');
                  setMenuOpen(false);
                }}
                style={{
                  ...menuItemStyle,
                  borderBottom: 'none',
                  color: currentView === 'map' ? 'var(--accent-amber)' : 'var(--text-primary)',
                }}
              >
                Map
              </button>
            </div>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span
            aria-hidden="true"
            style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              background: isDetecting ? 'var(--accent-green)' : 'var(--text-faint)',
              boxShadow: isDetecting ? '0 0 8px var(--accent-green)' : 'none',
            }}
          />
          <span
            className="mono"
            style={{ fontSize: 12, letterSpacing: '0.06em', color: 'var(--text-muted)' }}
          >
            {isDetecting ? 'DETECTION ACTIVE' : 'SYSTEM IDLE'}
          </span>
        </div>
      </div>

      <h1
        style={{
          fontSize: 15,
          fontWeight: 600,
          letterSpacing: '0.04em',
          margin: 0,
          color: 'var(--text-primary)',
        }}
      >
        VEHICLE DETECTION CONSOLE
      </h1>

      <span className="mono" style={{ fontSize: 13, color: 'var(--text-muted)' }}>
        {timeString}
      </span>
    </header>
  );
}

const menuItemStyle = {
  display: 'block',
  width: '100%',
  textAlign: 'left',
  padding: '10px 14px',
  background: 'transparent',
  border: 'none',
  borderBottom: '1px solid var(--border-hairline)',
  fontSize: 13,
  cursor: 'pointer',
};

export default TopBar;