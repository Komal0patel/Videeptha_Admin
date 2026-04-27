const rawBase = (import.meta.env.VITE_API_BASE || 'http://localhost:8000/api').replace(/\/$/, '');
// API_BASE handles media/images (removes /api/ if present)
export const API_BASE = rawBase.endsWith('/api') ? rawBase.replace(/\/api$/, '') : rawBase;
// API_URL handles endpoints (always ends with /api/)
export const API_URL = rawBase.endsWith('/api') ? `${rawBase}/` : `${rawBase}/api/`;