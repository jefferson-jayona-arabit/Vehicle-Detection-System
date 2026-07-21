import React, { useState } from 'react';
import UploadPanel from './UploadPanel';

/**
 * SourceSelector
 * Lets the operator choose the detection source: local webcam,
 * an RTSP/IP camera URL, or a video/image upload. Renders the
 * relevant input for whichever tab is active.
 *
 * Props:
 *  - onSourceChange (function): called with { type, payload } whenever
 *    the operator changes source or provides new source details
 */
function SourceSelector({ onSourceChange }) {
  const [activeTab, setActiveTab] = useState('webcam');
  const [rtspUrl, setRtspUrl] = useState('');

  // Switch tabs and immediately notify parent of the new source type
  const handleTabChange = (tab) => {
    setActiveTab(tab);
    if (tab === 'webcam') {
      onSourceChange({ type: 'WEBCAM', payload: { deviceIndex: 0 } });
    }
  };

  const handleRtspSubmit = (e) => {
    e.preventDefault();
    onSourceChange({ type: 'RTSP', payload: { url: rtspUrl } });
  };

  const tabs = [
    { key: 'webcam', label: 'Webcam' },
    { key: 'rtsp', label: 'RTSP / IP Camera' },
    { key: 'upload', label: 'Upload Video / Image' },
  ];

  return (
    <div style={{ marginTop: 16 }}>
      <div
        style={{
          display: 'flex',
          gap: 4,
          borderBottom: '1px solid var(--border-hairline)',
          marginBottom: 14,
        }}
      >
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => handleTabChange(tab.key)}
            style={{
              padding: '8px 14px',
              background: 'transparent',
              border: 'none',
              borderBottom: activeTab === tab.key ? '2px solid var(--accent-amber)' : '2px solid transparent',
              color: activeTab === tab.key ? 'var(--text-primary)' : 'var(--text-muted)',
              fontSize: 12,
              fontWeight: 500,
              letterSpacing: '0.02em',
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'webcam' && (
        <p style={{ fontSize: 12, color: 'var(--text-muted)', margin: 0 }}>
          Local webcam (device 0) will be used as the source.
        </p>
      )}

      {activeTab === 'rtsp' && (
        <form onSubmit={handleRtspSubmit} style={{ display: 'flex', gap: 8 }}>
          <input
            type="text"
            value={rtspUrl}
            onChange={(e) => setRtspUrl(e.target.value)}
            placeholder="rtsp://username:password@192.168.1.10:554/stream"
            style={{
              flex: 1,
              padding: '8px 10px',
              background: 'var(--bg-panel-raised)',
              border: '1px solid var(--border-hairline)',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--text-primary)',
              fontSize: 12,
              fontFamily: 'var(--font-mono)',
            }}
          />
          <button
            type="submit"
            style={{
              padding: '0 14px',
              background: 'var(--bg-panel-raised)',
              border: '1px solid var(--border-hairline)',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--text-primary)',
              fontSize: 12,
            }}
          >
            Connect
          </button>
        </form>
      )}

      {activeTab === 'upload' && <UploadPanel onSourceChange={onSourceChange} />}
    </div>
  );
}

export default SourceSelector;