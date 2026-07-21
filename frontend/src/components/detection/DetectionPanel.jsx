import React from 'react';
import SourceSelector from './SourceSelector';

/**
 * DetectionPanel
 * The main live-feed panel. Renders the MJPEG stream (or a placeholder
 * when idle) inside a viewfinder frame with corner brackets — the
 * signature visual element of this design, evoking a camera targeting
 * reticle rather than a generic video player chrome.
 *
 * Props:
 *  - streamUrl (string|null): MJPEG endpoint URL when a session is running
 *  - isDetecting (bool)
 *  - fps (number)
 *  - onStart, onStop (functions): session control callbacks
 *  - onSourceChange (function): called when user picks webcam/RTSP/upload
 */
function DetectionPanel({ streamUrl, isDetecting, fps, onStart, onStop, onSourceChange }) {
  return (
    <div className="panel" style={{ padding: 20 }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 16,
        }}
      >
        <span style={{ fontSize: 13, fontWeight: 600, letterSpacing: '0.03em' }}>
          LIVE FEED
        </span>
        {isDetecting && (
          <span className="mono" style={{ fontSize: 12, color: 'var(--accent-green)' }}>
            {fps.toFixed(1)} FPS
          </span>
        )}
      </div>

      {/* Viewfinder frame with corner brackets — the signature element */}
      <div
        style={{
          position: 'relative',
          aspectRatio: '16 / 9',
          background: '#0b0d10',
          borderRadius: 'var(--radius-sm)',
          overflow: 'hidden',
        }}
      >
        {streamUrl ? (
          <img
            src={streamUrl}
            alt="Live detection feed"
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        ) : (
          <div
            style={{
              width: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--text-faint)',
              fontSize: 13,
            }}
          >
            No active source — select a source below to begin
          </div>
        )}

        {/* Corner brackets */}
        {['top-left', 'top-right', 'bottom-left', 'bottom-right'].map((corner) => (
          <Bracket key={corner} corner={corner} active={isDetecting} />
        ))}

        {/* Amber scan-line, only animates while detecting */}
        {isDetecting && <div className="scan-line" />}
      </div>

      <SourceSelector onSourceChange={onSourceChange} />

      <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
        {!isDetecting ? (
          <button
            onClick={onStart}
            style={{
              flex: 1,
              padding: '10px 0',
              background: 'var(--accent-amber)',
              color: '#14171c',
              border: 'none',
              borderRadius: 'var(--radius-sm)',
              fontWeight: 600,
              fontSize: 13,
              letterSpacing: '0.03em',
            }}
          >
            START DETECTION
          </button>
        ) : (
          <button
            onClick={onStop}
            style={{
              flex: 1,
              padding: '10px 0',
              background: 'transparent',
              color: 'var(--accent-red)',
              border: '1px solid var(--accent-red)',
              borderRadius: 'var(--radius-sm)',
              fontWeight: 600,
              fontSize: 13,
              letterSpacing: '0.03em',
            }}
          >
            STOP DETECTION
          </button>
        )}
      </div>

      {/* Scoped styles for the corner brackets + scan line */}
      <style>{`
        .scan-line {
          position: absolute;
          left: 0;
          right: 0;
          height: 2px;
          background: linear-gradient(90deg, transparent, var(--accent-amber), transparent);
          animation: scan 2.4s linear infinite;
          box-shadow: 0 0 8px var(--accent-amber);
        }
        @keyframes scan {
          0% { top: 0%; }
          100% { top: 100%; }
        }
      `}</style>
    </div>
  );
}

/**
 * Bracket
 * Renders one L-shaped corner of the viewfinder frame.
 */
function Bracket({ corner, active }) {
  const size = 22;
  const thickness = 2;
  const color = active ? 'var(--accent-amber)' : 'var(--border-hairline)';

  const positions = {
    'top-left': { top: 8, left: 8, borderTop: `${thickness}px solid ${color}`, borderLeft: `${thickness}px solid ${color}` },
    'top-right': { top: 8, right: 8, borderTop: `${thickness}px solid ${color}`, borderRight: `${thickness}px solid ${color}` },
    'bottom-left': { bottom: 8, left: 8, borderBottom: `${thickness}px solid ${color}`, borderLeft: `${thickness}px solid ${color}` },
    'bottom-right': { bottom: 8, right: 8, borderBottom: `${thickness}px solid ${color}`, borderRight: `${thickness}px solid ${color}` },
  };

  return (
    <div
      style={{
        position: 'absolute',
        width: size,
        height: size,
        transition: 'border-color 0.3s',
        ...positions[corner],
      }}
    />
  );
}

export default DetectionPanel;