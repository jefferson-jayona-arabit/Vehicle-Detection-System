import React from 'react';
import CameraMapPanel from '../map/CameraMapPanel';

/**
 * MapDrawer
 * Slide-out panel triggered from the burger menu ("Map"). Wraps
 * CameraMapPanel in a full-height right-side drawer, separate from
 * the camera list drawer.
 *
 * Props:
 *  - isOpen (bool)
 *  - onClose (function)
 *  - cameras (array)
 *  - focusedCameraId (number|null)
 */
function MapDrawer({ isOpen, onClose, cameras = [], focusedCameraId }) {
  return (
    <>
      {isOpen && (
        <div
          onClick={onClose}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.5)',
            zIndex: 40,
          }}
        />
      )}

      <aside
        style={{
          position: 'fixed',
          top: 0,
          right: 0,
          bottom: 0,
          width: 'min(640px, 90vw)',
          background: 'var(--bg-panel)',
          borderLeft: '1px solid var(--border-hairline)',
          transform: isOpen ? 'translateX(0)' : 'translateX(100%)',
          transition: 'transform 0.25s ease',
          zIndex: 50,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '16px 18px',
            borderBottom: '1px solid var(--border-hairline)',
          }}
        >
          <span style={{ fontSize: 13, fontWeight: 600, letterSpacing: '0.03em' }}>
            MAP
          </span>
          <button
            onClick={onClose}
            aria-label="Close map"
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-muted)',
              fontSize: 18,
              lineHeight: 1,
            }}
          >
            ×
          </button>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: 16 }}>
          <CameraMapPanel cameras={cameras} focusedCameraId={focusedCameraId} />
        </div>
      </aside>
    </>
  );
}

export default MapDrawer;