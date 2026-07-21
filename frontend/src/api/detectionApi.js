import axiosClient from './axiosClient';

/**
 * detectionApi
 * All HTTP calls related to detection sessions, dashboard stats,
 * and file uploads. Kept as thin wrappers — no business logic here,
 * that belongs in hooks/services, not the API layer.
 */

// Fetch aggregate stats for the stat-card row and charts
export const getDashboardStats = () => axiosClient.get('/detection/stats/');

// Start a new detection session (webcam or RTSP)
export const startSession = (payload) => axiosClient.post('/detection/sessions/start/', payload);

// Stop the currently running session
export const stopSession = (sessionId) =>
  axiosClient.post(`/detection/sessions/${sessionId}/stop/`);

// Upload a video or image file to run detection on
export const uploadDetectionFile = (file, onUploadProgress) => {
  const formData = new FormData();
  formData.append('file', file);
  return axiosClient.post('/detection/sessions/upload/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress,
  });
};

// Build the MJPEG stream URL for a given session
export const getStreamUrl = (sessionId) =>
  `http://localhost:8000/api/detection/sessions/${sessionId}/stream/`;