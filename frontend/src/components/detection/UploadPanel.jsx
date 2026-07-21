import React, { useRef, useState } from 'react';

/**
 * UploadPanel
 * Drag-and-drop / click-to-browse zone for uploading a video or image
 * file to run detection on. Accepts common video and image formats.
 *
 * Props:
 *  - onSourceChange (function): called with { type, payload: { file } }
 *    once a valid file is selected
 */
function UploadPanel({ onSourceChange }) {
  const inputRef = useRef(null);
  const [fileName, setFileName] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  const VIDEO_TYPES = ['video/mp4', 'video/avi', 'video/quicktime', 'video/x-matroska'];
  const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

  // Validate and forward the selected file to the parent
  const handleFile = (file) => {
    if (!file) return;
    const isVideo = VIDEO_TYPES.includes(file.type);
    const isImage = IMAGE_TYPES.includes(file.type);

    if (!isVideo && !isImage) {
      alert('Unsupported file type. Please upload a video (mp4, avi, mov, mkv) or image (jpg, png, webp).');
      return;
    }

    setFileName(file.name);
    onSourceChange({
      type: isVideo ? 'VIDEO_UPLOAD' : 'IMAGE_UPLOAD',
      payload: { file },
    });
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    handleFile(e.dataTransfer.files?.[0]);
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
      style={{
        border: `1px dashed ${isDragging ? 'var(--accent-amber)' : 'var(--border-hairline)'}`,
        borderRadius: 'var(--radius-sm)',
        padding: '20px 14px',
        textAlign: 'center',
        cursor: 'pointer',
        background: isDragging ? 'var(--bg-panel-raised)' : 'transparent',
        transition: 'border-color 0.2s, background 0.2s',
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept="video/mp4,video/avi,video/quicktime,video/x-matroska,image/jpeg,image/png,image/webp"
        style={{ display: 'none' }}
        onChange={(e) => handleFile(e.target.files?.[0])}
      />
      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
        {fileName ? (
          <span className="mono" style={{ color: 'var(--accent-amber)' }}>{fileName}</span>
        ) : (
          <>Drag a video or image here, or click to browse</>
        )}
      </div>
    </div>
  );
}

export default UploadPanel;