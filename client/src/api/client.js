import axios from 'axios';

// Auth uses an httpOnly cookie set by the server; no token is stored in JS.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

export function getErrorMessage(err, fallback = 'Something went wrong') {
  if (err?.response?.data?.message) return err.response.data.message;
  if (err?.code === 'ECONNABORTED') return 'The request timed out. Please try again.';
  if (err?.request && !err.response) return 'Cannot reach the server. Is the backend running?';
  return fallback;
}

export default api;
