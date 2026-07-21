import React from 'react';

/**
 * CameraDrawer
 * Slide-out panel triggered by the burger menu. Lists all registered
 * cameras; clicking one selects it (parent can use this to focus the
 * map or highlight the source selector).
 *
 * Props:
 *  - isOpen (bool)
 *  - onClose (function)
 *  - cameras (array)
 *  - onSelectCamera (function): called with camera.id when clicked
 */
function CameraDrawer({ isOpen, onClose, cameras = [], onSelectCamera }) {
  return (
    <>
      {/* Backdrop — click to close */}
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
          left: 0,
          bottom: 0,
          width: 280,
          background: 'var(--bg-panel)',
          borderRight: '1px solid var(--border-hairline)',
          transform: isOpen ? 'translateX(0)' : 'translateX(-100%)',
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
            CAMERAS
          </span>
          <button
            onClick={onClose}
            aria-label="Close menu"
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

        <div style={{ overflowY: 'auto', flex: 1 }}>
          {cameras.length === 0 ? (
            <p style={{ padding: 18, fontSize: 12, color: 'var(--text-faint)' }}>
              No cameras registered yet.
            </p>
          ) : (
            cameras.map((camera) => (
              <button
                key={camera.id}
                onClick={() => {
                  onSelectCamera(camera.id);
                  onClose();
                }}
                style={{
                  display: 'block',
                  width: '100%',
                  textAlign: 'left',
                  padding: '12px 18px',
                  background: 'transparent',
                  border: 'none',
                  borderBottom: '1px solid var(--border-hairline)',
                  color: 'var(--text-primary)',
                }}
              >
                <div style={{ fontSize: 13, fontWeight: 500 }}>{camera.name}</div>
                <div className="mono" style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                  {camera.camera_type} · {camera.status}
                </div>
              </button>
            ))
          )}
        </div>
      </aside>
    </>
  );
}

export default CameraDrawer;