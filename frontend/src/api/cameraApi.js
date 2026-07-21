import axiosClient from './axiosClient';

/**
 * cameraApi
 * HTTP calls related to registered cameras — used by the map panel
 * and the camera list drawer.
 */

// Fetch all registered cameras (id, name, type, status, lat/lng)
export const getCameras = () => axiosClient.get('/detection/cameras/');