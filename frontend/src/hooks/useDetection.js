import { useState, useCallback } from 'react';
import { startSession, stopSession, uploadDetectionFile, getStreamUrl } from '../api/detectionApi';

/**
 * useDetection
 * Encapsulates all state and control logic for running a detection
 * session, so Dashboard.jsx stays purely presentational. Handles
 * webcam/RTSP session start, file upload, and stop.
 */
function useDetection() {
  const [session, setSession] = useState(null); // { id, streamUrl }
  const [isDetecting, setIsDetecting] = useState(false);
  const [fps, setFps] = useState(0);
  const [source, setSource] = useState({ type: 'WEBCAM', payload: { deviceIndex: 0 } });
  const [error, setError] = useState(null);

  // Track which source the operator has selected (webcam/rtsp/upload)
  const handleSourceChange = useCallback((newSource) => {
    setSource(newSource);
  }, []);

  // Start detection based on the currently selected source
  const start = useCallback(async () => {
    setError(null);
    try {
      if (source.type === 'VIDEO_UPLOAD' || source.type === 'IMAGE_UPLOAD') {
        const res = await uploadDetectionFile(source.payload.file);
        const sessionId = res.data.session_id;
        setSession({ id: sessionId, streamUrl: getStreamUrl(sessionId) });
      } else {
        const res = await startSession({
          source_type: source.type,
          rtsp_url: source.payload?.url,
          device_index: source.payload?.deviceIndex,
        });
        const sessionId = res.data.session_id;
        setSession({ id: sessionId, streamUrl: getStreamUrl(sessionId) });
      }
      setIsDetecting(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to start detection session.');
    }
  }, [source]);

  // Stop the active session
  const stop = useCallback(async () => {
    if (!session) return;
    try {
      await stopSession(session.id);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to stop detection session.');
    } finally {
      setIsDetecting(false);
      setSession(null);
      setFps(0);
    }
  }, [session]);

  return {
    isDetecting,
    streamUrl: session?.streamUrl || null,
    fps,
    error,
    handleSourceChange,
    start,
    stop,
  };
}

export default useDetection;