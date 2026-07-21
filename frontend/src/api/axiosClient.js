import axios from 'axios';

/**
 * axiosClient
 * Preconfigured Axios instance pointed at the Django backend.
 * Centralizing this here means every api/*.js file shares the same
 * base URL and defaults instead of repeating them.
 */
const axiosClient = axios.create({
  baseURL: 'http://localhost:8000/api',
  timeout: 15000,
});

export default axiosClient;